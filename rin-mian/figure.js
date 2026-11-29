import { createPuppet } from './puppet.js';

// 贴图面向画面左侧。镜像到 kit 的标准右朝向，由 kit 处理桌面上的转身。
const heights = {
  idle: 246, blink: 246, talk: 246, 'step-a': 246, 'step-b': 246,
  greet: 242, sit: 197, sleep: 150, chew: 195,
};
const steps = ['step-a', 'idle', 'step-b', 'idle'];

const movementModes = new Set(['walk', 'run', 'crouch', 'air', 'land', 'drag', 'dance']);
const movementGestures = new Set(['welcome', 'spin', 'flap']);

function poseFor(frame, liveFace) {
  const gesture = frame.gesture?.kind;
  if (frame.mode === 'air' || frame.mode === 'drag') return 'greet';
  if (gesture === 'welcome') return 'greet';
  if (gesture === 'chew-mian') return 'chew';
  if (gesture === 'belly-rub' || (frame.mode === 'sleep' && (!liveFace || frame.sit > .77))) return 'sleep';
  if (frame.mode === 'walk' || frame.mode === 'run') {
    const rate = frame.mode === 'run' ? 11 : 7;
    return steps[Math.floor(frame.modeT * rate) % steps.length];
  }
  if ((!liveFace && frame.mode === 'sit') || frame.sit > (liveFace ? .42 : .6)) return 'sit';
  if (frame.face === 'shy' || frame.face === 'sad') return 'sit';
  if (frame.face === 'excited' || gesture === 'spin') return 'greet';
  if (liveFace) return 'idle';
  if (frame.talk > 0.38) return 'talk';
  if (frame.face === 'happy' || frame.face === 'love' || frame.blink > 0.45) return 'blink';
  return 'idle';
}

export async function createRin(_base, { kit, host, asset, loadImage }) {
  const textures = new Map(await Promise.all(Object.keys(heights).map(async name => {
    const image = await loadImage(asset(`poses/${name}.png`));
    return [name, image];
  })));
  const sprite = host.root.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'image');
  let puppet;
  try {
    puppet = createPuppet(kit, textures);
  } catch (err) {
    if (err.message !== 'webgl unavailable') throw err;
  }
  let lastPose;
  let lastTransform;
  let top = 10;
  let width = 150;
  let pointerPosition;
  let body;

  const figure = {
    colors: { z: '#cb8551' },
    gestures: puppet ? ['nod', 'shake'] : [],
    dispose() { puppet?.dispose(); },
    get extent() { return [128 - width / 2, top, 128 + width / 2, 256]; },
    get anchors() {
      return { bubble: [128, top - 3], gaze: [144, top + 57], z: [166, top + 23] };
    },
    get hits() {
      if (lastPose === 'sleep') return [[174, 183, 57], [101, 197, 56], [62, 224, 29]];
      const height = 256 - top;
      return [[128, top + height * .28, width * .4], [128, top + height * .62, width * .32], [137, 234, 24]];
    },
    draw(group, _face, frame) {
      const liveFace = Boolean(puppet) && !movementModes.has(frame.mode)
        && !movementGestures.has(frame.gesture?.kind);
      const pose = poseFor(frame, liveFace);
      const changed = pose !== lastPose;
      const height = heights[pose];
      if (changed) {
        const image = textures.get(pose);
        width = height * image.naturalWidth / image.naturalHeight;
        top = 256 - height;
        lastPose = pose;
      }
      if (liveFace) {
        if (sprite.parentNode) sprite.remove();
        puppet.draw(group, pose, frame);
        return;
      }
      // 整身动作直接显示 1.0 的透明帧，保留每帧原本的鞋、裤口、朝向和重心。
      puppet?.hide();
      if (changed || !sprite.parentNode) {
        if (!sprite.parentNode) group.appendChild(sprite);
        sprite.setAttribute('href', textures.get(pose).src);
        sprite.setAttribute('x', String(128 - width / 2));
        sprite.setAttribute('y', String(top));
        sprite.setAttribute('width', String(width));
        sprite.setAttribute('height', String(height));
      }
      let lift = 0;
      let tilt = 0;
      const gesture = frame.gesture;
      if (gesture?.kind === 'welcome') {
        lift = 16 * Math.abs(Math.sin(2 * Math.PI * gesture.k));
        tilt = 3 * Math.sin(4 * Math.PI * gesture.k);
      } else if (gesture?.kind === 'chew-mian' || gesture?.kind === 'belly-rub') {
        tilt = 2.3 * Math.sin(gesture.k * 6 * Math.PI);
      } else if (frame.mode === 'walk' || frame.mode === 'run') {
        lift = (frame.mode === 'run' ? 4 : 2) * Math.abs(Math.sin(frame.modeT * (frame.mode === 'run' ? 11 : 7) * Math.PI / 2));
      }
      const transform = `translate(256 ${(-lift).toFixed(1)}) scale(-1 1) rotate(${tilt.toFixed(1)} 128 256)`;
      if (transform !== lastTransform) {
        sprite.setAttribute('transform', transform);
        lastTransform = transform;
      }
    },
  };

  // 使用宿主已识别的抚摸事件，并按当时的身体位置区分腹部和头部。
  const touchHost = {
    ...host,
    emit(kind, detail) {
      host.emit(kind, detail);
      if (kind !== 'touch' || detail.kind !== 'pet' || detail.asleep || !pointerPosition) return;
      const box = body.layout().box;
      const y = (pointerPosition.y - box.y) / box.h;
      if (y >= .52 && y <= .77) body.do('belly-rub');
    },
  };
  body = kit.createBody(touchHost, {
    figure,
    words: {
      welcome: { motion: { seconds: 1.2, face: 'excited' } },
      'chew-mian': { motion: { seconds: 2.0 } },
      'belly-rub': { motion: { seconds: 2.4, sound: 'purr' } },
    },
  });
  const pointer = body.pointer;
  body.pointer = (type, point) => {
    pointerPosition = point;
    return pointer(type, point);
  };
  return body;
}
