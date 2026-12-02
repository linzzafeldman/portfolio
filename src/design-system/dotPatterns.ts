// Monochrome studies of the Hero backgrounds in Panda's component catalogue.
export const patternGroups = {
  'Radar studies': {
    'Ring trail': 'Move across the concentric rings to light the orbit nearest the pointer.',
    'Ripple': 'Waves spread from the grid point nearest the pointer.',
    'Field': 'Dotted field lines bow between the pointer and the centre of the stage.',
    'Lens': 'Within 260 px of the pointer, dots move outwards, grow and brighten.',
    'Radar': 'A beam makes one revolution in 18 seconds, lighting the points in its wake.',
    'Radar icons': 'Selected points turn into small symbols as the beam passes.',
    'Pulse': 'Successive pulses expand from the pointer. Each wave briefly enlarges the dots it crosses before fading away.',
  },
  'Hero grid studies': {
    'Swell': 'A 36 px grid stays fixed while dots grow inside two pointer windows of 200 and 100 px.',
    'Web': 'Neighbouring points connect into a triangular mesh near the pointer.',
    'Wave': 'A travelling sine wave displaces the rows around the pointer.',
    'Streams': 'Independent sine lines synchronise as they approach the pointer.',
    'Thread': 'A single line joins the nearest row of the moving wave.',
    'Bright streams': 'Nine lines converge into a brighter wave under the pointer.',
    'Pinch': 'Rows narrow vertically as they approach the pointer.',
    'Grid lens': 'Rows pull inward on both axes to form a rounded knot.',
    'Cloud': 'A loose knot of curved rows scatters into a cloud near the pointer.',
    'Binary': 'Nearby dots resolve into alternating zeros and ones.',
    'Icons': 'Nearby grid points turn into a changing set of small symbols.',
  },
} as const;

export type Pattern = keyof typeof patternGroups['Radar studies'] | keyof typeof patternGroups['Hero grid studies'];
type Point = { x: number; y: number };
const turn = Math.PI * 2;
const step = 36;
const glyphs = ['+', '◇', '△', '○', '×'];

export function drawPattern(ctx: CanvasRenderingContext2D, width: number, height: number, mode: Pattern, time: number, pointer: Point) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = ctx.strokeStyle = '#dedede';
  ctx.font = '14px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = width / 2, cy = height / 2;
  const reach = Math.min(200, width * .46);
  function dot(x: number, y: number, radius: number, alpha: number) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, turn);
    ctx.fill();
  }

  if (mode === 'Ring trail') {
    const active = Math.hypot(pointer.x - cx, pointer.y - cy);
    for (let r = 20; r < Math.hypot(cx, cy); r += 21) {
      const near = Math.exp(-Math.abs(r - active) / 18);
      const count = Math.ceil(turn * r / 13);
      for (let i = 0; i < count; i++) {
        const angle = turn * i / count + .1 * Math.sin(time * .4);
        dot(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 1 + near, .22 + .72 * near);
      }
    }
    return;
  }

  if (mode === 'Field') {
    const dx = cx - pointer.x, dy = cy - pointer.y;
    const length = Math.max(1, Math.hypot(dx, dy));
    for (let curve = -7; curve <= 7; curve++) {
      for (let i = 0; i < 46; i++) {
        const u = (i / 46 + time * .07) % 1;
        const bow = Math.sin(u * Math.PI) * curve * 20;
        dot(pointer.x + dx * u - dy / length * bow, pointer.y + dy * u + dx / length * bow, 1.15, .54);
      }
    }
    return;
  }

  if (mode === 'Streams' || mode === 'Bright streams') {
    const count = mode === 'Bright streams' ? 9 : 6;
    for (let row = 0; row < count; row++) {
      ctx.beginPath();
      for (let x = 0; x <= width + 3; x += 3) {
        const near = Math.exp(-((x - pointer.x) ** 2) / (reach * reach * .46));
        const still = height * (row + 1) / (count + 1) + 14 * Math.sin(x / 42 + row);
        const wave = pointer.y + 18 * Math.sin((x - pointer.x) / 38 - time * 2);
        const y = still + (wave - still) * near;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = mode === 'Bright streams' ? .65 : .38;
      ctx.stroke();
    }
    return;
  }

  const sweep = time * turn / 18;
  if (mode === 'Radar' || mode === 'Radar icons') {
    ctx.globalAlpha = .38;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const length = Math.hypot(cx, cy);
    ctx.lineTo(cx + Math.cos(sweep) * length, cy + Math.sin(sweep) * length);
    ctx.stroke();
  }

  const pitch = mode === 'Swell' ? step : 22;
  const rippleX = Math.round((pointer.x - pitch / 2) / pitch) * pitch + pitch / 2;
  const rippleY = Math.round((pointer.y - pitch / 2) / pitch) * pitch + pitch / 2;
  const nearestRow = Math.round((pointer.y - pitch / 2) / pitch);
  for (let row = 0; row * pitch < height; row++) {
    let last: Point | undefined;
    for (let col = 0; col * pitch < width; col++) {
      let x = (col + .5) * pitch, y = (row + .5) * pitch;
      const dx = x - pointer.x, dy = y - pointer.y;
      const distance = Math.hypot(dx, dy);
      let strength = Math.max(0, 1 - distance / reach);
      let radius = 1;
      switch (mode) {
        case 'Radar':
        case 'Radar icons': {
          const angle = Math.atan2(y - cy, x - cx);
          strength = Math.exp(-((sweep - angle + turn) % turn) * 2.6);
          break;
        }
        case 'Pulse': {
          strength = 0;
          for (let age = time % .9; age < 2.6; age += .9) {
            const offset = (distance - age * 360) / 14;
            strength = Math.max(strength, Math.exp(-offset * offset) * (1 - age / 2.6) ** 1.5);
          }
          break;
        }
        case 'Ripple': {
          const d = Math.hypot(x - rippleX, y - rippleY);
          strength = Math.pow((1 + Math.cos(d / 14 - time * 3)) / 2, 5) * Math.exp(-d / 260);
          break;
        }
        case 'Wave':
        case 'Thread':
          y += 25 * strength * Math.sin(dx / 40 - time * 2);
          break;
        case 'Pinch':
        case 'Grid lens':
          y -= dy * strength * .8;
          if (mode !== 'Pinch') x -= dx * strength * .4;
          break;
        case 'Swell':
          radius = .75 + strength + Math.max(0, 1 - distance / 100);
          break;
      }
      if (mode === 'Web' && strength > .12) {
        ctx.globalAlpha = strength * .4;
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + pitch, y);
        ctx.lineTo(x, y + pitch); ctx.closePath(); ctx.stroke();
      }
      if (mode === 'Thread' && row === nearestRow && last && strength > 0) {
        ctx.globalAlpha = strength;
        ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(x, y); ctx.stroke();
      }
      last = { x, y };
      const seed = row * 19 + col * 7;
      if ((mode === 'Binary' || mode === 'Icons' || (mode === 'Radar icons' && seed % 3 === 0)) && strength > .32) {
        ctx.globalAlpha = .35 + .65 * strength;
        const phase = seed + Math.floor(time * 1.5);
        ctx.fillText(mode === 'Binary' ? String(phase % 2) : glyphs[phase % glyphs.length], x, y);
      } else {
        dot(x, y, mode === 'Swell' ? radius : radius + strength * 1.65, .25 + .7 * strength);
      }
    }
  }
}
