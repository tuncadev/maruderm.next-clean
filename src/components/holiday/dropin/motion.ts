class Spring {
  velocity = 0;
  constructor(
    public x: number,
    readonly stiffness: number,
    public damping: number,
  ) {}

  step(target: number, dt: number) {
    this.velocity += (this.stiffness * (target - this.x) - this.damping * this.velocity) * dt;
    this.x += this.velocity * dt;
    if (Math.abs(target - this.x) + Math.abs(this.velocity) < 0.001) this.snap(target);
    return this.x;
  }

  snap(target: number) {
    this.x = target;
    this.velocity = 0;
  }
}

export function hangFir(tree: HTMLElement, tag: HTMLElement, rope: SVGPathElement, twine: SVGPathElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const length = new Spring(-420, 70, 5.5);
  const angle = new Spring(window.innerWidth < 768 ? -0.6 : 0.55, 14, 1.1);
  const sag = new Spring(0, 60, 4);
  const swing = new Spring(-0.6, 30, 1.8);
  let leaving = false;
  let grab: PointerEvent | null = null;
  let raf = 0;
  let last = 0;

  function measure() {
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const phone = width < 768;
    const short = height < 520 && width >= 490;
    const tagW = tag.offsetWidth;
    const tagH = tag.offsetHeight;
    const usable = height - (phone ? 88 : 16);
    const scale = Math.max(0.56, Math.min(1, width / 1280, height / 820));
    const rest = short ? 24 : phone ? 40 : 180 * scale;
    // Landscape phones need the tag beside the tree so it clears the bottom navigation.
    const fit = short ? (usable - rest) / 290 : (usable - rest - tagH) / 320;
    const size = Math.max(0.2, Math.min(phone ? 0.85 : 1, fit));
    const anchor = short ? width - 115 * size - 16 : phone ? width / 2 : width - 250 * scale;
    tree.style.width = `${210 * size}px`;
    return { width, short, tagW, tagH, usable, rest, size, anchor };
  }
  let layout = measure();

  function frame(now: number) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    const { width, short, tagW, tagH, usable, rest, size, anchor } = layout;
    const target = leaving ? -720 : rest;
    if (reduced.matches) {
      length.snap(target);
      for (const spring of [angle, sag, swing]) spring.snap(0);
    }
    const y = grab ? length.x : length.step(target, dt);
    const a = grab ? angle.x : angle.step(0, dt);
    const x = anchor - Math.sin(a) * (y + 80);
    const curve = sag.step(-angle.velocity * 40, dt);
    rope.setAttribute("d", `M${anchor} -20 Q${(anchor + x) / 2 + curve} ${y / 2} ${x} ${y}`);
    tree.style.transform = `translate(${x - 105 * size}px, ${y - 4}px) rotate(${a}rad)`;

    // The twine starts at the pot, with an independent swing driven by the tree.
    const h = (short ? 190 : 286) * size;
    const bx = x - Math.sin(a) * h - (short ? 85 * size : 0);
    const by = y + Math.cos(a) * h;
    const tilt = swing.step(a * 0.4 - length.velocity * 0.0004, dt);
    const half = tagW / 2;
    const tx = short ? bx - half - 14 : bx - Math.sin(tilt) * 34 * size;
    const cx = Math.max(half + 10, Math.min(tx, width - half - 10));
    const ty = short ? Math.min(by - 60, usable - tagH) : by + Math.cos(tilt) * 34 * size;
    twine.setAttribute(
      "d",
      short
        ? `M${bx + 6} ${by} Q${cx + half / 2} ${ty - 30} ${cx} ${ty + 6}`
        : `M${bx} ${by - 8} L${cx} ${ty + 6}`,
    );
    tag.style.transform = `translate(${cx - half}px, ${ty}px) rotate(${tilt}rad)`;

    if ((!grab && (y !== target || a !== 0)) || sag.velocity || swing.velocity) {
      raf = requestAnimationFrame(frame);
    }
  }

  function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function resize() {
    layout = measure();
    wake();
  }
  function down(event: PointerEvent) {
    if (leaving || reduced.matches || !event.isPrimary || event.button !== 0) return;
    tree.setPointerCapture(event.pointerId);
    grab = event;
  }
  function move(event: PointerEvent) {
    if (!grab || event.pointerId !== grab.pointerId) return;
    angle.snap(-Math.atan2(event.clientX - grab.clientX, layout.rest + 100));
    length.snap(layout.rest + (event.clientY - grab.clientY) * 0.6);
    wake();
  }
  function release() {
    grab = null;
    wake();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(tag);
  const events = new AbortController();
  const options = { signal: events.signal };
  window.addEventListener("resize", resize, options);
  reduced.addEventListener("change", wake, options);
  tree.addEventListener("pointerdown", down, options);
  tree.addEventListener("pointermove", move, options);
  tree.addEventListener("lostpointercapture", release, options);
  frame(performance.now());
  return {
    leave() {
      leaving = true;
      length.damping = 14;
      release();
      return reduced.matches ? 0 : 750;
    },
    destroy() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(raf);
    },
  };
}
