// Novas funções da Cidade Aberta 3D. O jogo executa com: eval(window.CKR_MAIS||"")
window.CKR_MAIS = "(" + function () {
/* ---------- personagens mais modelados ---------- */
var gPerna = new T.CylinderGeometry(.17, .11, .9, 8), gBraco = new T.CylinderGeometry(.12, .08, .72, 8), gTronco = new T.CylinderGeometry(.4, .29, .8, 10).scale(1, 1, .6);
var gBola = new T.SphereGeometry(1, 8, 6), detalhes = [];
function peca(pai, geo, cor, x, y, z, sx, sy, sz) { var m = new T.Mesh(geo, M(cor)); m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); pai.add(m); return m; }
function modelar(pm) {
  var d = new T.Group(), pele = 0xd9a77c;
  pm.g.children.forEach(function (c) { var p = c.geometry && c.geometry.parameters; if (p && p.radius === .22) pele = c.material.color.getHex(); if (p && p.width === .74) c.geometry = gTronco; });
  pm.legs.forEach(function (l) { l.children[0].geometry = gPerna; peca(l, BX(.24, .14, .42), 0x1c1a18, 0, -.86, .07); });
  pm.arms.forEach(function (a) { a.children[0].geometry = gBraco; peca(a, gBola, pele, 0, -.79, 0, .09, .11, .09); });
  [-.08, .08].forEach(function (x) { peca(d, gBola, 0xffffff, x, 1.95, .195, .042, .032, .025); peca(d, gBola, 0x221a14, x, 1.95, .218, .02, .022, .012); });
  peca(d, gBola, pele, 0, 1.89, .225, .035, .05, .04); peca(d, BX(.1, .022, .02), 0x8a3a34, 0, 1.83, .207);
  [-.22, .22].forEach(function (x) { peca(d, gBola, pele, x, 1.92, 0, .035, .06, .045); });
  peca(d, gBola, pele, 0, 1.71, 0, .1, .1, .1); peca(d, BX(.56, .08, .36), 0x2a2018, 0, .93, 0);
  pm.g.add(d); detalhes.push({ pm: pm, d: d });
}
modelar(player.pm); npcs.forEach(function (n) { modelar(n.p); });

/* ---------- conversas ---------- */
var FALAS = ["Oi, tudo bem?", "Viu o avião?", "Que calor hoje!", "Vamos ao lago?", "Kkkk, verdade!", "Até mais tarde!"];
function balao() {
  var c = document.createElement("canvas"); c.width = 256; c.height = 64;
  var s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false })); s.scale.set(2.4, .6, 1); s.position.y = 2.65; s.userData.c = c; return s;
}
function falar(n, texto) {
  if (!n.balao) { n.balao = balao(); n.p.g.add(n.balao); }
  var x = n.balao.userData.c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 64); x.fillStyle = "#111"; x.font = "bold 26px Arial"; x.textAlign = "center";
  x.fillText(texto || FALAS[Math.floor(Math.random() * FALAS.length)], 128, 42); n.balao.material.map.needsUpdate = true;
}
function conversar() {
  var livres = npcs.filter(function (n) { return n.state === "walk"; }), feitos = 0;
  livres.forEach(function (a) {
    if (a.state !== "walk" || feitos >= 3) return;
    var b = livres.filter(function (o) { return o !== a && o.state === "walk" && o.bx === a.bx && o.bz === a.bz; })[0]; if (!b) return;
    b.x = a.x + 1.3; b.z = a.z; feitos++;
    [[a, b], [b, a]].forEach(function (p) { p[0].state = "talk"; p[0].com = p[1]; p[0].fim = 10 + Math.random() * 12; p[0].vez = Math.random() * 3; });
  });
}
conversar(); setInterval(conversar, 9000);
var oNPC = updateNPC;
updateNPC = function (n, dt) {
  if (n.state === "jogado") { // puxado do carro: é arremessado, cai, levanta e sai
    n.t2 += dt; var t = n.t2, g = n.p.g, deitado = t < 1.7 ? Math.min(1, t / .35) : Math.max(0, 1 - (t - 1.7) / .5);
    if (t < .5) { n.x += n.vx * dt; n.z += n.vz * dt; pushOut(n, .4); }
    n.y = groundH(n.x, n.z); g.rotation.order = "YXZ"; g.rotation.x = -deitado * 1.5;
    g.position.set(n.x, n.y + deitado * .2 + (t < .5 ? Math.sin(t / .5 * Math.PI) * .6 : 0), n.z);
    n.p.arms[0].rotation.x = n.p.arms[1].rotation.x = -deitado * 2.2;
    if (n.balao) n.balao.visible = true;
    if (t > 2.3) { g.rotation.x = 0; if (n.balao) n.balao.visible = false; goRing(n); n.speed = 3; }
    return;
  }
  if (n.state !== "talk") { if (n.balao) n.balao.visible = false; return oNPC(n, dt); }
  n.fim -= dt; n.vez -= dt;
  if (n.vez <= 0) { n.vez = 3 + Math.random() * 2; falar(n); n.gesto = 1.6; }
  n.gesto = Math.max(0, (n.gesto || 0) - dt);
  n.y = groundH(n.x, n.z); n.p.g.position.set(n.x, n.y, n.z); n.p.g.rotation.y = Math.atan2(n.com.x - n.x, n.com.z - n.z);
  animPerson(n.p, 0, dt); n.p.arms[1].rotation.x = n.gesto ? -.9 + Math.sin(n.gesto * 12) * .3 : 0;
  if (n.balao) n.balao.visible = n.gesto > 0 && dist2(n.x - player.x, n.z - player.z) < 30;
  if (n.fim <= 0) { if (n.balao) n.balao.visible = false; goRing(n); }
};

/* ---------- pedestres não atravessam carros ---------- */
var oNPC2 = updateNPC;
updateNPC = function (n, dt) {
  if (n.state === "inCar") return;
  var s0 = n.s;
  oNPC2(n, dt);
  if (n.state === "inCar") return;
  for (var i = 0; i < vehicles.length; i++) {
    var v = vehicles[i];
    if (dist2(n.x - v.x, n.z - v.z) > v.m.L / 2 + 1) continue;
    var ax = n.x, az = n.z;
    pushFromCar(n, .42, v);
    if (ax === n.x && az === n.z) continue;
    if (n.state === "walk") { n.s = s0; n.dir = -n.dir; }        // meia-volta
    else if (n.state !== "jogado") {                              // contorna pelo lado
      var fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), lado = (n.x - v.x) * fx + (n.z - v.z) * fz >= 0 ? 1 : -1;
      n.x += fx * lado * 1.6 * dt; n.z += fz * lado * 1.6 * dt;
    }
  }
  n.p.g.position.x = n.x; n.p.g.position.z = n.z;
};

/* ---------- portas, escadas e terraço ---------- */
var andares = [], H = 4, BXI = -1200, BZI = 1200, dentro = null, interior = null;
function chapa(cor) { return new T.MeshBasicMaterial({ color: cor }); }
function caixa(pai, w, h, d, cor, x, y, z) { var m = new T.Mesh(BX(w, h, d), chapa(cor)); m.position.set(x, y, z); pai.add(m); return m; }
var predios = scene.children.filter(function (m) { return m.isMesh && Array.isArray(m.material) && m.geometry.parameters.height >= 12; }).map(function (m) {
  var p = m.geometry.parameters, o = { x: m.position.x, z: m.position.z, w: p.width, d: p.depth, topo: CURB + p.height, n: Math.round(clamp(p.height / H, 3, 12)) };
  o.porta = new T.Group(); o.porta.position.set(o.x - 1.1, CURB, o.z + o.d / 2 + .1); caixa(o.porta, 2.2, 3, .12, 0x6b4324, 1.1, 1.5, 0); caixa(o.porta, .15, .15, .15, 0xf2d12e, 1.9, 1.4, .12);
  scene.add(o.porta); return o;
});
function montar(b) {
  if (interior) scene.remove(interior);
  andares = [];
  var g = interior = new T.Group(); g.position.set(BXI, 0, BZI); scene.add(g);
  var alt = b.n * H + H;
  caixa(g, .2, alt, 14.4, 0xd9d0bd, -6.2, alt / 2, 0); caixa(g, .2, alt, 14.4, 0xcfc6b2, 6.2, alt / 2, 0);
  caixa(g, 12.6, alt, .2, 0xbfb6a3, 0, alt / 2, -7.2); caixa(g, 12.6, alt, .2, 0xbfb6a3, 0, alt / 2, 7.2);
  for (var k = 0; k <= b.n; k++) {
    var y = k * H, cor = k % 2 ? 0x8a7a68 : 0x9a8a76;
    var a = new T.Group(); g.add(a); andares.push(a);
    caixa(a, 7, .15, 8, cor, 0, y - .06, 0); caixa(a, 12, .15, 3, cor, 0, y - .06, -5.5); caixa(a, 12, .15, 3, cor, 0, y - .06, 5.5);
    if (k < b.n) {
      var lado = k % 2 ? 1 : -1;
      for (var i = 0; i < 16; i++) caixa(a, 2.4, (i + 1) * H / 16, .5, i % 2 ? 0x6e6a66 : 0x98938c, lado * 4.75, y + (i + 1) * H / 32, -lado * (3.75 - i * .5));
    }
  }
  caixa(g, 2.2, 3, .1, 0x6b4324, 0, 1.5, 7.05); caixa(g, 2.2, 3, .1, 0x2f9a55, 0, b.n * H + 1.5, -7.05);
}
// altura do piso mais próxima da atual (null = não dá para ir)
function piso(x, z, y, n) {
  if (Math.abs(x) > 5.7 || Math.abs(z) > 6.7) return null;
  var lado = x < -3.5 ? 0 : x > 3.5 ? 1 : -1, melhor = null;
  for (var k = 0; k <= n; k++) {
    var h = null;
    if (lado < 0 || Math.abs(z) >= 4) h = k * H;
    else if (k < n && k % 2 === lado) h = k * H + H * (lado ? (z + 4) / 8 : (4 - z) / 8);
    if (h !== null && Math.abs(h - y) < .7 && (melhor === null || Math.abs(h - y) < Math.abs(melhor - y))) melhor = h;
  }
  return melhor;
}
function livre(b, x, z) {
  return b.solidos.every(function (o) { return Math.abs(x - o[0]) > o[2] + .45 || Math.abs(z - o[1]) > o[3] + .45; });
}
function prepararTerraco(b) {
  if (b.solidos) return;
  b.solidos = [[b.x, b.z, 1, .8]];
  caixa(scene, 2, 2.6, 1.6, 0x2f9a55, b.x, b.topo + 1.3, b.z);
  caixa(scene, .9, 2, .05, 0x6b4324, b.x, b.topo + 1, b.z + .83);
  scene.children.forEach(function (m) { // leva a caixa d'água para o canto
    var p = m.isMesh && m.geometry.parameters;
    if (!p || p.height !== 2 || Math.abs(m.position.y - b.topo - 1) > .01 || Math.abs(m.position.x - b.x) > b.w / 2 || Math.abs(m.position.z - b.z) > b.d / 2) return;
    m.position.x = b.x - b.w * .3; m.position.z = b.z - b.d * .3;
    b.solidos.push([m.position.x, m.position.z, p.width / 2, p.depth / 2]);
  });
}
function por(x, z, y) { player.x = x; player.z = z; player.y = y; player.vy = 0; player.onGround = true; }
var oFoot = updateOnFoot;
updateOnFoot = function (dt) {
  if (!dentro) return oFoot(dt);
  var ix = K("KeyD") - K("KeyA") + joy.x, iz = K("KeyW") + K("ArrowUp") - K("KeyS") - K("ArrowDown") - joy.y, l = dist2(ix, iz), vel = 0;
  camYaw += (K("ArrowLeft") - K("ArrowRight")) * 1.8 * dt; jumpBtn = false;
  if (l > .08) {
    vel = (runBtn || K("ShiftLeft") ? 7 : 4) * Math.min(1, l); ix /= l; iz /= l;
    var dx = -Math.sin(camYaw) * iz + Math.cos(camYaw) * ix, dz = -Math.cos(camYaw) * iz - Math.sin(camYaw) * ix, b = dentro.b;
    var nx = player.x + dx * vel * dt, nz = player.z + dz * vel * dt;
    player.yaw = Math.atan2(dx, dz);
    if (dentro.terraco) {
      nx = clamp(nx, b.x - b.w / 2 + .5, b.x + b.w / 2 - .5); nz = clamp(nz, b.z - b.d / 2 + .5, b.z + b.d / 2 - .5);
      if (livre(b, nx, player.z)) player.x = nx;
      if (livre(b, player.x, nz)) player.z = nz;
    } else {
      var h = piso(nx - BXI, player.z - BZI, player.y, b.n);
      if (h !== null) { player.x = nx; player.y = h; }
      h = piso(player.x - BXI, nz - BZI, player.y, b.n);
      if (h !== null) { player.z = nz; player.y = h; }
    }
  }
  if (animPerson(player.pm, vel, dt)) sfxStep(1);
  player.pm.g.visible = true; player.pm.g.position.set(player.x, player.y, player.z); player.pm.g.rotation.y = player.yaw;
};
// o que a tecla F faz agora
function acao() {
  if (pcar || flying) return null;
  if (!dentro) {
    var p = predios.filter(function (b) { return player.y < 2 && dist2(player.x - b.x, player.z - b.z - b.d / 2) < 2.6; })[0];
    return p && { t: "abrir a porta e entrar", f: function () {
      var i = 0, abre = setInterval(function () {
        p.porta.rotation.y = -(++i) * .2;
        if (i === 8) { clearInterval(abre); montar(p); dentro = { b: p }; por(BXI, BZI + 5.5, 0); camYaw = 0; p.porta.rotation.y = 0; sfxThud(); }
      }, 50);
    } };
  }
  var b = dentro.b, x = player.x - BXI, z = player.z - BZI;
  if (dentro.terraco) return dist2(player.x - b.x, player.z - b.z) < 2.5 && { t: "descer pelas escadas", f: function () { dentro.terraco = false; por(BXI, BZI - 5.5, b.n * H); } };
  if (player.y < 1 && Math.abs(x) < 2 && z > 4.5) return { t: "sair do prédio", f: function () { dentro = null; por(b.x, b.z + b.d / 2 + 1.3, CURB); camYaw = 0; } };
  if (player.y > b.n * H - .5 && Math.abs(x) < 2 && z < -4.5) return { t: "abrir a porta do terraço", f: function () { dentro.terraco = true; por(b.x, b.z + 1.8, b.topo); prepararTerraco(b); sfxThud(); } };
  return null;
}
/* ---------- tomar carro parado ---------- */
var oToggle = toggleCar;
toggleCar = function () {
  if (!started) return;
  var a = acao(); if (a) return a.f();
  if (dentro) return;
  if (!pcar && !flying) {
    var alvo = null, md = 4;
    vehicles.forEach(function (v) { var d = dist2(player.x - v.x, player.z - v.z); if (d < md) { md = d; alvo = v; } });
    if (alvo && alvo.state !== "parked") {
      if (Math.abs(alvo.speed) > .8) return toast("Só dá para pegar o carro parado", 1.5);
      var n = alvo.driver; alvo.driver = null; alvo.state = "parked"; alvo.speed = 0; alvo.m.driver.g.visible = false;
      if (n) {
        var lx = Math.cos(alvo.yaw), lz = -Math.sin(alvo.yaw);
        n.x = alvo.x + lx * 1.4; n.z = alvo.z + lz * 1.4; n.vx = lx * 4; n.vz = lz * 4; n.t2 = 0; n.state = "jogado"; n.car = null;
        n.p.g.visible = true; n.yaw = n.p.g.rotation.y = Math.atan2(-lx, -lz); falar(n, "Ei! Meu carro!");
        var porta = new T.Group(); porta.position.set(.96, .9, .5); caixa(porta, .08, .9, 1.2, 0x333333, 0, 0, -.6); alvo.m.g.add(porta);
        porta.rotation.y = -1.1; setTimeout(function () { alvo.m.g.remove(porta); }, 900);
        sfxThud(); toast("Você tomou o carro!", 1.5);
      }
    }
  }
  oToggle();
};
var oGo = goAirport; goAirport = function () { if (!dentro) oGo(); };
var oCam = updateCamera;
updateCamera = function (dt) {
  detalhes.forEach(function (o) { o.d.visible = dist2(o.pm.g.position.x - camera.position.x, o.pm.g.position.z - camera.position.z) < 40; });
  if (!dentro) return oCam(dt);
  var dist = dentro.terraco ? 7 : 4, cx = player.x + Math.sin(camYaw) * dist, cz = player.z + Math.cos(camYaw) * dist;
  if (!dentro.terraco) { cx = clamp(cx, BXI - 5.8, BXI + 5.8); cz = clamp(cz, BZI - 6.8, BZI + 6.8); }
  var f = Math.floor((player.y + .05) / H);
  andares.forEach(function (a, k) { a.visible = k === f || k === f - 1; });
  camera.position.set(cx, player.y + (dentro.terraco ? 2 + camPit * 6 : 4.3), cz); camera.lookAt(player.x, player.y + 1.4, player.z);
};
var oArea = areaName;
areaName = function (x, z) { if (!dentro) return oArea(x, z); return dentro.terraco ? "Terraço" : "Andar " + Math.floor((player.y + .5) / H) + " de " + dentro.b.n; };
elHint.style.bottom = "auto"; elHint.style.top = "100px";
var oMapa = minimap;
minimap = function () {
  oMapa(); var a = started && acao();
  if (a) { elHint.style.display = "block"; elHint.textContent = (touch ? "Entrar/Sair: " : "F  ") + a.t; }
};

/* ---------- jogo gravado ---------- */
var CHAVE = "ckr_cidade_aberta";
try {
  var s = JSON.parse(localStorage.getItem(CHAVE));
  if (s) {
    por(s.x, s.z, s.y); player.sw = s.y > .14; camYaw = s.cam; gameTime = s.t;
    s.carros.forEach(function (c) {
      var v = vehicles[c[0]]; if (!v) return;
      if (v.driver) { var n = v.driver; v.driver = null; v.m.driver.g.visible = false; n.x = c[1] + 2.4; n.z = c[2]; goRing(n); }
      v.state = "parked"; v.speed = 0; v.x = c[1]; v.z = c[2]; v.yaw = c[3];
    });
    if (s.av) { av.x = s.av[0]; av.z = s.av[1]; av.yaw = s.av[2]; drawAv(); }
  }
} catch (e) {}
function gravar() {
  if (!started) return;
  var b = dentro && dentro.b, carros = [];
  vehicles.forEach(function (v, i) { if (v.state === "parked" || v === pcar) carros.push([i, v.x, v.z, v.yaw]); });
  var x = b ? b.x : player.x, z = b ? b.z + b.d / 2 + 1.3 : player.z;
  if (pcar) { x += Math.cos(pcar.yaw) * 2.3; z -= Math.sin(pcar.yaw) * 2.3; }
  if (flying) { x = 45 + 8; z = -450; }
  try { localStorage.setItem(CHAVE, JSON.stringify({ x: x, z: z, y: groundH(x, z), cam: camYaw, t: gameTime, carros: carros, av: av.air ? null : [av.x, av.z, av.yaw] })); } catch (e) {}
}
setInterval(gravar, 3000); addEventListener("pagehide", gravar);
} + ")()";
