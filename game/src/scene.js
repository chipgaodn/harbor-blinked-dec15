// The harbor painter: one procedural night-market scene, drawn twice. The right-hand copy
// flips a handful of toggles (see levels.js); everything else — stars, windows, lanterns,
// reflections — is seeded so both pictures agree pixel for pixel except where they lie.

function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawSky(ctx, pal, flipped, t, rand) {
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  g.addColorStop(0, pal.sky[0]); g.addColorStop(0.55, pal.sky[1]); g.addColorStop(1, pal.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 590, 500);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 590, y = rand() * 190, s = rand();
    ctx.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.fillStyle = '#fff6d8';
    ctx.fillRect(x, y, s > 0.85 ? 2.4 : 1.4, s > 0.85 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;
  // The moon: full in one picture, a crescent in the other.
  ctx.save();
  ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 34;
  ctx.fillStyle = '#ffedb3';
  ctx.beginPath(); ctx.arc(80, 66, 30, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (flipped('moon')) {
    ctx.fillStyle = pal.sky[0];
    ctx.globalAlpha = 0.92;
    ctx.beginPath(); ctx.arc(96, 56, 26, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(205,205,245,0.26)';
  for (const [cx, cy, s] of [[170, 52, 1], [330, 38, 0.8], [470, 84, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26 * s, cy + 4 * s, 32 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawGull(ctx, 352, 104, 1);
  drawGull(ctx, 438, 138, 0.8);
  if (flipped('gull')) drawGull(ctx, 398, 118, 1.05);
}

function drawGull(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(240,244,255,0.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y + 3 * s);
  ctx.quadraticCurveTo(x - 5 * s, y - 6 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 6 * s, x + 13 * s, y + 3 * s);
  ctx.stroke();
}

function drawHillsAndLighthouse(ctx, pal, flipped, t) {
  ctx.fillStyle = pal.hill;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(120, 205, 260, 262);
  ctx.quadraticCurveTo(400, 315, 590, 240);
  ctx.lineTo(590, 500); ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();
  // Lighthouse on the right headland, sweeping a slow beam.
  const beam = Math.sin(t * 0.35) * 0.16;
  ctx.save();
  ctx.translate(535, 176); ctx.rotate(-0.5 + beam);
  const bg = ctx.createLinearGradient(0, 0, -300, 0);
  bg.addColorStop(0, 'rgba(255,233,168,0.4)'); bg.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-300, -34); ctx.lineTo(-300, 34); ctx.closePath(); ctx.fill();
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c94f4f';
    const y = 196 + i * 26, w = 30 - i * 1.6;
    ctx.fillRect(535 - w / 2, y, w, 26);
  }
  ctx.fillStyle = '#2a2f4a'; ctx.fillRect(520, 186, 30, 12);
  ctx.save();
  ctx.shadowColor = '#ffe9a8'; ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(526, 164, 18, 22);
  ctx.restore();
  ctx.fillStyle = '#2a2f4a';
  ctx.beginPath(); ctx.moveTo(518, 164); ctx.lineTo(535, 146); ctx.lineTo(552, 164); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a2f4a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(535, 146); ctx.lineTo(535, 128); ctx.stroke();
  ctx.fillStyle = flipped('flag') ? '#2ea8a0' : '#e8875a';
  ctx.beginPath();
  ctx.moveTo(535, 128); ctx.lineTo(556, 134); ctx.lineTo(535, 141); ctx.closePath(); ctx.fill();
}

function drawTown(ctx, pal, flipped, rand) {
  const houses = [
    [18, 252, 74, 86], [96, 236, 66, 102], [252, 244, 78, 94],
    [334, 228, 70, 110], [408, 248, 76, 90], [470, 262, 58, 76],
  ];
  for (const [x, y, w, h] of houses) {
    ctx.fillStyle = pal.town; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = pal.roof;
    ctx.beginPath();
    ctx.moveTo(x - 5, y); ctx.lineTo(x + w / 2, y - 30); ctx.lineTo(x + w + 5, y); ctx.closePath(); ctx.fill();
    for (let wy = y + 14; wy < y + h - 12; wy += 26) {
      for (let wx = x + 10; wx < x + w - 12; wx += 22) {
        const lit = rand() > 0.42;
        ctx.fillStyle = lit ? '#ffd98a' : 'rgba(16,22,48,0.85)';
        ctx.fillRect(wx, wy, 11, 15);
        ctx.strokeStyle = 'rgba(10,14,34,0.6)'; ctx.lineWidth = 1;
        ctx.strokeRect(wx, wy, 11, 15);
      }
    }
  }
  // The one window that may go dark (drawn over the house grid so both copies agree).
  ctx.fillStyle = flipped('window') ? 'rgba(16,22,48,0.95)' : '#ffe3a8';
  ctx.fillRect(350, 254, 13, 17);
  ctx.strokeStyle = 'rgba(10,14,34,0.7)'; ctx.strokeRect(350, 254, 13, 17);
  // Chimney with, or without, its curl of smoke.
  ctx.fillStyle = pal.roof; ctx.fillRect(120, 196, 16, 34);
  if (!flipped('smoke')) {
    ctx.fillStyle = 'rgba(235,238,250,0.55)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(128 + i * 7, 188 - i * 13, 7 + i * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawClockTower(ctx, pal, flipped);
}

function drawClockTower(ctx, pal, flipped) {
  ctx.fillStyle = pal.town; ctx.fillRect(192, 196, 44, 142);
  ctx.fillStyle = pal.roof;
  ctx.beginPath(); ctx.moveTo(186, 196); ctx.lineTo(214, 158); ctx.lineTo(242, 196); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6ecd2';
  ctx.beginPath(); ctx.arc(214, 214, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(214, 214, 21, 0, Math.PI * 2); ctx.stroke();
  const hour = flipped('clock') ? 3 : 9;
  ctx.strokeStyle = '#33304a'; ctx.lineCap = 'round';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(214, 214);
  ctx.lineTo(214 + Math.sin(hour * Math.PI / 6) * 12, 214 - Math.cos(hour * Math.PI / 6) * 12); ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(214, 214); ctx.lineTo(214, 200); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(207, 262, 14, 20);
  ctx.fillRect(207, 300, 14, 20);
}

function drawLanternString(ctx, flipped, t) {
  const wireY = (x) => 54 + 46 * (1 - Math.pow((x - 295) / 272, 2));
  ctx.strokeStyle = 'rgba(20,24,48,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 24; x <= 566; x += 8) {
    if (x === 24) ctx.moveTo(x, wireY(x)); else ctx.lineTo(x, wireY(x));
  }
  ctx.stroke();
  const colors = ['#e85454', '#f2a541', '#2ea8a0', '#e87ab0', '#f6d365'];
  for (let i = 0; i < 11; i++) {
    const x = 52 + i * 49;
    if (i === 5 && flipped('lantern')) continue; // the missing red lantern, dead centre
    const sway = Math.sin(t * 1.3 + i * 1.1) * 2.4;
    const y = wireY(x) + 17;
    ctx.strokeStyle = 'rgba(20,24,48,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, wireY(x)); ctx.lineTo(x + sway, y - 11); ctx.stroke();
    ctx.save();
    ctx.shadowColor = colors[i % colors.length]; ctx.shadowBlur = 16;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.ellipse(x + sway, y, 10.5, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(90,40,20,0.45)'; ctx.lineWidth = 1;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath(); ctx.ellipse(x + sway + dx * 0.55, y, 4.5, 12.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(x + sway - 4, y - 15, 8, 4);
  }
}

function drawStall(ctx, x, awningA, awningB, sign, goods) {
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(x + 6, 356, 8, 78); ctx.fillRect(x + 146, 356, 8, 78);
  ctx.fillStyle = '#6e4a2c'; ctx.fillRect(x, 392, 160, 44);
  ctx.fillStyle = '#7d5734'; ctx.fillRect(x - 4, 386, 168, 10);
  // Striped awning with a scalloped edge.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.beginPath();
    ctx.moveTo(x - 8 + i * 22, 356);
    ctx.lineTo(x + 4 + i * 20, 320);
    ctx.lineTo(x + 24 + i * 20, 320);
    ctx.lineTo(x + 14 + i * 22, 356);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 3 + i * 22, 356, 11, 0, Math.PI); ctx.fill();
  }
  goods(ctx, x);
  if (sign) {
    ctx.fillStyle = '#f6ecd2';
    roundRect(ctx, x + 42, 306, 76, 30, 5); ctx.fill();
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#7a3b2e';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sign, x + 80, 322);
  }
}

function fruitPile(ctx, x, color, leaf) {
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 5 - row; i++) {
      const fx = x + 52 + i * 19 + row * 9.5, fy = 380 - row * 14;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(fx, fy, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(fx - 3, fy - 3.5, 3, 0, Math.PI * 2); ctx.fill();
      if (leaf) { ctx.fillStyle = '#4a9a4a'; ctx.fillRect(fx - 1, fy - 13, 6, 4); }
    }
  }
}

function jarsAndFish(ctx, x) {
  const jarColors = ['#2ea8a0', '#e87ab0', '#f2a541', '#7ab0e8'];
  jarColors.forEach((c, i) => {
    const jx = x + 26 + i * 30;
    ctx.fillStyle = c;
    roundRect(ctx, jx, 356, 20, 30, 6); ctx.fill();
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(jx + 3, 350, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(jx + 4, 360, 4, 20);
  });
  ctx.fillStyle = '#b8c8d8';
  for (let i = 0; i < 3; i++) {
    const fx = x + 96 + i * 8, fy = 380 - i * 3;
    ctx.beginPath(); ctx.ellipse(fx, fy, 17, 6, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 15, fy); ctx.lineTo(fx + 25, fy - 7); ctx.lineTo(fx + 25, fy + 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22304a';
    ctx.beginPath(); ctx.arc(fx - 10, fy - 1.5, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8c8d8';
  }
}

function drawMarket(ctx, flipped) {
  drawStall(ctx, 52, '#c94f4f', '#f6ecd2', null, (c, x) =>
    fruitPile(c, x, flipped('fruit') ? '#d93a3a' : '#f28c28', flipped('fruit')));
  drawStall(ctx, 222, flipped('awning') ? '#e86a8a' : '#2ea8a0', '#f6ecd2', null, jarsAndFish);
  drawStall(ctx, 392, '#f2a541', '#f6ecd2', flipped('sign') ? 'SEA' : 'TEA', (c, x) => {
    // Teapots and cups on the right-hand stall.
    for (let i = 0; i < 3; i++) {
      const px = x + 34 + i * 42;
      ctx.fillStyle = ['#7ab0e8', '#e87ab0', '#2ea8a0'][i];
      ctx.beginPath(); ctx.ellipse(px, 372, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(px + 13, 368); ctx.lineTo(px + 24, 360); ctx.lineTo(px + 15, 376); ctx.closePath(); ctx.fill();
      ctx.fillRect(px - 4, 356, 8, 5);
    }
  });
  // String of small bulbs between the stalls.
  ctx.strokeStyle = 'rgba(20,24,48,0.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(40, 306); ctx.quadraticCurveTo(295, 344, 552, 306); ctx.stroke();
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const x = (1 - u) * (1 - u) * 40 + 2 * (1 - u) * u * 295 + u * u * 552;
    const y = (1 - u) * (1 - u) * 306 + 2 * (1 - u) * u * 344 + u * u * 306;
    ctx.save();
    ctx.shadowColor = '#ffd98a'; ctx.shadowBlur = 9;
    ctx.fillStyle = '#ffe3a8';
    ctx.beginPath(); ctx.arc(x, y + 5, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawDockAndWater(ctx, pal, flipped, t, rand) {
  ctx.fillStyle = pal.dock; ctx.fillRect(0, 434, 590, 26);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 0; x < 590; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, 434); ctx.lineTo(x, 460); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,160,0.14)'; ctx.fillRect(0, 434, 590, 4);
  // Crates, and the cat who may or may not be sitting on them.
  ctx.fillStyle = '#8a6238'; ctx.fillRect(58, 402, 52, 36);
  ctx.strokeStyle = '#5f4122'; ctx.lineWidth = 3; ctx.strokeRect(58, 402, 52, 36);
  ctx.beginPath(); ctx.moveTo(58, 402); ctx.lineTo(110, 438); ctx.moveTo(110, 402); ctx.lineTo(58, 438); ctx.stroke();
  ctx.fillStyle = '#77522e'; ctx.fillRect(112, 416, 40, 24);
  ctx.strokeRect(112, 416, 40, 24);
  if (!flipped('cat')) drawCat(ctx, 84, 402);
  // The striped barrel at the far end of the dock.
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, 530, 400, 36, 44, 7); ctx.fill();
  ctx.strokeStyle = flipped('barrel') ? '#7a5230' : '#3a3f5a';
  ctx.lineWidth = 5;
  for (const y of [410, 424, 438]) {
    ctx.beginPath(); ctx.moveTo(531, y); ctx.lineTo(565, y); ctx.stroke();
  }
  // Water with lantern reflections.
  const wg = ctx.createLinearGradient(0, 460, 0, 500);
  wg.addColorStop(0, pal.water[0]); wg.addColorStop(1, pal.water[1]);
  ctx.fillStyle = wg; ctx.fillRect(0, 460, 590, 40);
  const streaks = [70, 150, 252, 340, 430, 520];
  streaks.forEach((x, i) => {
    if (x === 252 && flipped('reflection')) return;
    ctx.fillStyle = i % 2 ? 'rgba(242,165,65,0.5)' : 'rgba(255,217,138,0.55)';
    for (let j = 0; j < 4; j++) {
      const w = 26 - j * 5, wob = Math.sin(t * 2 + i * 2 + j) * 3;
      ctx.fillRect(x - w / 2 + wob, 464 + j * 9, w, 3);
    }
  });
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = 'rgba(200,220,255,0.28)';
    ctx.fillRect(rand() * 590, 463 + rand() * 34, 9 + rand() * 14, 1.8);
  }
  drawBoat(ctx, flipped, t);
}

function drawCat(ctx, x, y) {
  // A warm rim of lantern light so the cat reads against the dark stall behind it.
  ctx.save();
  ctx.shadowColor = 'rgba(255,217,138,0.85)'; ctx.shadowBlur = 12;
  ctx.fillStyle = '#463d63';
  ctx.beginPath(); ctx.ellipse(x, y - 12, 16, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#463d63';
  ctx.beginPath(); ctx.ellipse(x, y - 12, 15, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 9, y - 27, 9.5, 0, Math.PI * 2); ctx.fill();
  for (const dx of [3, 14]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 4, y - 33); ctx.lineTo(x + dx, y - 43); ctx.lineTo(x + dx + 4, y - 33);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#2e2a3e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 6);
  ctx.quadraticCurveTo(x - 26, y - 14, x - 22, y - 30);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(x + 6, y - 28, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 13, y - 28, 1.7, 0, Math.PI * 2); ctx.fill();
}

function drawBoat(ctx, flipped, t) {
  const bob = Math.sin(t * 1.4) * 2;
  ctx.save();
  ctx.translate(0, bob);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(474, 402); ctx.lineTo(474, 470); ctx.stroke();
  ctx.fillStyle = flipped('sail') ? '#e86a5a' : '#f6ecd2';
  ctx.beginPath();
  ctx.moveTo(478, 406); ctx.lineTo(478, 464); ctx.lineTo(516, 464);
  ctx.quadraticCurveTo(492, 436, 478, 406);
  ctx.fill();
  ctx.fillStyle = flipped('sail') ? '#f6ecd2' : '#e8875a';
  ctx.beginPath();
  ctx.moveTo(470, 414); ctx.lineTo(470, 464); ctx.lineTo(444, 464);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e3b2a';
  ctx.beginPath();
  ctx.moveTo(432, 466); ctx.lineTo(528, 466); ctx.lineTo(512, 488); ctx.lineTo(448, 488);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a4f36'; ctx.fillRect(432, 462, 96, 6);
  ctx.save();
  ctx.shadowColor = '#ffd98a'; ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(474, 398, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Draw one harbor picture at (ox, oy). `flipped(id)` says which lies this copy tells. */
export function drawHarborScene(ctx, ox, oy, level, flipped, t) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath(); ctx.roundRect(0, 0, 590, 500, 14); ctx.clip();
  const rand = seededRandom(1234 + level.name.length * 77);
  drawSky(ctx, level.palette, flipped, t, rand);
  drawHillsAndLighthouse(ctx, level.palette, flipped, t);
  drawTown(ctx, level.palette, flipped, rand);
  drawMarket(ctx, flipped);
  drawDockAndWater(ctx, level.palette, flipped, t, rand);
  drawLanternString(ctx, flipped, t);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,233,190,0.55)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(ox, oy, 590, 500, 14); ctx.stroke();
}
