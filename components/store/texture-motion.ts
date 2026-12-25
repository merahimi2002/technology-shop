import gsap from 'gsap';

// A narrow crest with a softer trailing edge, repeated outside the visible field.
function crest(distance: number) {
  const d = distance - Math.round(distance);
  return Math.exp(-((d * (d < 0 ? 9 : 17)) ** 2));
}

export function animateTexture(node: HTMLElement) {
  const canvas = node.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  const cubes = node.classList.contains('home-cubes');
  const rtl = node.matches(':dir(rtl)');
  const face = new Path2D('M0 0L36 -20.785V20.785L0 41.57Z');
  const state = { phase: 0, scroll: 0, x: 0, y: 0, strength: 0 };
  let width = 0;
  let height = 0;
  let visible = false;

  function proximity(x: number, y: number) {
    return (
      state.strength *
      Math.exp(-((x - state.x) ** 2 + (y - state.y) ** 2) / 12500)
    );
  }

  function draw() {
    if (!ctx || !visible || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = getComputedStyle(node).color;
    const time = state.phase + state.scroll;
    if (cubes) {
      // Match the static SVG tile origin. Light crosses the two faces in sequence.
      for (
        let row = -Math.ceil(height / 124.71) - 1;
        row <= Math.ceil(height / 124.71) + 1;
        row++
      ) {
        const y = height / 2 + row * 62.355;
        for (
          let x = width / 2 + (row % 2) * 36 - Math.ceil(width / 144) * 72;
          x < width + 36;
          x += 72
        ) {
          const phase =
            ((rtl ? width - x : x) / Math.max(width, 720)) * 0.64 +
            y / 1800 -
            time;
          const glow = proximity(x, y);
          ctx.save();
          ctx.translate(x, y);
          ctx.globalAlpha = 0.15 * crest(phase) + 0.17 * glow;
          ctx.fill(face);
          ctx.scale(-1, 1);
          ctx.globalAlpha = 0.1 * crest(phase + 0.045) + 0.09 * glow;
          ctx.fill(face);
          ctx.restore();
        }
      }
      return;
    }
    const scale = Math.min((width * 0.45) / 420, 1);
    for (const top of [true, false]) {
      const left = top === rtl;
      for (let j = 0; j < 21; j++) {
        for (let i = 0; i < 35; i++) {
          const radius = Math.hypot(i / 35, j / 21);
          if (radius > 0.9) break;
          const dx = (6 + i * 12 + (j % 2) * 6) * scale;
          const dy = (6 + j * 12) * scale;
          const x = left ? dx : width - dx;
          const y = top ? dy : height - dy;
          const wave = crest(radius * 0.72 - time + (top ? 0 : 0.27));
          const pulse = wave + proximity(x, y);
          const size = 4.8 * scale * (1 - radius) ** 1.3;
          ctx.globalAlpha = 0.24 + 0.22 * pulse;
          ctx.beginPath();
          ctx.arc(
            x,
            y,
            Math.min(5.5 * scale, size * (0.85 + 0.9 * pulse)),
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    }
  }

  const resize = new ResizeObserver(() => {
    width = node.clientWidth;
    height = node.clientHeight;
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  });
  resize.observe(node);
  const loop = gsap
    .timeline({ paused: true, repeat: -1, onUpdate: draw })
    .to(state, { phase: 1, duration: cubes ? 6 : 4.8, ease: 'none' });
  gsap.to(state, {
    scroll: 0.42,
    ease: 'none',
    scrollTrigger: {
      trigger: node,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.18,
      onToggle: ({ isActive }) => {
        visible = isActive;
        loop.paused(!visible);
      },
    },
  });
  const follow = (key: 'x' | 'y' | 'strength') =>
    gsap.quickTo(state, key, { duration: 0.45, ease: 'power3.out' });
  const moveX = follow('x'),
    moveY = follow('y'),
    strength = follow('strength');
  const section = node.parentElement!;
  function move(event: PointerEvent) {
    if (!visible || event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    moveX(event.clientX - rect.left);
    moveY(event.clientY - rect.top);
    strength(1);
  }
  const leave = () => strength(0);
  section.addEventListener('pointermove', move);
  section.addEventListener('pointerleave', leave);
  node.setAttribute('data-animated', '');
  return () => {
    resize.disconnect();
    section.removeEventListener('pointermove', move);
    section.removeEventListener('pointerleave', leave);
    node.removeAttribute('data-animated');
    ctx.clearRect(0, 0, width, height);
  };
}
