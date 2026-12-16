const $ = selector => document.querySelector(selector);
const campaign = $(".campaign");
const dialog = $("dialog");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobile = window.matchMedia("(max-width: 760px)");
const svgNS = "http://www.w3.org/2000/svg";
const translations = [
  ["Святкові набори", "Показати склад набору", "Економія", "Попередній набір", "Наступний набір", "Закрити", "Призупинити", "Відтворити", "Карусель", "засоби"],
  ["Праздничные наборы", "Показать состав набора", "Экономия", "Предыдущий набор", "Следующий набор", "Закрыть", "Приостановить", "Воспроизвести", "Карусель", "средства"]
];
let lang = new URLSearchParams(location.search).get("lang") === "ru" ? 1 : 0;
let current = Math.max(0, sets.findIndex(set => set.slug === location.hash.slice(1)));
let paused = motion.matches;
const money = n => n.toLocaleString("uk-UA") + " ₴";
const nameOf = set => set.title[lang].replace("|", " ");
const label = (element, value) => element.setAttribute("aria-label", value);

function svg(tag, attrs, parent) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

function palette(node, set) {
  ["--deep", "--mid", "--light"].forEach((property, i) => node.style.setProperty(property, set.colors[i]));
}

const steps = sets.map((set, i) => {
  const sky = document.createElement("div");
  sky.className = "sky";
  palette(sky, set);
  $("#skies").append(sky);
  const button = document.createElement("button");
  button.addEventListener("click", () => show(i, true));
  button.addEventListener("animationend", event => {
    if (event.animationName === "progress" && current === i && !campaign.classList.contains("paused")) {
      show(current + 1);
    }
  });
  $("#steps").append(button);
  return {sky, button};
});

function addSnow() {
  for (let i = 0; i < 135; i++) {
    const speck = document.createElement("i");
    speck.style.cssText = `left:${Math.random()*108-8}%;opacity:${.16+Math.random()*.55};
      --size:${1+Math.random()*3.2}px;--speed:${14+Math.random()*18}s;--start:-${Math.random()*32}s`;
    $("#snow").append(speck);
  }
}

// Use the globe's own coordinates so the snow stays behind the rim at any size.
function globeSnow() {
  const glass = $(".scene");
  let frame, lastTime, elapsed = 0, stir = 0;
  const flakes = Array.from({length: 105}, (_, i) => {
    const near = i < 20;
    const radius = (near ? 1.8 : .65) + Math.random() * 1.45;
    const node = svg("circle", {r: radius}, $(near ? "#frontSnow" : "#backSnow"));
    const floor = near ? 452 : 398;
    return {
      node, floor, x: (Math.random() - .5) * 440, y: 20 + Math.random() * (floor - 20),
      phase: Math.random() * Math.PI * 2, speed: 12 + radius * 6 + Math.random() * 8,
      alpha: near ? .62 : .88, age: 1
    };
  });

  function move(f, dt) {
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
      f.y = 272 + (f.y - 272) * 252 / distance;
    }
    if (f.y >= f.floor) {
      f.x = (Math.random() - .5) * 420;
      f.y = 272 - Math.sqrt(252 ** 2 - f.x ** 2);
      f.age = 0;
    }
    const fade = Math.min(1, f.age, (f.floor - f.y) / 24, (f.y - 20) / 28);
    f.node.setAttribute("cx", 300 + f.x);
    f.node.setAttribute("cy", f.y);
    f.node.setAttribute("opacity", f.alpha * fade * (.86 + .14 * wave));
  }

  function tick(now) {
    if (paused && stir < .01) return;
    frame = requestAnimationFrame(tick);
    if (now - lastTime < 32) return;
    const dt = Math.min((now - lastTime) / 1000, .08);
    lastTime = now;
    elapsed += dt;
    stir *= Math.exp(-dt * 1.35);
    for (const flake of flakes) move(flake, dt);
  }

  // Browsing manually pauses autoplay. A tap can still stir this one globe.
  glass.onclick = () => {
    stir = 1.65;
    cancelAnimationFrame(frame);
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  };
  for (const flake of flakes) move(flake, 0);
  return function syncGlobe(stopped) {
    cancelAnimationFrame(frame);
    glass.disabled = motion.matches;
    label(glass, lang ? "Встряхнуть снежный шар" : "Струсити снігову кулю");
    if (!stopped && !glass.disabled) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
}

const syncGlobe = globeSnow();

function arrange(set) {
  const stage = $("#lineup");
  stage.replaceChildren();
  // A common ground plane keeps short jars in front of the taller bottles.
  for (const [id, x, y, height] of [...set.items].sort((a,b) => a[2]-b[2])) {
    const [left, top, width, originalHeight] = products[id];
    const scale = height / originalHeight;
    const group = svg("g", {class:"arrive"}, stage);
    svg("ellipse", {cx:x, cy:y+2, rx:width*scale*.8, ry:9, fill:"url(#shadow)", opacity:.68}, group);
    svg("image", {
      href:`assets/${id}.webp`, width:1000*scale, height:1000*scale,
      x:x-(left+width/2)*scale, y:y-height-top*scale
    }, group);
  }
}

function fitTitle() {
  const title = $("#title");
  title.style.fontSize = "";
  if (mobile.matches) return;
  const widest = Math.max(...Array.from(title.children, line => line.offsetWidth));
  if (widest > title.clientWidth) {
    title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * title.clientWidth / widest) + "px";
  }
}

function syncMotion() {
  const stopped = paused || dialog.open || document.hidden;
  campaign.classList.toggle("paused", stopped);
  syncGlobe(stopped);
  const text = translations[lang][paused ? 7 : 6];
  label($("#motion"), text);
  $("#motion").title = text;
  $("#motion path").setAttribute("d", paused ? "M6 4L19 12L6 20Z" : "M8 5v14M16 5v14");
}

function show(index, manual = false) {
  current = (index + sets.length) % sets.length;
  const set = sets[current];
  const [collection, details, saving, prev, next, close, , , role, items] = translations[lang];
  const title = nameOf(set);
  const price = money(set.price);
  if (manual) paused = true;
  document.documentElement.lang = lang ? "ru" : "uk";
  document.title = title + " · Maruderm";
  label(campaign, collection);
  campaign.setAttribute("aria-roledescription", role);
  palette(document.documentElement, set);
  $(".languages").querySelectorAll("button").forEach((button, i) => button.setAttribute("aria-pressed", String(i === lang)));
  $("#collection").textContent = collection;
  $("#count").textContent = set.items.length + " " + items;
  $("#title").replaceChildren();
  set.title[lang].split("|").forEach((part, i) => {
    const span = document.createElement("span");
    span.textContent = part;
    if (i) $("#title").append(" ");
    $("#title").append(span);
  });
  fitTitle();
  $("#description").textContent = set.description[lang];
  $("#details span").textContent = details;
  $("#current").textContent = String(current+1).padStart(2,"0");
  label($("#previous"), prev);
  label($("#next"), next);
  label($("#close"), close);
  steps.forEach(({button, sky}, i) => {
    sky.classList.toggle("active", i === current);
    button.setAttribute("aria-current", String(i === current));
    button.title = nameOf(sets[i]);
    label(button, button.title);
  });
  arrange(set);
  document.querySelectorAll(".price").forEach(row => {
    row.querySelector("strong").textContent = price;
    row.querySelector("s").textContent = money(set.regular);
    row.querySelector("span").textContent = "−" + set.discount + "%";
  });
  $("#set-title").textContent = title;
  $("#saving").textContent = saving + " " + money(set.regular-set.price);
  $("ol").replaceChildren(...set.items.map(([id]) => {
    const item = document.createElement("li");
    const picture = new Image();
    picture.src = `assets/${id}.webp`;
    picture.alt = "";
    item.append(picture, products[id][4+lang]);
    return item;
  }));
  if (manual) $("#announcement").textContent = title + ", " + price;
  syncMotion();
  // Keep a direct link for the selected set without adding carousel history.
  const url = new URL(location.href);
  url.hash = set.slug;
  if (lang) url.searchParams.set("lang", "ru");
  else url.searchParams.delete("lang");
  if (location.protocol !== "file:") history.replaceState(null, "", url);
}

$("#previous").onclick = () => show(current-1, true);
$("#next").onclick = () => show(current+1, true);
$("#motion").onclick = () => { paused = !paused; syncMotion(); };
$(".languages").querySelectorAll("button").forEach((button, i) => {
  button.onclick = () => { lang = i; show(current); };
});
$("#details").onclick = () => { dialog.showModal(); syncMotion(); };
$("#close").onclick = () => dialog.close();
dialog.addEventListener("close", syncMotion);
dialog.addEventListener("click", event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
document.addEventListener("keydown", event => {
  if (dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowLeft") show(current-1, true);
  if (event.key === "ArrowRight") show(current+1, true);
});
let start;
campaign.addEventListener("pointerdown", e => {
  if (e.isPrimary && !e.target.closest("button:not(.scene)")) start = [e.clientX, e.clientY];
});
campaign.addEventListener("pointercancel", () => { start = null; });
campaign.addEventListener("pointerup", e => {
  if (!start || !e.isPrimary) return;
  const dx = e.clientX-start[0], dy = e.clientY-start[1];
  start = null;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) show(current-Math.sign(dx),true);
});
document.addEventListener("visibilitychange", syncMotion);
motion.addEventListener("change", () => { paused = motion.matches; syncMotion(); });
window.addEventListener("resize", fitTitle);
window.addEventListener("hashchange", () => {
  const i = sets.findIndex(set => location.hash === "#" + set.slug);
  if (i >= 0) show(i, true);
});
addSnow();
show(current);
document.fonts.ready.then(fitTitle);
