// Real 360° photos (Poly Haven, CC0) rendered as a 3D camera you scroll through.
(function () {
  var cv = document.getElementById('gl'), stage = document.querySelector('.stage');
  var gl = cv && (cv.getContext('webgl', { antialias: false, alpha: false }) || cv.getContext('experimental-webgl'));
  if (!gl) { stage.classList.add('no3d'); return; }
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, mob = innerWidth < 900;
  var vs = 'attribute vec2 p;varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}';
  var fs = [
    'precision highp float;varying vec2 q;',
    'uniform sampler2D A,B;uniform float m,yaw,pitch,fov,asp,t;uniform vec3 gA,gB;',
    'const float PI=3.14159265;',
    'vec3 look(sampler2D s,vec3 d){float lon=atan(d.x,-d.z),lat=asin(clamp(d.y,-1.,1.));',
    ' vec2 uv=vec2(.5+lon/PI,.5+lat/(PI*.5));return texture2D(s,clamp(uv,.001,.999)).rgb;}',
    'vec3 grade(vec3 c,vec3 g){c=pow(c,vec3(1.05));c=mix(c,c*g,.55);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.18);return c;}',
    'void main(){float f=tan(fov*.5);vec3 d=normalize(vec3(q.x*f*asp,q.y*f,-1.));',
    ' float cp=cos(pitch),sp=sin(pitch);d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);',
    ' float cy=cos(yaw),sy=sin(yaw);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);',
    ' vec3 c=mix(grade(look(A,d),gA),grade(look(B,d),gB),m);',
    ' float v=smoothstep(1.6,.35,length(q*vec2(asp*.6,1.)));c*=mix(.55,1.,v);',
    ' c+= (fract(sin(dot(q*vec2(91.7,47.3)+t,vec2(12.98,78.23)))*43758.5)-.5)*.025;',
    ' gl_FragColor=vec4(c,1.);}'
  ].join('\n');
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { stage.classList.add('no3d'); return; }
  gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['A', 'B', 'm', 'yaw', 'pitch', 'fov', 'asp', 't', 'gA', 'gB'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
  gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  // scenes: file, base yaw (rad), color grade (blue hour / sunset coast / golden hour)
  var S = [
    { f: 'highway_bridge_sunset', y: .36, g: [.86, .95, 1.18] },
    { f: 'victoria_sunset', y: -.14, g: [1.12, 1.0, .86] },
    { f: 'camdeboo_road', y: 0, g: [1.18, 1.0, .78] }
  ];
  var tex = [], ready = 0;
  S.forEach(function (s, i) {
    var t = tex[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([20, 30, 45]));
    var im = new Image(); im.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (++ready === 1) stage.classList.add('live');
    };
    im.src = 'pano/' + s.f + (mob ? '-m' : '') + '.jpg';
  });
  var W = 0, H = 0;
  function size() { var dpr = Math.min(devicePixelRatio || 1, mob ? 1.5 : 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, W, H); } }
  var cur = { p: 0 }, mx = 0, tmx = 0, vis = true, t0 = performance.now();
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') tmx = e.clientX / innerWidth - .5; }, { passive: true });
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(stage);
  function sm(x) { return x * x * (3 - 2 * x); }
  function frame(now) {
    requestAnimationFrame(frame); if (!vis) return; size();
    var target = window.__sp || 0; cur.p += (target - cur.p) * (RM ? 1 : .09); mx += (tmx - mx) * .05;
    var P = cur.p * (S.length - .001), i = Math.min(S.length - 1, Math.floor(P)), f = P - i;
    // last 22% of each scene crossfades into the next
    var m = i < S.length - 1 ? sm(Math.max(0, (f - .78) / .22)) : 0, j = Math.min(S.length - 1, i + 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[j]);
    var still = RM || window.__still, drift = still ? 0 : Math.sin((now - t0) / 9000) * .025;
    var yA = S[i].y + (f - .4) * .32, yB = S[j].y - .1;          // camera pans across each scene
    var yaw = yA + (yB - yA) * m + drift + mx * .08;
    var fovA = (mob ? 1.3 : 1.15) - f * .22;                       // slow dolly-in
    gl.uniform1f(U.m, m); gl.uniform1f(U.yaw, yaw); gl.uniform1f(U.pitch, -.06);
    gl.uniform1f(U.fov, fovA); gl.uniform1f(U.asp, W / H); gl.uniform1f(U.t, still ? 0 : (now % 1000) / 1000);
    gl.uniform3fv(U.gA, S[i].g); gl.uniform3fv(U.gB, S[j].g);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
})();
