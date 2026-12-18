import{n as e}from"./scroll.C9XNIU7n.js";var t=`#version 300 es
precision highp float;

uniform sampler2D leftImage;
uniform sampler2D centerImage;
uniform sampler2D rightImage;
uniform vec2 viewport;
uniform vec2 card;
uniform float pitch;
uniform float slide;
out vec4 color;

void main() {
  // Inverse lens in screen space. Only the outer shoulders of the strip bend.
  vec2 p = vec2(gl_FragCoord.x, viewport.y - gl_FragCoord.y) - viewport * 0.5;
  float q = clamp((viewport.x * 0.5 - abs(p.x)) / (card.x * 0.444), 0., 1.);
  float lens = pow(1. - q, 2.9) * exp(-0.29 * q);
  float v = p.y / (card.y * 0.604);
  p.x -= sign(p.x) * card.x * 0.205 * lens * (1. - 0.14 * v * v);
  p.y /= 1. + 0.208 * lens;

  // Translate the material through the lens, then identify the repeating portrait.
  p.x += slide * pitch;
  float slot = floor(p.x / pitch + 0.5);
  p.x -= slot * pitch;
  float radius = card.x * 0.075;
  vec2 border = abs(p) - 0.5 * card + radius;
  float sdf = length(max(border, 0.)) + min(max(border.x, border.y), 0.) - radius;
  float aa = max(0.6, 0.65 * fwidth(sdf));

  vec2 uv = p / card;
  uv.x *= min(1., card.x / card.y * (660. / 454.));
  uv += 0.5;
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  float image = mod(slot + 1., 3.);
  vec3 rgb;
  if (image < 0.5) rgb = textureGrad(leftImage, uv, dx, dy).rgb;
  else if (image < 1.5) rgb = textureGrad(centerImage, uv, dx, dy).rgb;
  else rgb = textureGrad(rightImage, uv, dx, dy).rgb;
  float coverage = 1. - smoothstep(-aa, aa, sdf);
  color = vec4(rgb * coverage, coverage);
}
`,n=`#version 300 es
void main() {
  vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(v * 2. - 1., 0., 1.);
}`;function r(e,r){let i=e.getContext(`webgl2`,{antialias:!1,depth:!1,alpha:!0});if(!i)return;let a=i.createProgram();for(let[e,r]of[[i.VERTEX_SHADER,n],[i.FRAGMENT_SHADER,t]]){let t=i.createShader(e);if(i.shaderSource(t,r),i.compileShader(t),!i.getShaderParameter(t,i.COMPILE_STATUS))throw Error(i.getShaderInfoLog(t));i.attachShader(a,t),i.deleteShader(t)}if(i.linkProgram(a),!i.getProgramParameter(a,i.LINK_STATUS))throw Error(i.getProgramInfoLog(a));i.useProgram(a);let o=e=>i.getUniformLocation(a,e),s=o(`slide`),c=o(`card`),l=o(`pitch`),u=o(`viewport`),d=r.map((e,t)=>{let n=i.createTexture();return i.activeTexture(i.TEXTURE0+t),i.bindTexture(i.TEXTURE_2D,n),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR_MIPMAP_LINEAR),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,e),i.generateMipmap(i.TEXTURE_2D),i.uniform1i(o([`leftImage`,`centerImage`,`rightImage`][t]),t),n});return{resize(t,n,r){let a=Math.min(window.devicePixelRatio,2,2880/e.clientWidth);e.width=Math.round(e.clientWidth*a),e.height=Math.round(e.clientHeight*a),i.viewport(0,0,e.width,e.height),i.uniform2f(u,e.width,e.height),i.uniform2f(c,t*a,n*a),i.uniform1f(l,r*a)},render(e){i.uniform1f(s,e),i.drawArrays(i.TRIANGLES,0,3)},dispose(){for(let e of d)i.deleteTexture(e);i.deleteProgram(a)}}}function i(e,t,n,r){let i=(e,t,n)=>3*e*(1-e)*((1-e)*t+e*n)+e**3;return a=>{if(a<=0||a>=1)return Math.max(0,Math.min(1,a));let o=0,s=1;for(let t=0;t<14;t++){let t=(o+s)/2;i(t,e,n)<a?o=t:s=t}return i((o+s)/2,t,r)}}var a=i(.5,0,0,1),o=i(.2,.32,.065,1),s=i(.41,.11,.85,.23);(function(){let t=new AbortController,{signal:n}=t,i=document.querySelector(`.gallery`),c=i.querySelector(`.service-stage`),l=c.querySelector(`canvas`),u=Array.from(c.querySelectorAll(`img`)),d=c.querySelector(`h3 span`),f=c.querySelector(`.ordinal`),p=Array.from(i.querySelectorAll(`.service-name`)),m=c.querySelector(`.pause`),h=matchMedia(`(prefers-reduced-motion: reduce)`),g=2e3,_,v=0,y=!1,b=!1,x=h.matches,S=0,C=0,w=1,T=0,E=0,D=0,O=1,k=!1;function A(){_?_.render(S%u.length):u.forEach((e,t)=>{let n=t-1-S;e.style.setProperty(`--offset`,String(n-Math.round(n/u.length)*u.length))});let e=((Math.round(S)+1)%u.length+u.length)%u.length;if(e!==O&&(O=e,d.textContent=u[e].dataset.name,f.textContent=`0`+(e+1),!h.matches))for(let e of[d,f])e.animate([{transform:`translateY(100%)`},{transform:`none`}],{duration:440,easing:`cubic-bezier(.16,1,.3,1)`});let t=(T/(k?900:g)-.1)/.4,n=Math.round(C),r=w;for(let[e,i]of p.entries()){let a=e-1,c=a+u.length*Math.round((S-a)/u.length),l=c===n&&c===r?1:c===n?1-o(t):c===r?s(t):0;i.style.transform=`translateX(`+(c-S)*v+`px)`,i.style.opacity=String(l)}}function j(){v=m.getBoundingClientRect().width;let e=u[0].getBoundingClientRect();_?.resize(e.width,e.height,v),A()}async function M(){try{if(await Promise.all(u.map(e=>e.decode())),n.aborted)return;_=r(l,u)}catch(e){console.warn(`Using the HTML portrait strip`,e)}n.aborted||(b=!0,j(),c.classList.toggle(`rendered`,!!_),P())}function N(e){D=0;let t=E?Math.max(0,e-E):0;E=e,T+=t;let n=k?900:g,r=Math.min(1,T/n);S=C+(w-C)*a(r),r===1&&(S=C=w%u.length,w=C+1,T=k?-2e3:T%n,k=!1),A(),D=requestAnimationFrame(N)}function P(){cancelAnimationFrame(D),E=0,m.setAttribute(`aria-label`,x?`Play slides`:`Pause slides`),y&&b&&!x&&!document.hidden&&(D=requestAnimationFrame(N))}function F(e){T=0,(k=!x&&y&&!h.matches)?(C=S,w=e):(S=C=e,w=e+1,A()),P()}let I=()=>F(Math.round(S)-1),L=()=>F(Math.round(S)+1);for(let t of document.querySelectorAll(`nav a[href="#services"]`))t.addEventListener(`click`,n=>{if(n.ctrlKey||n.metaKey||n.shiftKey||n.altKey)return;let r=u.findIndex(e=>e.dataset.name===t.dataset.topic);if(r<0)return;n.preventDefault();let i=r-1;F(i+u.length*Math.round((S-i)/u.length)),!k&&!x&&(T=-2e3);let a=c.getBoundingClientRect();e(window.scrollY+a.top+(a.height-innerHeight)/2),n.detail||m.focus({preventScroll:!0})},{signal:n});c.querySelector(`.previous`).addEventListener(`click`,I,{signal:n}),c.querySelector(`.next`).addEventListener(`click`,L,{signal:n}),m.addEventListener(`click`,()=>{x=!x,P()},{signal:n}),c.addEventListener(`keydown`,e=>{if(e.key===`ArrowLeft`)I();else if(e.key===`ArrowRight`)L();else return;e.preventDefault()},{signal:n});let R=0,z=!1;c.addEventListener(`pointerdown`,e=>{R=e.clientX,z=!1},{signal:n}),c.addEventListener(`pointerup`,e=>{Math.abs(R-e.clientX)<36||(e.clientX>R?I():L(),z=!0)},{signal:n}),c.addEventListener(`click`,e=>{z&&e.detail&&e.stopPropagation()},{signal:n,capture:!0}),h.addEventListener(`change`,()=>{x=h.matches,F(Math.round(S))},{signal:n}),document.addEventListener(`visibilitychange`,P,{signal:n}),l.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),_=void 0,c.classList.remove(`rendered`),A()},{signal:n}),l.addEventListener(`webglcontextrestored`,M,{signal:n});let B=new ResizeObserver(j);B.observe(c);let V=new IntersectionObserver(([e])=>{e.isIntersecting&&(V.disconnect(),M())},{rootMargin:`600px`});V.observe(c);let H=new IntersectionObserver(([e])=>{y=e.isIntersecting,P()});return H.observe(c),P(),()=>{t.abort(),B.disconnect(),V.disconnect(),H.disconnect(),cancelAnimationFrame(D),_?.dispose()}})();