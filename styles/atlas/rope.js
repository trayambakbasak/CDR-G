// The collagen helix as an engraving: three thick cords wound right-handed, printed in flat colour and shaded only with ink lines that swell in the shadow, like the old heart plates.
// It turns slowly by itself. Without WebGL, or with motion reduced, the still picture under the canvas stays (made by tools/cord.ts).
(() => { const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const F = `precision highp float;varying vec2 v;uniform vec2 s;uniform float t,d,tilt,amp,mid,k,rad;
  const float PI=3.14159265;
  vec3 tint(float i){return i<.5?vec3(.957,.408,.424):i<1.5?vec3(.33,.545,.925):vec3(.965,.972,.985);}vec3 inks(float i){return i<.5?vec3(.36,.04,.13):i<1.5?vec3(.055,.12,.36):vec3(.13,.11,.25);}
  void main(){ vec2 q=(v-vec2(.5,mid))*s/d; float c=cos(tilt),n=sin(tilt); q=mat2(c,-n,n,c)*q; float A=amp,R=rad*amp; float best=-1e9,edge=0.;vec3 col=vec3(0.);float hit=0.;
    for(int j=0;j<3;j++){ float i=float(j),ph=k*q.x+t+i*2.0944; float y=A*cos(ph),z=0.,m=0.; 
      float x=q.x; for(int g=0;g<3;g++){ float p2=k*x+t+i*2.0944; float yy=A*cos(p2),mm=-A*k*sin(p2); x-=((x-q.x)+(yy-q.y)*mm)/(1.+mm*mm*1.0+abs((yy-q.y)*A*k*k)); }
      float p2=k*x+t+i*2.0944; y=A*cos(p2);z=-A*sin(p2); vec2 w=vec2(q.x-x,q.y-y); float L=length(w),sg=sign(w.y); if(L>R+1.2)continue;
      float e=clamp(L/R,0.,1.),h=sqrt(max(0.,1.-e*e)),dep=z+R*h; if(dep<best)continue; best=dep; hit=1.-smoothstep(R-.6,R+.9,L);
      float len=x*sqrt(1.+A*A*k*k*.5); float ang=asin(clamp(sg*e,-1.,1.)); // round the cord, from top to bottom
      float light=clamp(.62*h-.5*sg*e+.32,0.,1.); light*=.62+.38*smoothstep(-A,A*.4,z);
      float pit=max(3.4,R/8.5); // ink lines run along the cord and twist round it, as fibres do
      vec3 ink=inks(i); float u=(ang*R-len*.3)/pit,a=abs(fract(u)-.5)*2.,cov=mix(.74,.13,pow(light,.75)),aa=1.7/(pit*max(.22,h)); float line=1.-smoothstep(cov-aa,cov+aa,a); line=mix(line,cov,smoothstep(.45,.12,h));
      float dark=smoothstep(.34,.1,light),b=abs(fract((len*.8+ang*R*.75)/(pit*1.15))-.5)*2.,cross=(1.-smoothstep(.42*dark-.16,.42*dark+.16,b))*dark;
      vec3 base=mix(tint(i)*vec3(.8,.78,.84),tint(i),smoothstep(.05,.55,light)); vec3 o=mix(base,ink,clamp(line+cross*.7,0.,1.)); o=mix(o,ink,smoothstep(R-3.2,R-1.2,L)); 
      // added oxygens: a yellow dot every third turn of the chain, on the side that faces us
      float step=2.*PI/k/3.4,cell=(floor(x/step+i*.33)+.5-i*.33)*step; float pc=k*cell+t+i*2.0944; if(sin(pc)<-.12){ vec2 cc=vec2(cell,A*cos(pc)); float r0=length(q-cc),rr=R*.27*smoothstep(.12,.5,-sin(pc)); if(rr>R*.11){ o=mix(o,ink,1.-smoothstep(rr+1.2,rr+2.6,r0)); o=mix(o,vec3(1.,.776,.18),1.-smoothstep(rr-1.,rr+.4,r0)); } }
      col=o; }
    if(best<-1e8)discard; gl_FragColor=vec4(col*hit,hit); }`;
  const V = 'attribute vec2 q;varying vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}';
  document.querySelectorAll('canvas.rope').forEach(cv => { const o = cv.dataset, gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!window.__cord }); if (!gl) return; let U = {}, raf = 0, seen = false, W = 0, H = 0, D = 1;
    try { const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(x); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, 'q'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); for (const n of ['s', 't', 'd', 'tilt', 'amp', 'mid', 'k', 'rad']) U[n] = gl.getUniformLocation(p, n); } catch (e) { console.warn('helix', e); return; }
    const size = () => { D = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.8e6 / Math.max(1, cv.clientWidth * cv.clientHeight))); W = Math.round(cv.clientWidth * D); H = Math.round(cv.clientHeight * D); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } };
    const draw = ms => { size(); if (!W || !H) return; const w = cv.clientWidth, h = cv.clientHeight, A = Math.min(h * (+o.amp || .2), w * .2); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.s, W, H); gl.uniform1f(U.d, D); gl.uniform1f(U.t, -ms / 1000 * 2 * Math.PI / 64 + .7); gl.uniform1f(U.tilt, (+o.tilt || 0) * Math.PI / 180); gl.uniform1f(U.amp, A); gl.uniform1f(U.mid, +o.mid || .5); gl.uniform1f(U.k, .92 / A); gl.uniform1f(U.rad, .62); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const tick = ms => { raf = 0; draw(ms); if (seen && !still) raf = requestAnimationFrame(tick); }; draw(0); cv.classList.add('on'); window.__cord?.push?.(cv); addEventListener('resize', () => draw(performance.now()));
    if (!still) new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !raf) raf = requestAnimationFrame(tick); }, { rootMargin: '60px' }).observe(cv); }); })();
