/* 기존 봉제 판다 그림을 머리, 몸통, 팔다리로 나눠 그리는 작은 관절 애니메이션. */
'use strict';
const Panda = (() => {
  const images = {};
  for (const name of ['wave', 'stand', 'back']) {
    const img = new Image();
    img.src = 'img/panda-' + name + '.png';
    images[name] = img;
  }
  const active = new Map();
  const pi = Math.PI;
  const clamp = x => Math.max(0, Math.min(1, x));
  function ease(x) { const t = clamp(x); return t * t * (3 - 2 * t); }

  // 원본의 검은 털을 둥근 팔과 다리 안에 입히고 가장자리에 음영을 준다.
  function limb(ctx, x, y, endX, endY, radius) {
    const length = Math.hypot(endX - x, endY - y);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(endY - y, endX - x));
    ctx.beginPath();
    ctx.roundRect(-radius, -radius, length + 2 * radius, radius * 2, radius);
    ctx.clip();
    ctx.drawImage(images.back, 78, 155, 98, 47, -radius, -radius, length + 2 * radius, radius * 2);
    const shade = ctx.createLinearGradient(0, -radius, 0, radius);
    shade.addColorStop(0, '#000a');
    shade.addColorStop(.45, '#ffffff09');
    shade.addColorStop(1, '#0007');
    ctx.fillStyle = shade;
    ctx.fill();
    ctx.restore();
  }

  function torso(ctx) {
    ctx.save();
    ctx.translate(-126, -214);
    ctx.clip(new Path2D('M76 151Q126 141 177 151C200 224 248 313 192 336Q126 366 60 336C4 310 52 214 76 151'));
    ctx.drawImage(images.back, 0, 0);
    ctx.restore();
  }

  function face(ctx, flip, tilt) {
    ctx.save();
    ctx.translate(0, -91);
    ctx.rotate(tilt);
    if (flip) {
      ctx.translate(-111, -95);
      ctx.clip(new Path2D('M0 0H212V133L164 157Q113 175 56 157L0 136Z'));
      ctx.drawImage(images.stand, 0, 0);
    } else {
      ctx.translate(-114, -94);
      ctx.clip(new Path2D('M0 0H212V105C194 218 22 218 17 101L0 92Z'));
      ctx.drawImage(images.wave, 0, 0);
    }
    ctx.restore();
  }

  function glint(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.fillStyle = '#ffbd30';
    ctx.fill(new Path2D('M0 -1Q.1 -.1 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.1 0 -1'));
    ctx.restore();
  }

  function draw(ctx, flip, t) {
    ctx.clearRect(0, 0, 640, 500);
    // 물구나무는 양팔을 먼저 펴고, 한쪽 발씩 차 올려 손바닥으로 무게를 받는다.
    const phase = Math.min(t, 1 - t);
    const reach = ease(phase / .175);
    const inverted = ease((phase - .09) / .245);
    const flight = clamp((t - .19) / .61);
    const tuck = flip ? Math.sin(pi * flight) ** 2 : 0;
    const jump = flip ? 79 * 4 * flight * (1 - flight) : 0;
    const squat = flip ? Math.sin(pi * clamp(t / .19)) ** 2 + Math.sin(pi * clamp((t - .80) / .2)) ** 2 : 0;
    const angle = flip ? .24 * squat - 2 * pi * ease(flight)
      : -pi * inverted + .035 * inverted * Math.sin(t * 33);
    const arms = [], legs = [];
    for (const side of [-1, 1]) {
      const armX = side * 63;
      const armY = -33;
      const up = flip ? ease((t - .10) / .15) - ease((t - .26) / .18)
        + ease((t - .55) / .18) - ease((t - .76) / .23) : reach;
      const swing = pi * (.11 + up * .88);
      const wristX = armX + side * ((flip ? 17 : 39) * up + (flip ? 73 : 100) * Math.sin(swing)) + (flip ? 42 * tuck - 45 * squat : 0);
      const wristY = armY + (flip ? 91 : 144) * Math.cos(swing) + (flip ? 0 : -35 * (1 - reach));
      arms.push([armX, armY, wristX, wristY, 26]);
      const spread = flip ? 0 : .58 * Math.sin(pi * inverted) + inverted * (.32 + .23 * Math.sin(37 * t + 2 * side));
      const knee = spread + tuck * 1.62 + squat * .78;
      const footX = side * (48 - 27 * tuck) + (flip ? 68 : side * 88) * Math.sin(knee);
      const footY = 91 + 82 * Math.cos(knee);
      legs.push([side * 45, 89, footX, footY, 32]);
    }
    // 회전 중에는 지면과 가장 가까운 발/손에 맞춰 몸통 높이를 정한다.
    const support = ([,, x, y, r]) => x * Math.sin(angle) + y * Math.cos(angle) + r;
    const height = flip ? 205 - 36 * squat - 12 * tuck + jump
      : Math.max(...arms.map(support), ...legs.map(support), 100 - 92 * Math.cos(angle));
    const center = 320 + (flip ? 23 * (ease(t / .18) - 2 * flight + ease((t - .81) / .19))
      : 55 * Math.sin(pi * inverted));
    ctx.save();
    ctx.translate(center, 487);
    ctx.fillStyle = 'rgba(36,61,43,' + (.18 - jump / 1000) + ')';
    ctx.beginPath();
    ctx.ellipse(0, 0, 119 - jump / 3, 11, 0, 0, 2 * pi);
    ctx.fill();
    ctx.translate(0, -height);
    ctx.rotate(angle);
    for (const arm of arms) limb(ctx, ...arm);
    const drawLeg = leg => {
      const [, , x, y] = leg;
      limb(ctx, ...leg);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-Math.atan2(x - leg[0], y - leg[1]));
      ctx.beginPath();
      ctx.roundRect(-39, -21, 78, 54, 24);
      ctx.clip();
      ctx.drawImage(images.back, 36, 353, 80, 54, -40, -21, 80, 54);
      ctx.restore();
    };
    drawLeg(legs[0]);
    if (!flip) drawLeg(legs[1]);
    torso(ctx);
    if (flip) {
      const [x, y, footX, footY, r] = legs[1];
      drawLeg([x, y + 33 * (1 - tuck), footX, footY, r]);
    }
    face(ctx, flip, flip ? .43 * tuck : -.11 * Math.sin(18 * t));
    ctx.restore();
    const sparkle = Math.sin(pi * clamp((t - (flip ? .72 : .31)) / .26));
    for (const side of [-1, 1]) {
      glint(ctx, 320 + side * 174, 188 - side * 61, 26 * sparkle);
      glint(ctx, 320 + side * 202, 232 - side * 61, 13 * sparkle);
    }
  }

  function stop(actor) {
    const state = active.get(actor);
    if (!state) return;
    cancelAnimationFrame(state.frame);
    state.canvas.remove();
    actor.classList.remove('acting');
    active.delete(actor);
  }

  async function play(actor, action) {
    stop(actor);
    const canvas = document.createElement('canvas');
    const state = { canvas };
    active.set(actor, state);
    try { await Promise.all(Object.values(images).map(img => img.decode())); }
    catch { if (active.get(actor) === state) stop(actor); return; }
    if (active.get(actor) !== state) return;
    canvas.width = 640;
    canvas.height = 500;
    const flip = action === 'flip';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', flip ? '백덤블링하는 판다' : '물구나무서는 판다');
    actor.append(canvas);
    actor.classList.add('acting');
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(now) {
      const t = clamp((now - start) / (flip ? 1480 : 2340));
      if (t >= 1) return stop(actor);
      draw(ctx, flip, reduced ? (flip ? .23 : .5) : t);
      state.frame = requestAnimationFrame(frame);
    }
    frame(start);
  }

  return { play, stopAll() { active.forEach((_, actor) => stop(actor)); } };
})();
