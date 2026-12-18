import{t as e}from"./statistics.CnN0Qlvr.js";var t=`#version 300 es
uniform vec2 viewport;
uniform vec2 center;
uniform mat2 basis;
uniform float unit;
uniform vec4 cursor;
out vec2 position;

void main() {
  // Extend beyond the photo to leave room for the refracted edges.
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) - 0.5;
  float reach = 1.0 - smoothstep(0.22, 0.52, length(center - cursor.xy) / unit);
  vec2 drag = abs(cursor.xy - cursor.zw);
  vec2 bounds = abs(basis[0]) + abs(basis[1]) + unit * 0.16
              + reach * 0.21 * unit * drag / (0.16 * unit + length(drag));
  position = center + corner * bounds;
  gl_Position = vec4(position * vec2(2.0, -2.0) / viewport, 0.0, 1.0);
}
`,n=`#version 300 es
precision highp float;

uniform sampler2D portrait;
uniform vec2 viewport;
uniform vec2 center;
uniform mat2 toUV;
uniform float opacity;
uniform float unit;
uniform vec4 cursor;
uniform bool drawWake;
in vec2 position;
out vec4 color;

void main() {
  float radius = length(position) / unit;
  vec2 radial = position / max(1.0, radius * unit);
  // The top edge meets the white space below Services, even mid-scroll.
  float fromTop = (position.y + 0.5 * viewport.y) / unit;
  float topFade = smoothstep(0.0, 0.14, fromTop);
  // Project onto the cursor's path so fast sweeps bend the whole trail.
  vec2 travel = (cursor.xy - cursor.zw) / unit;
  vec2 fromHead = (position - cursor.xy) / unit;
  float speed = length(travel);
  float along = clamp(-dot(fromHead, travel) / max(0.000001, dot(travel, travel)), 0.0, 1.0);
  vec2 offset = fromHead + along * travel;
  float influence = exp(-dot(offset, offset) * 118.0) * (1.0 - 0.72 * along);
  vec2 pull = travel * (0.068 / (0.16 + speed)) * influence;
  if (drawWake) {
    // A faint spectrum on the white ground between two passing prints.
    float tip = dot(offset, travel) / max(speed, 0.001);
    vec3 t = tip + vec3(0.038, 0.0, -0.038);
    vec3 tint = exp(-t * t * 182.0);
    float alpha = influence * smoothstep(0.01, 0.38, speed) * 0.076 * topFade;
    color = vec4((1.0 - tint.gbr * vec3(0.68, 0.48, 0.84)) * alpha, alpha);
    return;
  }
  float aperture = 0.20 + 0.03 * step(viewport.x, viewport.y);
  float visible = smoothstep(aperture, aperture + 0.075, radius) * topFade;
  if (visible <= 0.0) discard;
  float lens = 1.0 - smoothstep(aperture + 0.012, aperture + 0.195, radius);
  vec2 border = (0.5 * viewport - abs(position)) / unit;
  float edge = 1.0 - smoothstep(0.0, 0.11, min(border.x, border.y));
  // Turn the edge dispersion upwards before the portrait dissolves.
  float upward = 1.0 - smoothstep(0.0, 0.17, fromTop);
  vec2 edgeStreak = mix(radial * (0.036 * edge), vec2(0.0, -0.065), upward);

  // Refract the image along the curved inner rim.
  vec2 bend = radial * (0.027 * lens * lens) + pull * 0.78;
  vec2 uv = toUV * (position - center - bend * unit) + 0.5;
  vec2 streak = toUV * unit * (radial * (0.048 * lens) + edgeStreak + pull * 0.74);
  vec2 span = abs(streak) + 0.02;
  if (any(greaterThan(abs(uv - 0.5), 0.5 + span))) discard;

  // Each wavelength samples a different part of the same radial streak.
  // Premultiplication lets the fringes continue outside the image itself.
  float spread = length(streak);
  float level = max(0.0, log2(float(textureSize(portrait, 0).x)
                      * max(length(toUV[0]), length(toUV[1])) * 0.64));
  vec2 aa = 0.65 * vec2(length(toUV[0]), length(toUV[1]));
  if (spread < 0.002) {
    vec2 cover = 1.0 - smoothstep(0.5 - aa, 0.5 + aa, abs(uv - 0.5));
    float a = opacity * visible * cover.x * cover.y;
    color = vec4(textureLod(portrait, uv, level).rgb * a, a);
    return;
  }

  vec3 absorption = vec3(0.0);
  vec3 coverage = vec3(0.0);
  vec3 total = vec3(0.0);
  aa += abs(streak) * 0.0625;
  float lod = max(level, log2(spread * float(textureSize(portrait, 0).x) * 0.085));
  for (int i = -8; i <= 8; i++) {
    float t = float(i) / 8.0;
    vec3 delta = t + vec3(0.34, 0.0, -0.34);
    vec3 weight = max(vec3(0.0), 1.0 - delta * delta * 1.68);
    weight *= weight;
    vec2 sampleUV = uv + t * streak;
    vec2 cover = 1.0 - smoothstep(0.5 - aa, 0.5 + aa, abs(sampleUV - 0.5));
    vec3 mask = weight * (cover.x * cover.y);
    absorption += (1.0 - textureLod(portrait, sampleUV, lod).rgb) * mask;
    coverage += mask;
    total += weight;
  }
  coverage /= total;
  float alpha = max(max(coverage.r, coverage.g), coverage.b);
  color = vec4(alpha - absorption / total, alpha) * (opacity * visible);
}
`;function r(e,r){let i=e.getContext(`webgl2`,{alpha:!1,depth:!1,antialias:!1});if(!i)return;let a=i.createProgram();for(let[e,r]of[[i.VERTEX_SHADER,t],[i.FRAGMENT_SHADER,n]]){let t=i.createShader(e);i.shaderSource(t,r),i.compileShader(t),i.attachShader(a,t),i.deleteShader(t)}if(i.linkProgram(a),!i.getProgramParameter(a,i.LINK_STATUS)){console.warn(`Portrait shader unavailable`,i.getProgramInfoLog(a)),i.deleteProgram(a);return}i.useProgram(a);let o=e=>i.getUniformLocation(a,e),s=o(`viewport`),c=o(`unit`),l=o(`cursor`),u=o(`drawWake`),d=o(`center`),f=o(`opacity`),p=o(`basis`),m=o(`toUV`);i.clearColor(1,1,1,1),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE_MINUS_SRC_ALPHA);let h=r.map(e=>{let t=i.createTexture();return i.bindTexture(i.TEXTURE_2D,t),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,e),i.generateMipmap(i.TEXTURE_2D),t}),g=new Float32Array(4),_=0;return{resize(t,n){_=Math.min(t,n);let r=Math.min(devicePixelRatio,2,Math.sqrt(24e5/(t*n)));e.width=Math.round(t*r),e.height=Math.round(n*r),i.viewport(0,0,e.width,e.height),i.uniform2f(s,t,n),i.uniform1f(c,_)},begin(e,t,n,r){i.clear(i.COLOR_BUFFER_BIT),i.uniform4f(l,e,t,n,r),Math.hypot(e-n,t-r)>_*.01&&(i.uniform1i(u,1),i.uniform2f(d,(e+n)/2,(t+r)/2),g[0]=Math.abs(e-n)+_*.26,g[1]=g[2]=0,g[3]=Math.abs(t-r)+_*.26,i.uniformMatrix2fv(p,!1,g),i.drawArrays(i.TRIANGLE_STRIP,0,4),i.uniform1i(u,0))},draw(e,t,n,r,a,o,s,c){i.bindTexture(i.TEXTURE_2D,h[e]),i.uniform2f(d,t,n),i.uniform1f(f,r),g[0]=a,g[1]=o,g[2]=s,g[3]=c,i.uniformMatrix2fv(p,!1,g);let l=a*c-o*s;g[0]=c/l,g[1]=-o/l,g[2]=-s/l,g[3]=a/l,i.uniformMatrix2fv(m,!1,g),i.drawArrays(i.TRIANGLE_STRIP,0,4)},dispose(){h.forEach(e=>i.deleteTexture(e)),i.deleteProgram(a)}}}function i(t,n){let i=[...t.querySelectorAll(`.artist-photo`)],a=i.map(e=>{let t=e.cloneNode(!0);return t.setAttribute(`aria-hidden`,`true`),t}),o=[...i,...a],s=document.createElement(`canvas`);s.setAttribute(`aria-hidden`,`true`);let c,l=!1,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=!1;async function b(){if(!(l||c)){l=!0;try{if(await Promise.all(i.map(e=>(e.loading=`eager`,e.decode()))),n.aborted)return;c=r(s,i),c?.resize(u,d)}catch(e){console.warn(`Using the HTML portraits.`,e)}}}return s.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),c=void 0,s.remove(),t.classList.remove(`rendering`)},{signal:n}),s.addEventListener(`webglcontextrestored`,()=>{l=!1,b()},{signal:n}),{measure:function(){u=t.clientWidth,d=t.clientHeight,f=i[0].offsetWidth,c?.resize(u,d)},prepare:b,showAll:function(){s.remove(),t.classList.remove(`rendering`);for(let e of a)e.remove();let e=u<=d,n=[.24,.5,.76,.12,.88,.24,.5,.76];i.forEach((t,r)=>{let i=e?r%2?.71:.29:n[r],a=e?[.173,.353,.65,.836][Math.floor(r/2)]:r<3?.24:r<5?.51:.79;t.style.cssText=`opacity:1;transform:translate3d(`+(i-.5)*u+`px,`+(a-.5)*d+`px,0)`})},point:function(e){if(e.pointerType!==`mouse`)return;let n=t.getBoundingClientRect();p=e.clientX-n.left-u/2,m=e.clientY-n.top-d/2,y||=(h=_=p,g=v=m,!0)},leave:function(){y=!1},reset:function(){y=!1,p=h=_=m=g=v=0},fly:function(n,r){c&&!s.isConnected?(a.forEach(e=>e.remove()),i.forEach(e=>e.removeAttribute(`style`)),t.prepend(s),t.classList.add(`rendering`)):!c&&!a[0].isConnected&&t.append(...a);let l=Math.min(u,d),y=1-Math.exp(-r*27),b=1-Math.exp(-r*5.8);h+=(p-h)*y,g+=(m-g)*y,_+=(h-_)*b,v+=(g-v)*b;let x=h-_,S=g-v,C=.068/(l*.16+Math.hypot(x,S));c?.begin(h,g,_,v);for(let[t,r]of o.entries()){let a=t%i.length,s=(n/10.2+t*5/o.length+.26)%1/(u>d?1:.83);if(s>=1){c||(r.style.opacity=`0`);continue}let p=t*2*Math.PI/o.length+n*.034+s*.92,m=Math.cos(p),_=Math.sin(p),v=((m/(u/2+f*.72))**6+(_/(d/2+f*.72))**6)**(-1/6),y=l*.15,b=y+(v-y)*(s*.7+s*s*.3),S=b*m,w=b*_,T=e(.025,.19,s)*(1-e(.87,1,s)),E=.71+.33*s+.072*Math.cos(t*4),D=1-e(0,f*1.35,Math.hypot(h-S,g-w)),O=Math.sin(t*3.82+n*.19)*.74+(s-.47)*(a%2?2.4:-2.4)+(t%4==1?1.36:0)+D*x*C*2,k=.78*Math.sin(t*4.61+s*5.2)+.52*(1-e(.06,.32,s)),A=1-Math.cos(k),j=Math.cos(O),M=Math.sin(O),N=A*(m*j+_*M),P=A*(_*j-m*M),F=E*(j-m*N),I=E*(M-_*N),L=E*(-M-m*P),R=E*(j-_*P);c?c.draw(a,S,w,T,F*f,I*f,L*f,R*f):(r.style.opacity=String(T),r.style.transform=`matrix(`+[F,I,L,R,S,w].join(`,`)+`)`)}},dispose:function(){s.remove(),c?.dispose(),t.classList.remove(`rendering`),a.forEach(e=>e.remove())}}}(function(){let e=document.querySelector(`#artists`),t=matchMedia(`(prefers-reduced-motion: reduce)`),n=new AbortController,{signal:r}=n,a=i(e.querySelector(`.artist-field`),r),o=!1,s=!1,c=0,l=0,u=0;function d(){cancelAnimationFrame(u),l=u=0,a.reset()}function f(){!u&&o&&!document.hidden&&!t.matches&&(u=requestAnimationFrame(p))}function p(e){u=0;let t=l?Math.min(.05,(e-l)/1e3):0;c+=t,l=e,a.fly(c,t),f()}function m(){d(),a.measure(),t.matches?a.showAll():(s&&a.prepare(),f())}e.addEventListener(`pointermove`,a.point,{signal:r}),e.addEventListener(`pointerleave`,a.leave,{signal:r}),e.addEventListener(`pointercancel`,a.reset,{signal:r});let h=new IntersectionObserver(([e])=>{(s=e.isIntersecting)&&!t.matches&&a.prepare()},{rootMargin:`80% 0px`}),g=new IntersectionObserver(([e])=>{(o=e.isIntersecting)?f():d()}),_=new ResizeObserver(m);return h.observe(e),g.observe(e),_.observe(e),t.addEventListener(`change`,m,{signal:r}),document.addEventListener(`visibilitychange`,()=>document.hidden?d():f(),{signal:r}),m(),()=>{d(),n.abort(),g.disconnect(),h.disconnect(),_.disconnect(),a.dispose()}})();