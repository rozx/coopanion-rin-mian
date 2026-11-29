// 变形范围以每张原画的宽、高为单位。静态贴图只上传一次。
const SVG = 'http://www.w3.org/2000/svg';
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(v, b));
function smooth(a, b, x) {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}
function spot(x, y, cx, cy, rx, ry) {
  const d = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2;
  return d <= 0 ? 0 : d * d * (3 - 2 * d);
}

const poseHeights = { idle: 246, greet: 242, sit: 197, sleep: 150, chew: 195 };
// 眼睛中点、双眼间距、头部下缘、咩咩的中心。
const anatomy = {
  idle:  [.46, .33, .21, .48, .32, .50],
  greet: [.48, .30, .16, .45, .39, .48],
  sit:   [.47, .36, .20, .53, .36, .53],
  sleep: [.35, .49, .16, .72, .27, .75],
  chew:  [.46, .42, .22, .54, .45, .59],
};

function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

// 用同一母版的闭眼和张嘴局部贴图。羽化边缘后五官可以分别运动。
function detail(image, x, y, rx, ry) {
  const w = 2 * rx, h = 2 * ry;
  const tile = surface(w, h);
  const ctx = tile.getContext('2d');
  ctx.drawImage(image, x - rx, y - ry, w, h, 0, 0, w, h);
  ctx.save();
  ctx.scale(rx, ry);
  const fade = ctx.createRadialGradient(1, 1, .74, 1, 1, 1);
  fade.addColorStop(0, '#fff'); fade.addColorStop(1, 'transparent');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade; ctx.fillRect(0, 0, 2, 2);
  ctx.restore();
  return tile;
}

function spring(rate, damping) {
  let value = 0, speed = 0;
  return (target, dt) => {
    // 小步积分让低帧率桌面与预览器得到近似的回弹。
    for (let left = dt; left > 0; left -= 1 / 90) {
      const h = Math.min(left, 1 / 90);
      speed += ((target - value) * rate - speed * damping) * h;
      value += speed * h;
    }
    return value;
  };
}

function makeModel(images) {
  const deformers = {}, parts = [], textures = new Map(), byPose = {};
  function add(id, pose, texture, z, grid, parent = pose, crop) {
    const img = images.get(pose), scale = poseHeights[pose] / img.height;
    const [x, y, w, h] = crop || [0, 0, img.width, img.height];
    const box = [128 + (x - img.width / 2) * scale, 256 + (y - img.height) * scale, w * scale, h * scale];
    parts.push({ id, tex: id, z, parent, box, grid });
    textures.set(id, texture);
    byPose[pose].push(id);
  }
  for (const [pose, height] of Object.entries(poseHeights)) {
    const img = images.get(pose), width = img.width * height / img.height;
    const rect = [128 - width / 2, 256 - height, 128 + width / 2, 256];
    byPose[pose] = [];
    deformers[pose] = { kind: 'warp', rect };
    const grid = pose === 'idle' ? [48,68] : pose === 'sit' ? [42,56] : [30,36];
    add(pose, pose, img, 2, grid);
    if (pose !== 'idle' && pose !== 'sit') continue;
    const seated = pose === 'sit';
    for (const [key, src, x, y, rx, ry, targetX, targetY] of [
      ['lidL','blink',90,144,25,17,100,153], ['lidR','blink',144,134,26,19,155,140],
      ['mouth','talk',120,166,17,12,132,177],
    ]) {
      const id = pose + '-' + key;
      const tile = detail(images.get(src), x, y, rx, ry);
      const dx = seated ? targetX : x, dy = seated ? targetY : y;
      add(id, pose, tile, 3, [12,10], pose, [dx-rx, dy-ry, 2*rx, 2*ry]);
    }
  }
  return { parts, deformers, textures, byPose, view: [-14, -23, 270, 261] };
}

export function createPuppet(kit, images) {
  const model = makeModel(images);
  const [x, y, right, bottom] = model.view;
  const canvas = surface((right-x)*2, (bottom-y)*2);
  const rig = kit.createRig(canvas, model);
  for (const [id, tex] of model.textures) rig.upload(id, tex);
  const holder = document.createElementNS(SVG, 'foreignObject');
  for (const [key, value] of Object.entries({x,y,width:right-x,height:bottom-y})) holder.setAttribute(key, value);
  canvas.style.cssText = 'width:100%;height:100%;display:block;image-rendering:pixelated';
  holder.appendChild(canvas);
  // 所有原画均朝画面左，动作数据已按宿主的右朝向给出。
  holder.setAttribute('transform', 'translate(256 0) scale(-1 1)');

  const headSpring = spring(72, 12), hairSpring = spring(48, 7), curlSpring = spring(98, 9);
  const hugSpring = spring(85, 10);
  const state = { alpha: {} };
  const carrier = document.createElementNS(SVG,'g');
  carrier.appendChild(holder);
  let lastTime, lastHead = 0, lastFacing = 1, lastPose, previousTransform;
  let frameCount = 0;
  let poseAge = 1, happyClose = 0, mouth = 0;
  let visible = {};

  function draw(group, pose, f) {
    if (!carrier.parentNode) group.appendChild(carrier);
    // 宿主只给出逻辑尺寸。按桌面像素密度设置 backing store，兼顾 Retina 和小尺寸预览。
    if (frameCount++ % 24 === 0) {
      const matrix = group.getScreenCTM();
      if (matrix) {
        const scale = clamp(Math.hypot(matrix.c,matrix.d) * window.devicePixelRatio * 1.75, 2, 3);
        const pixels = Math.round((right-x)*scale);
        if (Math.abs(pixels-canvas.width) > canvas.width*.15) {
          canvas.width = pixels; canvas.height = Math.round((bottom-y)*scale);
        }
      }
    }
    const t = f.t, dt = clamp(t - (lastTime ?? t - 1/60), 0, .075);
    lastTime = t;
    if (pose !== lastPose) {
      poseAge = lastPose ? 0 : 1; lastPose = pose;
      const selected = model.byPose[pose];
      visible = Object.fromEntries(model.parts.map(p => [p.id, !selected.includes(p.id)]));
      holder.dataset.pose = pose;
    }
    poseAge += dt;
    const g = f.gesture, k = g?.k ?? 0;
    const resting = pose === 'sleep';
    const breathing = Math.sin(t * (resting ? 1.72 : 2.23));
    const lookX = resting ? 0 : -f.look[0], lookY = resting ? 0 : f.look[1];
    const nod = g?.kind === 'nod' ? Math.sin(TAU * k) ** 2 : 0;
    const shake = g?.kind === 'shake' ? Math.sin(k * TAU * 2) * Math.sin(Math.PI*k) : 0;
    const nibble = pose === 'chew' ? .5 - .5*Math.cos(k*TAU*3) : 0;
    // 空闲时偶尔把玩偶往脸颊送一下，抱紧、停留、再放松。
    const beat = t % 8.7;
    const nuzzle = f.mode === 'idle' && !g && f.talk < .1
      ? smooth(3.8,4.5,beat)*(1-smooth(5.0,5.9,beat)) : 0;
    const tilt = headSpring(lookX*.95 + lookY*.4 - f.tilt*.48 + 6*nuzzle + shake*8
      + (resting ? .6 : 1.8)*Math.sin(t*1.13), dt);
    const movement = dt ? (tilt-lastHead)*.065/dt + (f.facing-lastFacing)*1.2/dt : 0;
    const hair = hairSpring(clamp(-movement - f.swing*.44 + 2.4*Math.sin(t*1.55),-30,30),dt);
    const curl = curlSpring(hair*.7 + 1.7*Math.sin(t*2.9),dt);
    const hug = hugSpring(4.2*nuzzle + 2.5*nibble + .8*breathing
      + (f.face==='love' ? 2.6 : 0), dt);
    lastHead = tilt; lastFacing = f.facing;

    const ease = 1 - Math.exp(-dt*18);
    const smiling = f.face==='happy' || f.face==='love';
    happyClose += ((smiling ? .97 : f.face==='sleepy' ? .55 : 0)-happyClose)*ease;
    mouth += (Math.max(f.talk, f.face==='surprised' ? .85 : 0)-mouth)*(1-Math.exp(-dt*28));
    const closures = [Math.max(f.blink,f.eyeClose,happyClose,f.face==='wink' ? .99 : 0),
                      Math.max(f.blink,f.eyeClose,happyClose)];
    if (pose === 'idle' || pose === 'sit') {
      state.alpha[pose+'-lidL'] = smooth(.30,.86,closures[0]);
      state.alpha[pose+'-lidR'] = smooth(.30,.86,closures[1]);
      state.alpha[pose+'-mouth'] = smooth(.03,.42,mouth);
    }
    const upright = pose === 'idle';
    // 切换姿势后短暂消化落地冲量。头、怀里的羊和发梢各自回稳。
    const settle = Math.sin(Math.min(1,poseAge/.24)*Math.PI)*Math.exp(-8*poseAge);
    const bodyLow = upright ? 0 : settle*3;
    const [ex,ey,gap,neck,mx,my] = anatomy[pose];
    const width = images.get(pose).width * poseHeights[pose] / images.get(pose).height;
    const height = poseHeights[pose];
    const headAngle = tilt * Math.PI / 180;
    const ca = Math.cos(headAngle)-1, sa = Math.sin(headAngle);
    // 视线先动，头再跟上。发梢在肩膀之外，羊与袖口共享同一个抱紧动作。
    state[pose] = {fn(u,v) {
      const head = resting ? spot(u,v,.33,.39,.47,.44) : 1-smooth(neck-.08,neck+.11,v);
      const tail = smooth(.52,.84,u)*smooth(.07,.51,v)*(1-smooth(.53,.76,v))
        + .56*(1-smooth(.08,.26,u))*smooth(.15,.45,v)*(1-smooth(.45,.69,v));
      const wool = spot(u,v,mx,my,.33,.22);
      const chest = spot(u,v,resting ? .63 : .52,resting ? .56 : .59,.52,.35);
      const px = (u-ex)*width, py = (v-neck)*height;
      let dx = head*(px*ca - py*sa + lookX*.44) + hair*tail + wool*(hug*.34);
      let dy = head*(px*sa + py*ca + lookY*.54 + nod*6.3 + 2.2*nuzzle)
        - chest*breathing*(resting ? 2.4 : 1.3) - wool*hug
        + bodyLow;
      dx += curl*(1-smooth(.015,.14,v))*spot(u,v,.39,.06,.39,.23);
      if (pose==='chew') dy += head*3.4*nibble;
      if (pose==='idle' || pose==='sit') {
        for (let i=0;i<2;i++) {
          const cx = ex + (i-.5)*gap, cy = ey + (i ? -.014 : .014);
          const eye = spot(u,v,cx,cy,.074,.047);
          dx += eye*lookX*.52;
          dy += eye*lookY*.43;
          const lid = spot(u,v,cx,cy,.108,.062);
          dy += lid * closures[i] * (.012 + cy-v)*height*.82;
        }
      }
      if (pose==='idle') {
        const lip = spot(u,v,.478,.397,.07,.038);
        dy += lip*(.397-v)*height*(1-mouth)*.64;
      }
      return [dx,dy];
    }};
    let scaleY = 1, roll = 0;
    if (upright) scaleY -= .27 * f.sit;
    if (pose === 'sit' && f.sit > .03) scaleY += .15 * (1-f.sit);
    if (g?.kind === 'belly-rub') roll = 3.2*Math.sin(k*TAU*2);
    const transform = `translate(128 256) rotate(${roll.toFixed(2)}) scale(1 ${scaleY.toFixed(3)}) translate(-128 -256)`;
    if (transform !== previousTransform) {
      carrier.setAttribute('transform',transform);
      previousTransform = transform;
    }
    rig.render(state,{hidden:visible});
  }
  return {
    draw,
    hide() { if (carrier.parentNode) carrier.remove(); },
    dispose() { rig.dispose(); },
  };
}
