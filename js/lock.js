/* A padlock built from its real parts, drawn with plain WebGL. No libraries.
   Any element with data-lock gets the lock drawn inside it:
   data-lock="scroll" comes apart as you scroll its parent, "open" turns the key, "still" just turns slowly. */
(function () {
  var hosts = [].slice.call(document.querySelectorAll('[data-lock]'));
  if (!hosts.length) return;
  var cv = document.createElement('canvas'); cv.className = 'lockcv'; cv.setAttribute('aria-hidden', 'true');
  var gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) { document.documentElement.classList.add('nogl'); return; }
  document.body.appendChild(cv);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PI = Math.PI, sin = Math.sin, cos = Math.cos;

  /* ---------- shapes ---------- */
  function Mesh() { this.v = []; }
  Mesh.prototype.tri = function (a, b, c, na, nb, nc) { this.v.push(a[0], a[1], a[2], na[0], na[1], na[2], b[0], b[1], b[2], nb[0], nb[1], nb[2], c[0], c[1], c[2], nc[0], nc[1], nc[2]); };
  Mesh.prototype.quad = function (a, b, c, d, na, nb, nc, nd) { this.tri(a, b, c, na, nb, nc); this.tri(a, c, d, na, nc, nd); };
  function rrect(w, h, r, n) { // outline of a rounded rectangle, pulled in by i, with outward normals
    return function (i) {
      var out = [], hw = w / 2 - r, hh = h / 2 - r, rr = Math.max(r - i, .001);
      [[1, 1, 0], [-1, 1, .5], [-1, -1, 1], [1, -1, 1.5]].forEach(function (q) {
        for (var k = 0; k <= n; k++) { var a = q[2] * PI + k / n * PI / 2; out.push([q[0] * hw + cos(a) * rr, q[1] * hh + sin(a) * rr, cos(a), sin(a)]); }
      });
      return out;
    };
  }
  function round(r, n) { return function (i) { var o = []; for (var k = 0; k < n; k++) { var a = k / n * 2 * PI; o.push([cos(a) * (r - i), sin(a) * (r - i), cos(a), sin(a)]); } return o; }; }
  function extrude(m, shape, z0, z1, b) { // solid with soft bevelled edges
    var rings = [], s = 4, k, a;
    for (k = 0; k <= s; k++) { a = k / s * PI / 2; rings.push([b * (1 - sin(a)), z0 + b * (1 - cos(a)), sin(a), -cos(a)]); }
    for (k = 0; k <= s; k++) { a = k / s * PI / 2; rings.push([b * (1 - cos(a)), z1 - b * (1 - sin(a)), cos(a), sin(a)]); }
    var pts = rings.map(function (r) { return shape(r[0]).map(function (p) { return { p: [p[0], p[1], r[1]], n: [p[2] * r[2], p[3] * r[2], r[3]] }; }); });
    for (k = 0; k < pts.length - 1; k++) for (var i = 0, n = pts[k].length; i < n; i++) {
      var j = (i + 1) % n, A = pts[k][i], B = pts[k][j], C = pts[k + 1][j], D = pts[k + 1][i];
      m.quad(A.p, B.p, C.p, D.p, A.n, B.n, C.n, D.n);
    }
    [[pts[0], -1, z0], [pts[pts.length - 1], 1, z1]].forEach(function (q) {
      var P = q[0], N = [0, 0, q[1]];
      for (var i = 0; i < P.length; i++) { var a = P[i].p, c = P[(i + 1) % P.length].p; q[1] > 0 ? m.tri([0, 0, q[2]], a, c, N, N, N) : m.tri([0, 0, q[2]], c, a, N, N, N); }
    });
    return m;
  }
  function tube(m, path, r, n, cap) { // round bar along a path
    var rings = path.map(function (p, i) {
      var a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      var u = unit(cross(t, Math.abs(t[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), v = cross(t, u), o = [];
      for (var k = 0; k < n; k++) { var q = k / n * 2 * PI, N = [u[0] * cos(q) + v[0] * sin(q), u[1] * cos(q) + v[1] * sin(q), u[2] * cos(q) + v[2] * sin(q)]; o.push({ p: [p[0] + N[0] * r, p[1] + N[1] * r, p[2] + N[2] * r], n: N }); }
      o.t = t; o.c = p; return o;
    });
    for (var i = 0; i < rings.length - 1; i++) for (var k = 0; k < n; k++) { var j = (k + 1) % n, A = rings[i][k], B = rings[i][j], C = rings[i + 1][j], D = rings[i + 1][k]; m.quad(A.p, B.p, C.p, D.p, A.n, B.n, C.n, D.n); }
    if (cap) [[rings[0], -1], [rings[rings.length - 1], 1]].forEach(function (q) { var N = q[0].t.map(function (x) { return x * q[1]; }); for (var k = 0; k < n; k++) m.tri(q[0].c, q[0][k].p, q[0][(k + 1) % n].p, N, N, N); });
    return m;
  }
  function pin(m, r, y0, y1, tip) { // upright pin with a shaped end
    var prof = [[0, y0], [r * .45, y0 + .001], [r, y0 + tip], [r, y1 - .015], [r - .015, y1], [0, y1]], n = 20;
    for (var i = 0; i < prof.length - 1; i++) { var a = prof[i], b = prof[i + 1], d = unit([b[1] - a[1], a[0] - b[0], 0]);
      for (var k = 0; k < n; k++) { var p = k / n * 2 * PI, q = (k + 1) / n * 2 * PI, N1 = [cos(p) * d[0], d[1], sin(p) * d[0]], N2 = [cos(q) * d[0], d[1], sin(q) * d[0]];
        m.quad([cos(p) * a[0], a[1], sin(p) * a[0]], [cos(q) * a[0], a[1], sin(q) * a[0]], [cos(q) * b[0], b[1], sin(q) * b[0]], [cos(p) * b[0], b[1], sin(p) * b[0]], N1, N2, N2, N1); } }
    return m;
  }
  function boxAt(m, x0, y0, z0, x1, y1, z1) {
    var f = [[[1, 0, 0], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [[-1, 0, 0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]], [[0, 1, 0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [[0, -1, 0], [x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]], [[0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[0, 0, -1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]];
    f.forEach(function (q) { m.quad(q[1], q[2], q[3], q[4], q[0], q[0], q[0], q[0]); }); return m;
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  /* ---------- the parts ---------- */
  var BONE = [.93, .87, .80], STEEL = [.80, .80, .84], BRASS = [.93, .62, .27], CORAL = [1, .30, .24], DARK = [.10, .03, .04];
  var parts = [], G = 'plates', KY = -.42; // KY: height of the keyway
  function add(mesh, color, metal, place, tag) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.v), gl.STATIC_DRAW); parts.push({ b: b, n: mesh.v.length / 6, c: color, m: metal, place: place, tag: tag, g: G }); }
  var plate = rrect(2.3, 1.95, .36, 9), T = .2, i;
  for (i = 0; i < 5; i++) (function (i) { // a body made of stacked plates
    var z = (i - 2) * T, m = extrude(new Mesh(), plate, z - T / 2 + .006, z + T / 2 - .006, i === 0 || i === 4 ? .075 : .03);
    if (i === 4) [[-.87, .7], [.87, .7], [-.87, -.7], [.87, -.7]].forEach(function (q) { tubeZ(m, q[0], q[1], .075, z + T / 2 - .02, z + T / 2 + .03); });
    add(m, i % 2 ? CORAL : BONE, i % 2 ? .25 : .12, function (e) { return { t: [0, 0, (i - 2) * .62 * e] }; }, i === 0 ? 'plates' : null);
  })(i);
  function tubeZ(m, x, y, r, z0, z1) { var s = round(r, 18); extrude(m, function (q) { return s(q).map(function (p) { return [p[0] + x, p[1] + y, p[2], p[3]]; }); }, z0, z1, .015); return m; }
  // extrude() fans its caps from the origin, so off-centre discs are built centred and then moved
  tubeZ = function (m, x, y, r, z0, z1) { var t = extrude(new Mesh(), round(r, r > .2 ? 72 : 24), z0, z1, r > .2 ? .03 : .015).v; for (var k = 0; k < t.length; k += 6) { t[k] += x; t[k + 1] += y; } for (k = 0; k < t.length; k++) m.v.push(t[k]); return m; };
  G = 'shackle'; var sh = [], k; sh.push([-.68, .55, 0], [-.68, .9, 0], [-.68, 1.2, 0]); for (k = 1; k < 28; k++) sh.push([-.68 * cos(k / 28 * PI), 1.2 + .74 * sin(k / 28 * PI), 0]); sh.push([.68, 1.2, 0], [.68, .9, 0], [.68, .72, 0]);
  add(tube(new Mesh(), sh, .165, 26, true), STEEL, 1, function (e, o) { return { t: [0, 2.3 * e + .42 * o, 0], hinge: -.68, ry: -.95 * o }; }, 'shackle');
  G = 'plug'; var plug = tubeZ(new Mesh(), 0, 0, .43, -.42, .56);
  add(plug, BRASS, 1, function (e, o) { return { t: [0, KY, 1.85 * e], rz: o * PI / 2 }; }, 'plug');
  var hole = boxAt(new Mesh(), -.045, -.25, .5, .045, .1, .566); tubeZ(hole, 0, .13, .105, .5, .566);
  add(hole, DARK, 0, function (e, o) { return { t: [0, KY, 1.85 * e], rz: o * PI / 2 }; });
  G = 'pins'; [.13, .22, .09, .18, .15].forEach(function (cut, i) { // five pin stacks, back to front
    var z = -.32 + i * .16, sp = function (e) { return (i - 2) * .2 * e; };
    add(pin(new Mesh(), .058, -.28 + cut, .02, .06), BRASS, 1, function (e, o) { return { t: [0, KY + .25 + 1.95 * e, z + sp(e)], k: 1 - o * .001 }; }, i === 0 ? 'key pins' : null);
    add(pin(new Mesh(), .058, .03, .26, .012), STEEL, 1, function (e) { return { t: [0, KY + .25 + 2.17 * e, z + sp(e)] }; }, i === 4 ? 'driver pins' : null);
    var h = []; for (var k = 0; k <= 90; k++) h.push([cos(k / 90 * 12 * PI) * .046, .28 + k / 90 * .32, sin(k / 90 * 12 * PI) * .046]);
    add(tube(new Mesh(), h, .012, 6), STEEL, 1, function (e) { return { t: [0, KY + .25 + 2.39 * e, z + sp(e)] }; }, i === 0 ? 'springs' : null);
  });
  G = 'key'; var key = new Mesh(), ring = []; for (k = 0; k <= 40; k++) ring.push([0, .33 * cos(k / 40 * 2 * PI), 1.42 + .33 * sin(k / 40 * 2 * PI)]);
  tube(key, ring, .085, 14); boxAt(key, -.04, -.12, .56, .04, .12, 1.14); boxAt(key, -.075, -.16, .98, .075, .16, 1.1);
  [.03, -.05, .06, -.02, .02, -.06].forEach(function (y, i) { boxAt(key, -.03, -.14, -.4 + i * .16, .03, y + .04, -.4 + (i + 1) * .16 + .001); });
  add(key, CORAL, .7, function (e, o, s) { var c = Math.max(o, s); return { t: [0, KY, 3.05 * e * (1 - o) + 1.2 * (1 - c)], rz: o * PI / 2, k: c }; }, 'key');

  /* ---------- drawing ---------- */
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram();
  gl.attachShader(pr, shader(gl.VERTEX_SHADER, 'attribute vec3 p,n;uniform mat4 M;uniform vec4 R;varying vec3 N,V;void main(){vec4 w=M*vec4(p,1.);N=mat3(M)*n;V=w.xyz;float d=11.-w.z;gl_Position=vec4(w.xy*R.xy*11.+R.zw*d,1.353*d-7.06,d);}'));
  gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, 'precision highp float;varying vec3 N,V;uniform vec3 C;uniform float K;' +
    'vec3 room(vec3 r){vec3 c=mix(vec3(.10,.015,.03),vec3(.42,.05,.10),smoothstep(-.7,.5,r.y));c+=vec3(1.,.95,.9)*1.25*smoothstep(.10,.0,abs(r.y-.62))*smoothstep(.95,.3,abs(r.x+.15));' +
    'c+=vec3(1.,.96,.93)*.9*smoothstep(.16,.02,abs(r.x+.74))*smoothstep(.9,.1,abs(r.y));c+=vec3(1.,.25,.2)*.9*smoothstep(.2,.0,abs(r.x-.82))*smoothstep(.95,.1,abs(r.y));return c;}' +
    'void main(){vec3 n=normalize(N),v=normalize(vec3(0.,0.,11.)-V);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.45,.8,.65)),r=reflect(-v,n);float d=max(dot(n,l),0.),f=pow(1.-max(dot(n,v),0.),4.);' +
    'vec3 base=C*(vec3(.36,.28,.28)+.80*d+.16*max(n.y,0.));vec3 metal=C*(room(r)*1.25+.34+.42*d);vec3 c=mix(base+room(r)*(.10+.5*f),metal+f*.35,K);c+=pow(max(dot(r,l),0.),60.)*(.35+.5*K);' +
    'c+=vec3(.85,.08,.12)*max(dot(n,normalize(vec3(.8,-.35,-.1))),0.)*.45;gl_FragColor=vec4(pow(min(c,vec3(1.)),vec3(.92)),1.);}'));
  gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'n'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { document.documentElement.classList.add('nogl'); cv.remove(); return; }
  gl.useProgram(pr); gl.enable(gl.DEPTH_TEST); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  var U = {}; ['M', 'R', 'C', 'K'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
  function move(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  function rx(a) { return new Float32Array([1, 0, 0, 0, 0, cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1]); }
  function ry(a) { return new Float32Array([cos(a), 0, -sin(a), 0, 0, 1, 0, 0, sin(a), 0, cos(a), 0, 0, 0, 0, 1]); }
  function rz(a) { return new Float32Array([cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function size(s) { return new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]); }
  function ease(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  // one piece on its own: middle point, how much room it needs, resting angle
  var SOLO = { key: { c: [0, KY, .72], u: 2.7, yaw: -1.15, roll: .5 }, pins: { c: [0, 2.03, 0], u: 2.0, yaw: -1.2, roll: .12, e: 1 }, shackle: { c: [0, 1.22, 0], u: 2.3, yaw: -.5, roll: -.22 } };
  var W, H, D, mx = 0, my = 0, tx = 0, ty = 0, spin = 0, vel = 0, drag = null, last = 0, born = performance.now(), clock = 0, sway = 1, used = born; // the idle sway fades out 4 seconds after the last scroll, click or mouse move
  var S = hosts.map(function (el) { return { el: el, mode: el.dataset.lock, e: 0, o: 0, labels: [].slice.call(el.querySelectorAll('[data-part]')) }; });
  function fit() { D = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.75); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; gl.viewport(0, 0, cv.width, cv.height); wake(); }
  function target(s) { // how far apart, how open
    if (s.mode === 'scroll') { var r = s.el.parentNode.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - H); return [ease(.12, .5, p) - ease(.86, 1, p), 0]; }
    if (s.mode === 'open') { var b = s.el.getBoundingClientRect(); return [0, 1 - ease(H * .5, H * .8, b.top + b.height * .4)]; }
    if (s.mode === 'pick') return [0, s.el.dataset.open === '1' ? 1 : 0];
    return [0, 0];
  }
  var busy = false;
  function wake() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
  function frame(now) {
    busy = false; var dt = Math.min(50, now - last) / 16.7; last = now;
    sway += ((now - used < 4000 ? 1 : 0) - sway) * .04 * dt; if (!still) clock += dt * 16.7 / 1000 * sway;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    mx += (tx - mx) * .07 * dt; my += (ty - my) * .07 * dt; if (!drag) { spin += vel * dt; vel *= .94; spin *= 1 - .012 * dt; }
    var any = false, moving = now - used < 4000 || sway > .01 || Math.abs(vel) > .0005 || Math.abs(spin) > .002 || Math.abs(tx - mx) + Math.abs(ty - my) > .002;
    S.forEach(function (s) {
      var b = s.el.getBoundingClientRect(); if (b.bottom < 0 || b.top > H || !b.width) return; any = true;
      var g = target(s), q = still ? 1 : Math.min(1, .13 * dt); s.e += (g[0] - s.e) * q; s.o += (g[1] - s.o) * q * .7;
      var e = s.e, o = s.o, t = clock; if (Math.abs(g[0] - e) + Math.abs(g[1] - o) > .002) moving = true;
      var intro = still ? 1 : ease(0, 1, (now - born) / 1100), unitPx = Math.min(b.width / (4 + (b.width < 600 || (b.width < 900 && b.height > b.width) ? 3.5 : 2.35) * e), b.height / (4 + 2.35 * e)) * (.8 + .2 * intro);
      var yaw = -.5 + .16 * sin(t * .6) - e * .52 + mx * .35 + spin + (1 - intro) * -2.4 + o * .15, pitch = .16 + .05 * sin(t * .8) + e * .12 + my * .22;
      var root = mul(mul(move(b.width < 600 || (b.width < 900 && b.height > b.width) ? .55 * e : 0, 0, 0), rx(pitch)), mul(ry(yaw), move(0, -.42 - 1.12 * e - .15 * o, -.4 * e)));
      var R = [unitPx * 2 / W, unitPx * 2 / H, (b.left + b.width / 2) / W * 2 - 1, 1 - (b.top + b.height / 2) / H * 2]; gl.uniform4f(U.R, R[0], R[1], R[2], R[3]);
      var solo = SOLO[s.mode];
      if (solo) { unitPx = Math.min(b.width, b.height) / solo.u * (.8 + .2 * intro); yaw = solo.yaw + .3 * sin(t * .5) + mx * .5 + spin + (1 - intro) * -2.4; root = mul(mul(move(0, still ? 0 : .04 * sin(t * .9), 0), mul(rz(solo.roll), rx(pitch))), mul(ry(yaw), move(-solo.c[0], -solo.c[1], -solo.c[2]))); gl.uniform4f(U.R, unitPx * 2 / W, unitPx * 2 / H, R[2], R[3]); }
      var pos = {};
      parts.forEach(function (p) {
        if (solo && p.g !== s.mode) return;
        var a = solo ? p.place(solo.e || 0, 0, 1) : p.place(e, o, ease(.25, .7, e)); if (a.k !== undefined && a.k < .02) return;
        var m = move(a.t[0], a.t[1], a.t[2]); if (a.hinge) m = mul(m, mul(move(a.hinge, 0, 0), mul(ry(a.ry), move(-a.hinge, 0, 0)))); if (a.rz) m = mul(m, rz(a.rz)); if (a.k !== undefined) m = mul(m, size(a.k)); m = mul(root, m);
        gl.bindBuffer(gl.ARRAY_BUFFER, p.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
        gl.uniformMatrix4fv(U.M, false, m); gl.uniform3f(U.C, p.c[0], p.c[1], p.c[2]); gl.uniform1f(U.K, p.m); gl.drawArrays(gl.TRIANGLES, 0, p.n);
        if (p.tag) pos[p.tag] = m;
      });
      if (s.labels.length) s.el.classList.toggle('parts', e > .85);
      s.labels.forEach(function (l) { // names sit beside the parts they point at
        var m = pos[l.dataset.part], on = ease(.75, .97, e); l.style.opacity = m ? on : 0; l.hidden = !m || on < .5; if (!m || !on) return;
        var a = l._at || (l._at = l.dataset.at.split(',').map(Number)), x = m[0] * a[0] + m[4] * a[1] + m[8] * a[2] + m[12], y = m[1] * a[0] + m[5] * a[1] + m[9] * a[2] + m[13], z = m[2] * a[0] + m[6] * a[1] + m[10] * a[2] + m[14], f = 11 / (11 - z);
        l.style.transform = 'translate(' + (b.width / 2 + x * unitPx * f).toFixed(1) + 'px,' + (b.height / 2 - y * unitPx * f).toFixed(1) + 'px)';
      });
    });
    if (any && !document.hidden && (moving && !still || Math.abs(vel) > .0005 || drag)) wake();
  }
  addEventListener('resize', fit); function touch() { used = performance.now(); wake(); } ['scroll', 'pointermove', 'pointerdown', 'click', 'keydown'].forEach(function (n) { addEventListener(n, touch, { passive: true }); }); document.addEventListener('visibilitychange', wake);
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !still) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } if (drag !== null && drag !== false) { vel = (e.clientX - drag) * .0022; spin += (e.clientX - drag) * .009; drag = e.clientX; wake(); } }, { passive: true });
  hosts.forEach(function (h) { h.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; if (e.pointerType === 'mouse') { drag = e.clientX || 1; h.classList.add('held'); wake(); } }); });
  addEventListener('pointerup', function () { drag = null; hosts.forEach(function (h) { h.classList.remove('held'); }); });
  fit();
})();
