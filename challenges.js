const LAYERS = {
  membrane: {name: "Waterproof sheet", kind: "Stops water from leaking into the bakery", color: "#6a8d97"},
  mat: {name: "Drain mat", kind: "Carries extra water to the drain", color: "#a98362"},
  soil: {name: "Soil", kind: "Holds rain and gives roots room to grow", color: "#ab6948"},
  plants: {name: "Roof plants", kind: "Help hold and slow rain", color: "#83a65b"}
};

const OUTLETS = {
  garden: {label: "Courtyard Garden", description: "Sends rain to the garden behind Teo’s Bakery. It holds more rain. Teo unloads flour in the back alley."},
  curb: {label: "Curb Channel", description: "Sends rain to plants by the street. Teo keeps his delivery spot, but the channel holds less rain."},
  crossing: {label: "Crossing Drain", description: "Sends rain to Nia’s School Crossing, where it can cover the path."}
};

const STACK = Object.keys(LAYERS);
const STORM_ORDER = ["forest", "dry", "urban", "metro", "river", "coast"];
const STORM_ARRIVAL = {forest: .12, dry: .29, urban: .39, river: .52, metro: .65, coast: .84};
const REGION_NAMES = {
  forest: "Forest Frontier", dry: "Drylands", urban: "Urban City",
  metro: "Eco Metropolis", river: "Riverlands", coast: "Coastal Cove"
};
const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
const round = v => Math.round(v * 100) / 100;
const own = (obj, key) => Object.hasOwn(obj, key);

function roofPlan(plan = {}) {
  if (!plan || typeof plan !== "object") plan = {};
  return {
    layers: Array.isArray(plan.layers) ? [...new Set(plan.layers.filter(layer => own(LAYERS, layer)))].slice(0, 4) : [],
    depth: typeof plan.depth === "number" && Number.isFinite(plan.depth) ? clamp(plan.depth, 6, 24) : 14,
    outlet: own(OUTLETS, plan.outlet) ? plan.outlet : null
  };
}

export function evaluateRoof(rawPlan = {}, agreement = {}) {
  const plan = roofPlan(rawPlan);
  const promise = typeof agreement === "string" ? agreement : agreement?.id;
  const ordered = STACK.filter((layer, index) => plan.layers[index] === layer).length;
  const hasSeal = plan.layers[0] === "membrane";
  const drains = plan.layers[1] === "mat";
  const rooted = plan.layers[2] === "soil" && plan.layers[3] === "plants";
  const depthWorks = plan.depth >= 12 && plan.depth <= 16;
  const safeOutlet = plan.outlet === "garden" || plan.outlet === "curb";
  const keptPromise = safeOutlet && plan.outlet === promise;
  const depthScore = rooted ? depthWorks ? .24 : plan.depth < 10 || plan.depth > 20 ? .03 : .13 : 0;
  const quality = round(clamp(ordered * .12 + depthScore + (keptPromise ? .28 : safeOutlet ? .14 : 0)));
  let detail = "The plants and soil held some rain.";
  if (!hasSeal) detail = "The roof leaked. Check the waterproof sheet.";
  else if (!drains) detail = "Water pooled on the roof. Check the drain mat.";
  else if (!rooted) detail = "The plants had too little support. Check the soil and plant layers.";
  else if (!depthWorks) detail = plan.depth < 12
    ? "The soil was too shallow to hold enough rain."
    : "The wet soil was too deep and heavy for the roof.";
  if (!safeOutlet) detail += " Rain still reached Nia’s School Crossing.";
  else {
    detail += plan.outlet === "garden"
      ? " The Courtyard Garden held the water from the drain. Teo will unload flour in the back alley."
      : " The Curb Channel took the water away from the crossing. Teo kept his front delivery spot.";
    if (!keptPromise) detail += " This is a different drain from the one you chose with the residents.";
  }
  return {quality, detail, hasSeal, drains, rooted, depthWorks, safeOutlet, keptPromise};
}

function finalPlan(plan = {}) {
  return {crews: Array.isArray(plan?.crews)
    ? [...new Set(plan.crews.filter(id => STORM_ORDER.includes(id)))].slice(0, 3)
    : []};
}

export function evaluateFinale(rawPlan = {}, results = {}) {
  const {crews} = finalPlan(rawPlan);
  const impacts = STORM_ORDER.map(id => {
    const value = results?.[id]?.quality;
    const local = typeof value === "number" && Number.isFinite(value) ? clamp(value) : 0;
    const protectedSite = crews.includes(id);
    return {id, quality: round(clamp(local + (protectedSite ? .24 : 0))), protected: protectedSite};
  });
  const quality = round(impacts.reduce((sum, site) => sum + site.quality, 0) / impacts.length);
  return {quality, detail:stormSummary(impacts), impacts};
}

export function stormSummary(impacts) {
  const names = sites => sites.map(({id}) => REGION_NAMES[id]).join(", ");
  const repairs = impacts.filter(site => site.quality < .54);
  const flooding = impacts.filter(site => site.quality >= .54 && site.quality < .82);
  if (!repairs.length && !flooding.length) return "All six district projects held through the storm.";
  const held = impacts.filter(site => site.quality >= .82);
  return [
    held.length ? names(held)+" held through the storm." : "",
    flooding.length ? "Flooding in some spots in "+names(flooding)+"." : "",
    repairs.length ? "Repairs are still needed in "+names(repairs)+"." : "",
  ].filter(Boolean).join(" ");
}

function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function poly(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [index, point] of points.entries()) {
    if (index === 0) ctx.moveTo(...point);
    else ctx.lineTo(...point);
  }
  ctx.closePath();
  ctx.fill();
}

function seed(index) {
  const n = Math.sin(index * 79.685 + .41) * 927.43;
  return n - Math.floor(n);
}

function building(ctx, x, y, w, h, tones) {
  const [face, lit, shade, roof] = tones;
  rect(ctx, shade, x + w, y + 7, 7, h - 7);
  rect(ctx, face, x, y, w, h);
  poly(ctx, roof, [[x - 4, y + 3], [x + 4, y - 5], [x + w - 3, y - 5], [x + w + 8, y + 3]]);
  rect(ctx, lit, x + 1, y + 4, w - 2, 2);
  for (let j = 13; j < h - 5; j += 13) {
    for (let i = 7; i < w - 7; i += 13) {
      rect(ctx, shade, x + i, y + j, 6, 8);
      rect(ctx, lit, x + i + 1, y + j + 1, 4, 5);
    }
  }
}

function pixelPlant(ctx, x, y, tall, variant) {
  const shadow = variant ? "#457151" : "#4a7445";
  const light = variant ? "#aeae69" : "#8fb854";
  rect(ctx, shadow, x, y - tall, 2, tall);
  rect(ctx, shadow, x - 3, y - tall + 3, 4, 2);
  rect(ctx, light, x - 4, y - tall + 1, 3, 2);
  rect(ctx, light, x + 1, y - tall + 4, 4, 2);
  rect(ctx, light, x + 4, y - tall + 2, 2, 2);
  if (variant) rect(ctx, "#dfb475", x - 1, y - tall - 2, 4, 2);
}

function paintLayer(ctx, layer, x, y, width, depth) {
  const height = layer === "soil" ? 7 + Math.round((depth - 6) / 3) : layer === "plants" ? 7 : 5;
  const base = {
    membrane: ["#405a67", "#84a6aa"],
    mat: ["#906744", "#d5a977"],
    soil: ["#9f6246", "#c48c63"],
    plants: ["#567945", "#94a657"]
  }[layer];
  rect(ctx, base[0], x, y - height, width, height);
  rect(ctx, base[1], x, y - height, width, 2);
  rect(ctx, "#3e453c", x + width, y - height + 2, 3, height - 2);
  if (layer === "plants") {
    for (let i = 6; i < width - 3; i += 12) pixelPlant(ctx, x + i, y - height + 2, 4 + Math.floor(seed(i) * 8), i % 5 === 1);
  } else {
    for (let i = 5; i < width - 3; i += layer === "mat" ? 5 : 7) {
      rect(ctx, base[1], x + i, y - height + 3 + seed(i) * (height - 4), layer === "mat" ? 2 : 3, 1);
    }
  }
  return y - height;
}

const ROOF_OUTLET_PATHS = {
  garden: [[273, 117], [288, 117], [288, 163], [330, 163], [330, 181], [344, 181]],
  curb: [[273, 117], [288, 117], [288, 163], [308, 163], [308, 204], [264, 204]],
  crossing: [[273, 117], [288, 117], [288, 163], [318, 163], [318, 199], [345, 199]]
};

function pipePath(ctx, points, color, size) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const [tx, ty] = points[i];
    rect(ctx, color, Math.min(x, tx), Math.min(y, ty), Math.abs(x - tx) + size, Math.abs(y - ty) + size);
  }
}

function flowInPipe(ctx, points, time, amount) {
  const lengths = points.slice(1).map(([x, y], i) => Math.abs(x - points[i][0]) + Math.abs(y - points[i][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < amount; i++) {
    let offset = (time * 220 + i * total / amount) % total;
    for (const [segment, length] of lengths.entries()) {
      if (offset > length) {
        offset -= length;
        continue;
      }
      const [x, y] = points[segment];
      const [endX, endY] = points[segment + 1];
      rect(ctx, i % 3 === 0 ? "#c1ecdf" : "#71b9bc", x + (endX - x) * offset / length, y + (endY - y) * offset / length, 4, 3);
      break;
    }
  }
}

function paintRoof(ctx, plan, result = null, progress = 0) {
  const rain = Boolean(result) && progress < .92;
  const wet = Boolean(result) && progress > .22;
  rect(ctx, rain ? "#a7b1a0" : "#d4cf9e", 0, 0, 400, 225);
  const sky = rain ? "#b5bba5" : "#e2d9a7";
  rect(ctx, sky, 0, 0, 400, 52);
  for (let i = 0; i < 5; i++) {
    const x = 18 + i * 88 + seed(i + 1) * 12;
    const y = 12 + seed(i + 6) * 26;
    rect(ctx, rain ? "#8b9a95" : "#eee1b6", x, y, 36, 4);
    rect(ctx, rain ? "#8b9a95" : "#eee1b6", x + 8, y - 4, 14, 4);
  }
  poly(ctx, "#a6ab80", [[0, 68], [30, 53], [61, 57], [95, 48], [130, 65], [190, 49], [239, 64], [283, 55], [318, 65], [354, 44], [400, 61], [400, 133], [0, 133]]);
  building(ctx, 15, 61, 45, 83, ["#a89978", "#e3c996", "#817d6d", "#988369"]);
  building(ctx, 65, 76, 29, 64, ["#b09d7a", "#e9ce9a", "#857d63", "#947b64"]);
  building(ctx, 318, 69, 38, 82, ["#a89978", "#d2c295", "#777967", "#8d7d67"]);
  building(ctx, 363, 54, 44, 106, ["#b1a37c", "#e0c89c", "#89806e", "#997f65"]);
  rect(ctx, "#a69877", 0, 146, 400, 50);
  rect(ctx, "#bfaf88", 0, 165, 400, 29);
  rect(ctx, "#806e56", 0, 194, 400, 3);
  rect(ctx, "#656a60", 0, 197, 400, 28);
  rect(ctx, "#787b68", 0, 199, 400, 2);
  for (let i = 9; i < 400; i += 28) rect(ctx, "#a09478", i, 214, 13, 1);
  for (let i = 335; i < 373; i += 7) rect(ctx, "#cbbea0", i, 199, 3, 22);
  rect(ctx, "#9e8c68", 333, 186, 24, 11);

  rect(ctx, "#766c57", 58, 126, 223, 71);
  rect(ctx, "#483f3a", 72, 123, 194, 66);
  rect(ctx, "#c4a47f", 77, 127, 184, 58);
  rect(ctx, "#d0b08a", 77, 127, 184, 3);
  rect(ctx, "#ad8c6c", 80, 179, 176, 6);
  rect(ctx, "#8a765f", 82, 150, 35, 20);
  rect(ctx, "#dbc391", 84, 152, 31, 16);
  rect(ctx, "#65796f", 87, 155, 25, 12);
  rect(ctx, "#a4ad87", 88, 155, 22, 4);
  rect(ctx, "#ddc89a", 98, 153, 2, 16);
  rect(ctx, "#a58967", 125, 150, 12, 19);
  rect(ctx, "#8d765c", 232, 161, 21, 4);
  rect(ctx, "#ac855d", 235, 165, 2, 13);
  rect(ctx, "#ac855d", 249, 165, 2, 13);
  for (let i = 65; i < 281; i += 10) {
    rect(ctx, "#99866b", i, 190, 8, 2);
    rect(ctx, "#ad9472", i + 3, 132, 5, 2);
  }
  rect(ctx, "#413f37", 54, 117, 231, 9);
  rect(ctx, "#e0bc80", 54, 116, 231, 4);
  rect(ctx, "#786953", 60, 120, 220, 3);
  rect(ctx, "#a69170", 54, 104, 8, 13);
  rect(ctx, "#d9b780", 54, 104, 8, 4);
  rect(ctx, "#a69170", 268, 104, 8, 13);
  rect(ctx, "#d9b780", 268, 104, 8, 4);
  for (let x = 66; x < 265; x += 9) rect(ctx, "#99805c", x, 114, 5, 1);
  let floor = 116;
  for (const layer of plan.layers) floor = paintLayer(ctx, layer, 64, floor, 202, plan.depth);

  for (const [id, points] of Object.entries(ROOF_OUTLET_PATHS)) {
    pipePath(ctx, points, id === plan.outlet ? "#655b4f" : "#a79675", id === plan.outlet ? 6 : 2);
    const [x, y] = points.at(-1);
    rect(ctx, id === plan.outlet ? "#edbf78" : "#c4af80", x - 2, y - 2, 6, 6);
  }
  if (plan.outlet) pipePath(ctx, ROOF_OUTLET_PATHS[plan.outlet], "#cfaa72", 2);
  rect(ctx, "#65704c", 344, 179, 40, 10);
  rect(ctx, "#8c955a", 345, 178, 38, 4);
  for (let i = 0; i < 6; i++) pixelPlant(ctx, 348 + i * 6, 183, 4 + i % 4, i % 3);
  rect(ctx, "#747a50", 237, 202, 28, 7);
  for (let i = 0; i < 4; i++) pixelPlant(ctx, 241 + i * 6, 206, 2 + i, i % 2);
  if (wet) {
    const strength = clamp((progress - .22) * 2);
    if (!result.hasSeal) {
      rect(ctx, "#789ca0", 142, 181, strength * 34, 3);
      for (let i = 0; i < 12; i++) {
        rect(ctx, "#87c5c0", 139 + seed(i) * 45, 127 + (progress * 210 + i * 6) % 53, 1, 3);
      }
    }
    if (!result.drains) rect(ctx, "#8fb8ab", 112, floor - 2, 122 * strength, 2);
    if (!result.safeOutlet) {
      rect(ctx, "#749794", 311, 205, 76 * strength, 6);
      rect(ctx, "#9fb9a9", 319, 205, 47 * strength, 2);
    }
    flowInPipe(ctx, ROOF_OUTLET_PATHS[plan.outlet || "crossing"], progress * 4, result.depthWorks ? 12 : 20);
  }
  if (rain) {
    for (let i = 0; i < 105; i++) {
      const x = seed(i + 53) * 405 - progress * 49;
      const y = (seed(i + 293) * 230 + progress * (370 + seed(i) * 70)) % 225;
      rect(ctx, i % 3 === 0 ? "#acccc4" : "#759692", x, y, 1, 2 + i % 4);
    }
  }
}

function shell(host, {where, title, goal, footer, onClose, type}) {
  host.innerHTML = `<div class="project-shade">
    <section class="project-window ${type}" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1">
      <header class="project-header">
        <div><p class="project-place">${where}</p><h2>${title}</h2><p class="project-goal">${goal}</p></div>
        <button class="project-close" type="button" aria-label="Close project">×</button>
      </header>
      <div class="project-layout"></div>
      <div class="project-footer">
        <p class="project-note" role="status">${footer}</p>
        <div class="project-actions"></div>
      </div>
    </section></div>`;
  const window = host.querySelector(".project-window");
  const close = window.querySelector(".project-close");
  close.addEventListener("click", onClose);
  return {
    window, close,
    main: window.querySelector(".project-layout"),
    note: window.querySelector(".project-note"),
    actions: window.querySelector(".project-actions")
  };
}

function wipePanel(host) {
  host.replaceChildren();
}

function testControls(view, {
  label, confirmText, commitBlocker = () => null, savePlan, onCommit, evaluate, onFinish, onPaint,
  sound, testSound, duration, preparing = "Watching the test…", shortResult = result => result.detail
}) {
  let mode = "planning";
  let lastResult = null;
  const footer = view.note.textContent;
  if (document.body.classList.contains("no-motion") ||
      (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    duration = Math.min(950, duration);
  }
  function render() {
    view.window.dataset.testState = mode;
    if (mode === "planning") {
      view.note.textContent = footer;
      view.actions.innerHTML = `<button class="project-primary" data-project-action="arm" type="button">${label}</button>`;
    } else if (mode === "armed") {
      view.note.textContent = confirmText;
      view.actions.innerHTML = '<button class="project-quiet" data-project-action="cancel" type="button">Keep planning</button><button class="project-primary" data-project-action="confirm" type="button">Start test</button>';
      view.actions.querySelector('[data-project-action="confirm"]').focus();
    } else if (mode === "saving") {
      view.note.textContent = "Saving your work…";
      view.actions.innerHTML = "";
    } else if (mode === "testing") {
      view.note.textContent = preparing;
      view.actions.innerHTML = '<div class="project-progress" role="progressbar" aria-label="Test in progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>';
    } else {
      view.note.textContent = shortResult(lastResult);
      view.actions.innerHTML = '<button class="project-primary" data-project-action="finish" type="button">Continue</button>';
      view.actions.querySelector("button").focus();
    }
  }
  view.actions.addEventListener("click", async event => {
    const action = event.target.closest("[data-project-action]")?.dataset.projectAction;
    if (action === "arm" && mode === "planning") {
      const blocker = commitBlocker();
      if (blocker) {
        view.note.textContent = blocker;
        return;
      }
      mode = "armed";
      view.main.inert = true;
      sound?.("ui");
      render();
    } else if (action === "cancel" && mode === "armed") {
      mode = "planning";
      view.main.inert = false;
      render();
    } else if (action === "confirm" && mode === "armed") {
      mode = "saving";
      view.close.disabled = true;
      render();
      lastResult = evaluate();
      let saved = true;
      try {
        const recorded = await savePlan?.();
        if (recorded === null || recorded === false) saved = false;
        else saved = (await onCommit?.(lastResult, {animationMs: duration})) !== false;
      } catch {
        saved = false;
      }
      if (!saved) {
        mode = "armed";
        view.close.disabled = false;
        render();
        view.note.textContent = "The game could not save the test. Try starting it again.";
        return;
      }
      mode = "testing";
      view.window.classList.add("is-testing");
      render();
      sound?.(testSound);
      const began = performance.now();
      const progressBar = view.actions.firstElementChild;
      function animate(now) {
        if (!view.window.isConnected) return;
        const progress = clamp((now - began) / duration);
        progressBar.firstElementChild.style.width = `${progress * 100}%`;
        progressBar.setAttribute("aria-valuenow", Math.round(progress * 100));
        onPaint(lastResult, progress);
        if (progress < 1) requestAnimationFrame(animate);
        else {
          mode = "complete";
          view.window.classList.add("is-tested");
          render();
        }
      }
      requestAnimationFrame(animate);
    } else if (action === "finish") {
      onFinish(lastResult);
    }
  });
  render();
  return {
    locked: () => mode !== "planning",
    resetNote: () => { if (mode === "planning") view.note.textContent = footer; }
  };
}

export function openRoof(host, {plan: rawPlan, agreement, onChange, onCommit, onClose, sound} = {}) {
  let plan = roofPlan(rawPlan);
  let selected = null;
  let dragged = null;
  const id = typeof agreement === "string" ? agreement : agreement?.id;
  const promised = OUTLETS[id]?.label || "the agreed outlet";
  const view = shell(host, {
    where: "Urban City · Dr. Flora",
    title: "Roof Workshop",
    goal: "A pipe moves rain off Teo’s Bakery. Plants and soil hold some rain on the roof and slow the rest before it reaches Nia’s School Crossing.",
    footer: "Before your one rain test, check the four layers, soil depth, and drain.",
    onClose: () => {
      wipePanel(host);
      onClose?.({committed: false});
    },
    type: "project-roof"
  });
  view.main.innerHTML = `<div class="project-art">
      <canvas width="400" height="225" aria-label="Cutaway of the roof, building, drain routes and street crossing"></canvas>
      <div class="project-depth"><label for="roof-depth">Soil depth</label><input id="roof-depth" aria-describedby="soil-help" type="range" min="6" max="24" step="2" value="${plan.depth}"><output for="roof-depth">${plan.depth} cm</output></div>
      <p id="soil-help">Use 12–16 cm of soil on this roof. Shallow soil holds less rain. Deep, wet soil is too heavy for this roof.</p>
      <div class="project-outlets" aria-label="Choose where extra rain goes"></div>
      <p class="project-outlet-help" aria-live="polite"></p>
    </div>
    <div class="project-workbench">
      <div class="project-work-title"><h3>Roof layers</h3><span>Top ↑</span></div>
      <div class="project-stack" aria-label="Roof slots, arranged from top to bottom"></div>
      <div class="project-work-title"><h3>Materials</h3><span>Click or drag</span></div>
      <div class="project-materials" aria-label="Available roof materials"></div>
      <p>From bottom to top, the sheet stops leaks, the drain mat lets extra rain flow out, the soil holds water, and the plants help slow it down.</p>
      <p class="project-hint" aria-live="polite"></p>
    </div>`;
  const canvas = view.main.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const outlets = view.main.querySelector(".project-outlets");
  const slots = view.main.querySelector(".project-stack");
  const materials = view.main.querySelector(".project-materials");
  const hint = view.main.querySelector(".project-hint");
  const input = view.main.querySelector("input");
  const {locked, resetNote} = testControls(view, {
    label: "Run rain test", confirmText: "Run the only rain test? You can still change the layer order, soil depth, or drain before you start.",
    commitBlocker: () => plan.layers.length ? null : "Fit at least one roof layer before testing.",
    savePlan: () => onChange?.({...plan, layers: [...plan.layers]}),
    onCommit, evaluate: () => evaluateRoof(plan, agreement),
    onFinish: result => {
      wipePanel(host);
      onClose?.({committed: true, result});
    },
    onPaint: (result, progress) => paintRoof(ctx, plan, result, progress),
    sound, testSound: "rain", duration: 4400, preparing: "Rain is falling. Watch where it goes."
  });
  function draw() {
    paintRoof(ctx, plan);
    input.value = plan.depth;
    view.main.querySelector(".project-outlet-help").textContent = plan.outlet
      ? OUTLETS[plan.outlet].description
      : "Pick a drain to see where the extra rain goes and what it means for Teo.";
    input.nextElementSibling.textContent = `${plan.depth} cm`;
    outlets.replaceChildren(...Object.entries(OUTLETS).map(([key, obj]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.outlet = key;
      button.setAttribute("aria-pressed", String(plan.outlet === key));
      button.title = obj.description;
      button.textContent = obj.label;
      return button;
    }));
    slots.innerHTML = [3, 2, 1, 0].map(index => {
      const layer = plan.layers[index];
      return `<button class="project-slot ${layer && layer === selected ? "is-selected" : ""}" type="button" data-slot="${index}" ${layer ? `data-layer="${layer}" draggable="true"` : ""}>
        <span class="project-slot-index">${index + 1}</span>${layer
          ? `<span class="material-swatch" style="--material:${LAYERS[layer].color}"></span><span>${LAYERS[layer].name}</span>`
          : '<span class="project-slot-empty">Empty</span>'}</button>`;
    }).join("");
    materials.innerHTML = STACK.map(layer => {
      const fitted = plan.layers.includes(layer);
      return `<button class="project-material" type="button" draggable="true" data-material="${layer}" aria-pressed="${selected === layer}" title="${LAYERS[layer].kind}"><span class="material-swatch" style="--material:${LAYERS[layer].color}"></span><span>${LAYERS[layer].name}</span><span class="project-material-state">${fitted ? "Fitted" : ""}</span></button>`;
    }).join("");
    hint.textContent = selected ? `Pick a slot for ${LAYERS[selected].name.toLowerCase()}.` :
      `Start at slot 1: sheet, drain mat, soil, plants. Set soil to 12–16 cm. Pick ${promised}.`;
  }
  function save(tone) {
    onChange?.({...plan, layers: [...plan.layers]});
    resetNote();
    sound?.(tone);
    draw();
  }
  function place(layer, target) {
    if (!own(LAYERS, layer)) return;
    const next = plan.layers.filter(item => item !== layer);
    next.splice(Math.min(target, next.length), 0, layer);
    plan = {...plan, layers: next};
    selected = null;
    save("snap");
    const fitted = slots.querySelector(`[data-layer="${layer}"]`);
    fitted?.classList.add("is-fitted");
    fitted?.focus({preventScroll: true});
  }
  view.main.addEventListener("click", event => {
    if (locked()) return;
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.outlet) {
      plan = {...plan, outlet: button.dataset.outlet};
      save("gate");
      outlets.querySelector(`[data-outlet="${plan.outlet}"]`)?.focus({preventScroll: true});
    } else if (button.dataset.material) {
      const layer = button.dataset.material;
      if (selected === layer && plan.layers.includes(layer)) {
        plan = {...plan, layers: plan.layers.filter(item => item !== layer)};
        selected = null;
        save("ui");
      } else {
        selected = selected === layer ? null : layer;
        draw();
        sound?.("ui");
      }
      materials.querySelector(`[data-material="${layer}"]`)?.focus({preventScroll: true});
    } else if (button.dataset.slot !== undefined) {
      const index = Number(button.dataset.slot);
      if (selected) {
        if (button.dataset.layer === selected) {
          selected = null;
          draw();
          slots.querySelector(`[data-slot="${index}"]`)?.focus({preventScroll: true});
        } else place(selected, index);
      } else if (button.dataset.layer) {
        selected = button.dataset.layer;
        sound?.("ui");
        draw();
        slots.querySelector(`[data-slot="${index}"]`)?.focus({preventScroll: true});
      }
    }
  });
  input.addEventListener("input", () => {
    if (locked()) {
      input.value = plan.depth;
      return;
    }
    plan = {...plan, depth: Number(input.value)};
    onChange?.({...plan, layers: [...plan.layers]});
    paintRoof(ctx, plan);
    input.nextElementSibling.textContent = `${plan.depth} cm`;
  });
  view.main.addEventListener("dragstart", event => {
    const layer = event.target.dataset.material || event.target.dataset.layer;
    if (!layer || locked()) return event.preventDefault();
    dragged = layer;
    event.dataTransfer.setData("text/plain", layer);
    event.dataTransfer.effectAllowed = "move";
  });
  view.main.addEventListener("dragover", event => {
    if (dragged && event.target.closest("[data-slot], .project-materials") && !locked()) event.preventDefault();
  });
  view.main.addEventListener("drop", event => {
    if (!dragged || locked()) return;
    const slot = event.target.closest("[data-slot]");
    if (slot) place(dragged, Number(slot.dataset.slot));
    else if (event.target.closest(".project-materials")) {
      plan = {...plan, layers: plan.layers.filter(layer => layer !== dragged)};
      selected = null;
      save("ui");
    }
    dragged = null;
    event.preventDefault();
  });
  view.main.addEventListener("dragend", () => { dragged = null; });
  draw();
  view.window.focus({preventScroll: true});
  return () => {
    if (!view.close.disabled) view.close.click();
  };
}

function mapPositions(regions, projectPoint, width, height) {
  if (projectPoint) return Object.fromEntries(regions.map(region => [region.id, projectPoint(region, width, height)]));
  const points = {
    forest: [.29, .24], dry: [.74, .26], urban: [.2, .55],
    metro: [.73, .51], river: [.48, .57], coast: [.68, .78]
  };
  return Object.fromEntries(Object.entries(points).map(([id, [x, y]]) => [id, {x: x * width, y: y * height}]));
}

function drawStorm(ctx, width, height, positions, result, progress) {
  const {forest, dry, river, coast} = positions;
  if (!forest || !dry || !river || !coast) return;
  const timeline = [forest, {
    x: forest.x * .6 + dry.x * .4,
    y: forest.y * .6 + dry.y * .4
  }, river, {
    x: river.x * .65 + coast.x * .35,
    y: river.y * .4 + coast.y * .6
  }, coast];
  const phase = clamp(progress * 1.15) * (timeline.length - 1);
  const index = Math.min(Math.floor(phase), timeline.length - 2);
  const ratio = phase - index;
  const current = timeline[index];
  const next = timeline[index + 1];
  if (!current || !next) return;
  const x = Math.round(current.x + (next.x - current.x) * ratio);
  const y = Math.round(current.y + (next.y - current.y) * ratio);
  const rainAlpha = Math.min(1, progress * 8, (1 - progress) * 9);
  ctx.save();
  ctx.globalAlpha = rainAlpha * .21;
  rect(ctx, "#18313a", 0, 0, width, height);
  ctx.globalAlpha = rainAlpha * .95;
  rect(ctx, "#a8bbad", x - 22, y - 11, 42, 6);
  rect(ctx, "#7f9d98", x - 17, y - 16, 23, 5);
  rect(ctx, "#7f9d98", x - 25, y - 7, 48, 5);
  for (let i = 0; i < 52; i++) {
    const yy = (progress * 425 + seed(i + 35) * 72) % 72;
    rect(ctx, i % 3 ? "#85b3ad" : "#c1d0b7", x - 43 + seed(i + 42) * 90, y - 15 + yy, 1, 2 + i % 3);
  }
  ctx.restore();
  for (const impact of result.impacts) {
    const point = positions[impact.id];
    if (!point || progress < STORM_ARRIVAL[impact.id]) continue;
    const color = impact.quality >= .82 ? "#b8dd8d" : impact.quality >= .54 ? "#efd18a" : "#d08c74";
    rect(ctx, "#243f40", point.x - 5, point.y - 5, 11, 11);
    rect(ctx, color, point.x - 3, point.y - 3, 7, 7);
  }
}

export function openFinale(host, {
  regions = [], results = {}, plan: rawPlan, onChange, onCommit,
  onClose, sound, drawMap, projectPoint
} = {}) {
  let plan = finalPlan(rawPlan);
  const view = shell(host, {
    where: "Greenhaven · Island response",
    title: "The Greenhaven Project",
    goal: "Send up to three crews where the island needs help.",
    footer: "Read the district test results before you send crews.",
    onClose: () => {
      wipePanel(host);
      onClose?.({committed: false});
    },
    type: "project-finale"
  });
  view.main.innerHTML = `<div class="project-art project-atlas"><canvas width="400" height="253" aria-label="Island storm response map"></canvas>
      <div class="project-map-pins" aria-label="Crew destinations on the island map"></div>
      <div class="project-map-key"><span class="project-map-dot"></span> Assigned crew <span class="project-map-distance">Ridge → river → coast</span></div></div>
    <div class="project-workbench">
      <div class="project-work-title"><h3>Crew assignments</h3><span class="project-crew-count"></span></div>
      <div class="project-crew-list"></div>
      <p class="project-hint">District tests show where help is needed. Send up to three crews. A crew can clear drains and paths and make small repairs before the storm. A badly damaged site may still need work.</p>
    </div>`;
  const canvas = view.main.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const pins = view.main.querySelector(".project-map-pins");
  const crewList = view.main.querySelector(".project-crew-list");
  const crewCount = view.main.querySelector(".project-crew-count");
  const mapLegend = view.main.querySelector(".project-map-key");
  const {width, height} = canvas;
  const positions = mapPositions(regions, projectPoint, width, height);
  const {locked, resetNote} = testControls(view, {
    label: "Start the storm", confirmText: "Start the storm? You can still move crews to places that need more help.",
    commitBlocker: () => plan.crews.length ? null : "Pick at least one place to send a crew.",
    savePlan: () => onChange?.({crews: [...plan.crews]}),
    onCommit, evaluate: () => evaluateFinale(plan, results),
    onFinish: result => {
      wipePanel(host);
      onClose?.({committed: true, result});
    },
    onPaint: (result, progress) => {
      draw();
      drawStorm(ctx, width, height, positions, result, progress);
      if (progress === 1) render(result);
    },
    sound, testSound: "rain", duration: 5300, preparing: "The storm is moving from the high ground toward the coast."
  });
  function draw() {
    ctx.imageSmoothingEnabled = false;
    if (drawMap) drawMap(ctx, width, height);
    else rect(ctx, "#46716c", 0, 0, width, height);
  }
  function render(result) {
    crewCount.textContent = `${plan.crews.length} / 3 crews`;
    if (result) mapLegend.innerHTML = '<span class="project-map-dot"></span> Held <span class="project-map-dot mixed"></span> Flooded in places <span class="project-map-dot poor"></span> Repairs needed';
    crewList.innerHTML = STORM_ORDER.map(id => {
      const assigned = plan.crews.includes(id);
      const outcome = result?.impacts.find(site => site.id === id);
      const quality = outcome?.quality ?? results[id]?.quality ?? 0;
      const status = quality >= .82 ? outcome ? "Held through the storm" : "Project held"
        : quality >= .54 ? outcome ? "Flooded in places" : "Needs help"
          : outcome ? "Repairs needed" : "Needs the most help";
      const name = regions.find(region => region.id === id)?.name || REGION_NAMES[id];
      return `<button class="project-crew" type="button" data-crew="${id}" aria-pressed="${assigned}" ${!assigned && plan.crews.length === 3 ? "disabled" : ""}>
        <span class="project-crew-token" aria-hidden="true">${assigned ? "✓" : "+"}</span>
        <span><strong>${name}</strong><small>${status}${assigned && !outcome ? " · Crew assigned" : ""}</small></span>
      </button>`;
    }).join("");
    pins.innerHTML = STORM_ORDER.map((id, i) => {
      const point = positions[id];
      if (!point) return "";
      return `<button type="button" data-crew="${id}" aria-label="Assign crew to ${REGION_NAMES[id]}" aria-pressed="${plan.crews.includes(id)}" style="left:${100 * point.x / width}%;top:${100 * point.y / height}%" ${!plan.crews.includes(id) && plan.crews.length === 3 ? "disabled" : ""}>${i + 1}</button>`;
    }).join("");
  }
  view.main.addEventListener("click", event => {
    const button = event.target.closest("[data-crew]");
    if (!button || locked()) return;
    const {crew} = button.dataset;
    if (plan.crews.includes(crew)) plan = {crews: plan.crews.filter(id => id !== crew)};
    else if (plan.crews.length < 3) plan = {crews: [...plan.crews, crew]};
    else return;
    sound?.("ui");
    onChange?.({crews: [...plan.crews]});
    resetNote();
    const controlGroup = button.closest(".project-crew-list") || pins;
    render();
    controlGroup.querySelector(`[data-crew="${crew}"]`)?.focus({preventScroll: true});
  });
  draw();
  render();
  view.window.focus({preventScroll: true});
  return () => {
    if (!view.close.disabled) view.close.click();
  };
}
