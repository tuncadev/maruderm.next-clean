// Keep motion in the same coordinate system as the glass and product shelf.
export function createSnow(back: SVGGElement, front: SVGGElement) {
  let frame = 0,
    lastTime = 0,
    elapsed = 0,
    stir = 0,
    paused = true;
  const flakes = Array.from({ length: 105 }, (_, i) => {
    const near = i < 20;
    const radius = (near ? 1.8 : 0.65) + Math.random() * 1.45;
    const node = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    node.setAttribute("r", String(radius));
    (near ? front : back).append(node);
    const floor = near ? 452 : 398;
    return {
      node,
      floor,
      x: (Math.random() - 0.5) * 440,
      y: 20 + Math.random() * (floor - 20),
      phase: Math.random() * Math.PI * 2,
      speed: 12 + radius * 6 + Math.random() * 8,
      alpha: near ? 0.62 : 0.88,
      age: 1,
    };
  });

  function move(f: (typeof flakes)[number], dt: number) {
    const wave = Math.sin(elapsed * 1.3 + f.phase);
    // A brief rotating current lifts the flakes, then gravity takes over.
    const dx = 10 * wave + stir * (260 - f.y);
    const dy = f.speed + 4 * wave + stir * (f.x - 68);
    f.x += dx * dt;
    f.y += dy * dt;
    f.age += dt;
    const distance = Math.hypot(f.x, f.y - 272);
    if (distance > 252) {
      f.x *= 252 / distance;
      f.y = 272 + ((f.y - 272) * 252) / distance;
    }
    if (f.y >= f.floor) {
      f.x = (Math.random() - 0.5) * 420;
      f.y = 272 - Math.sqrt(252 ** 2 - f.x ** 2);
      f.age = 0;
    }
    const fade = Math.min(1, f.age, (f.floor - f.y) / 24, (f.y - 20) / 28);
    f.node.setAttribute("cx", String(300 + f.x));
    f.node.setAttribute("cy", String(f.y));
    f.node.setAttribute("opacity", String(f.alpha * fade * (0.86 + 0.14 * wave)));
  }

  function tick(now: number) {
    if (paused && stir < 0.01) return;
    frame = requestAnimationFrame(tick);
    if (now - lastTime < 32) return;
    const dt = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;
    elapsed += dt;
    stir *= Math.exp(-dt * 1.35);
    for (const flake of flakes) move(flake, dt);
  }

  function start() {
    cancelAnimationFrame(frame);
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }

  for (const flake of flakes) move(flake, 0);
  return {
    play(enabled: boolean) {
      paused = !enabled;
      if (enabled) start();
      else cancelAnimationFrame(frame);
    },
    shake() {
      // Even after manual navigation, let one swirl settle without restarting autoplay.
      stir = 1.65;
      start();
    },
    dispose() {
      cancelAnimationFrame(frame);
      back.replaceChildren();
      front.replaceChildren();
    },
  };
}
