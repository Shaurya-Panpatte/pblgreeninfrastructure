const APPS = {
  messages: { name: 'Messages', color: 'lime', icon: 'messages' },
  taxi: { name: 'Taxi', color: 'ochre', icon: 'taxi' },
  atlas: { name: 'Atlas', color: 'sea', icon: 'atlas' },
  journal: { name: 'Journal', color: 'sand', icon: 'journal' },
  pack: { name: 'Pack', color: 'clay', icon: 'pack' },
  camera: { name: 'Camera', color: 'iris', icon: 'camera' }
};

const PIXELS = {
  messages: ['............','............','.##########.','.#++++++++#.','.#++++++++#.','.#++#++#++#.','.#++++++++#.','.#++++++++#.','.##########.','..##........','..#.........','............'],
  taxi: ['............','.....##.....','...######...','...#++++#...','..#++++++#..','.##########.','.#.+.++.+.#.','.#++++++++#.','.##########.','..##....##..','............','............'],
  atlas: ['............','...##...##..','.##++###++#.','.#+++#+#++#.','.#+++#++#+#.','.#+++#++#+#.','.#++#+#+++#.','.#++#+#+++#.','.#++###++##.','.###++###...','............','............'],
  journal: ['............','..########..','..#++++++##.','..#+####+##.','..#++++++##.','..#+#+++###.','..#++++++##.','..#+####+##.','..#++++++##.','..#########.','............','............'],
  pack: ['............','....####....','....#..#....','...######...','..##++++##..','..#+#++#+#..','..#+####+#..','..#++++++#..','..#++##++#..','..########..','............','............'],
  camera: ['............','....####....','...##++##...','.##########.','.#++++++.+#.','.#++####++#.','.#++#++#++#.','.#++#++#++#.','.#++####++#.','.##########.','............','............'],
  pin: ['............','....####....','...######...','..##++++##..','..##++++##..','..###++###..','...######...','....####....','.....##.....','.....##.....','............','............'],
  leaf: ['............','.......###..','.....##++#..','...##++#+#..','..##++#++#..','..#++#++#...','..#+#++#....','..##++#.....','..####......','.#..........','............','............']
};
const icons = new Map();
let wallpaper;

function html(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function icon(name) {
  const key = PIXELS[name] ? name : 'leaf';
  if (!icons.has(key)) {
    const canvas = document.createElement('canvas');
    canvas.width = 12;
    canvas.height = 12;
    const ctx = canvas.getContext('2d');
    PIXELS[key].forEach((row, y) => Array.from(row).forEach((pixel, x) => {
      if (pixel === '.') return;
      ctx.fillStyle = pixel === '#' ? '#203b33' : '#fff0bc';
      ctx.fillRect(x, y, 1, 1);
    }));
    icons.set(key, canvas.toDataURL());
  }
  return `<img class="gh-phone-pixel-icon" aria-hidden="true" alt="" src="${icons.get(key)}">`;
}

function homeWallpaper() {
  if (wallpaper) return wallpaper;
  const canvas = document.createElement('canvas');
  canvas.width = 104;
  canvas.height = 137;
  const ctx = canvas.getContext('2d');
  const fill = (color, x, y, width, height) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  fill('#203a36', 0, 0, 104, 137);
  for (let y = 0; y < 115; y += 5) {
    const warmth = Math.round(y / 5);
    fill(`rgb(${31 + warmth * 2},${59 + warmth * 2},${54 + warmth})`, 0, y, 104, 5);
  }
  fill('#9ca977', 69, 21, 10, 15);
  fill('#9ca977', 67, 23, 14, 11);
  fill('#bbc28c', 70, 23, 8, 11);
  for (const [x, y, w] of [[8, 29, 21], [58, 39, 15], [82, 46, 18], [18, 59, 25], [3, 76, 30]]) {
    fill('#8c9e77', x, y, w, 1);
    fill('#7d926e', x + 4, y + 1, w - 6, 1);
  }
  const bands = [
    { color: '#597b63', points: [[0, 106], [15, 88], [29, 100], [52, 76], [63, 85], [69, 80], [97, 106], [104, 99]] },
    { color: '#3e6451', points: [[0, 112], [10, 104], [21, 113], [37, 101], [46, 105], [62, 91], [93, 117], [104, 108]] },
    { color: '#2b4d42', points: [[0, 117], [18, 114], [34, 122], [57, 112], [71, 120], [90, 108], [104, 118]] }
  ];
  bands.forEach(({ color, points }) => {
    for (let i = 1; i < points.length; i++) {
      const [fromX, fromY] = points[i - 1];
      const [toX, toY] = points[i];
      for (let x = fromX; x < toX; x++) {
        const y = Math.round(fromY + (toY - fromY) * (x - fromX) / (toX - fromX));
        fill(color, x, y, 1, 137 - y);
      }
    }
  });
  for (const [x, y] of [[8, 126], [14, 122], [22, 126], [51, 132], [58, 127], [95, 129], [99, 125]]) {
    fill('#1d3b34', x, y, 1, 137 - y);
    fill('#1d3b34', x - 2, y + 2, 5, 2);
    fill('#1d3b34', x - 3, y + 4, 7, 2);
  }
  wallpaper = canvas.toDataURL();
  return wallpaper;
}

const taxiLabels = {
  requested: 'Cab dispatched', calling: 'Cab dispatched', enroute: 'On its way', pickup: 'Meet at the pickup point',
  approach: 'Coming to pick you up', arriving: 'Cab approaching', waiting: 'Cab ready to board',
  boarding: 'Ready to board', driving: 'On the road', riding: 'On the road', arrived: 'You’ve arrived', complete: 'Ride complete',
  cancelled: 'Ride cancelled'
};
const inactiveTaxi = new Set(['idle', 'arrived', 'complete', 'done', 'cancelled', 'canceled', 'failed']);

export function mountPhone(host, callbacks) {
  if (!host) throw new Error('A phone mount element is required.');
  host.innerHTML = `
    <div class="gh-phone-anchor">
    <section class="gh-phone" aria-label="FieldLink phone">
      <button class="gh-phone-peek" type="button" data-phone-action="toggle" aria-label="Open phone" aria-expanded="false">
        <span class="gh-phone-hardware-top" aria-hidden="true"><i></i><b></b><i></i></span>
        <span class="gh-phone-brand"><strong>FIELD<span>LINK</span></strong><small>GREENHAVEN</small></span>
        <span class="gh-phone-peek-hint"><span class="gh-phone-peek-dot" hidden></span><kbd>P</kbd><i aria-hidden="true"></i></span>
      </button>
      <div class="gh-phone-body" inert>
        <div class="gh-phone-glass">
          <div class="gh-phone-status" aria-hidden="true">
            <span class="gh-phone-status-left"><strong class="gh-phone-clock"></strong><span class="gh-phone-status-name">GH</span></span>
            <span class="gh-phone-status-icons"><span class="gh-phone-status-signal"><i></i><i></i><i></i><i></i></span><span class="gh-phone-status-battery"></span></span>
          </div>
          <div class="gh-phone-screen" aria-label="Phone screen"></div>
        </div>
        <div class="gh-phone-controls">
          <button type="button" class="gh-phone-key" data-phone-action="back" aria-label="Phone Back" title="Back"><i class="gh-phone-key-back" aria-hidden="true"></i></button>
          <button type="button" class="gh-phone-key gh-phone-key-home" data-phone-action="home" aria-label="Phone Home" title="Home"><i aria-hidden="true"></i></button>
          <button type="button" class="gh-phone-key" data-phone-action="close" aria-label="Put phone away" title="Put phone away"><i class="gh-phone-key-close" aria-hidden="true"></i></button>
        </div>
      </div>
    </section>
    </div>`;
  const handset = host.querySelector('.gh-phone');
  const peeker = host.querySelector('.gh-phone-peek');
  const dot = host.querySelector('.gh-phone-peek-dot');
  const body = host.querySelector('.gh-phone-body');
  const screen = host.querySelector('.gh-phone-screen');
  const clock = host.querySelector('.gh-phone-clock');
  let opened = false;
  let route = 'home';
  let threadId;
  let destination;
  let destinationName = '';
  let taxiMessage = '';
  let taxiPhase;
  let photos = [];
  let enteringPhoto = false;
  let activePhotoId = null;
  let lastContent = '';
  let previousFocus;
  let model = {};

  function appHeader(id, description = '') {
    const app = APPS[id];
    return `<header class="gh-phone-app-header"><span class="gh-phone-icon gh-phone-tone-${app.color}">${icon(app.icon)}</span><div><h2>${app.name}</h2>${description ? `<p>${description}</p>` : ''}</div></header>`;
  }

  function renderHome() {
    const unread = (model.messages || []).filter(thread => thread.unread).length;
    return `<div class="gh-phone-home" style="--gh-phone-wallpaper: url('${homeWallpaper()}')">
      <div class="gh-phone-home-title"><p>${html(model.day ? `DAY ${model.day}` : 'FIELD STATION')}</p><h2>Greenhaven</h2><div>${html(typeof model.region === 'string' ? model.region : model.region?.name || 'Island network')}</div></div>
      <div class="gh-phone-app-grid">
        ${Object.entries(APPS).map(([id, app]) => `
          <button class="gh-phone-app" data-phone-action="app" data-id="${id}" type="button">
            <span class="gh-phone-icon gh-phone-tone-${app.color}">${icon(app.icon)}${id === 'messages' && unread ? `<span class="gh-phone-app-unread" aria-label="${unread} unread">${unread}</span>` : ''}</span>
            <span>${app.name}</span>
          </button>`).join('')}
      </div>
    </div>`;
  }

  function renderMessages() {
    const threads = model.messages || [];
    const thread = threads.find(item => String(item.id) === String(threadId));
    if (thread) {
      return `<div class="gh-phone-page gh-phone-conversation">
        <header class="gh-phone-thread-header"><button type="button" class="gh-phone-inline-back" data-phone-action="back" aria-label="Back to messages">‹</button><div><h2>${html(thread.title)}</h2><p>${html(thread.kind === 'Group' ? 'GROUP CHAT' : 'DIRECT MESSAGE')}</p></div></header>
        <div class="gh-phone-chat" aria-live="polite">
          ${(thread.entries || []).map(entry => {
            const own = entry.own || /^(you|guardian|eco guardian)$/i.test(entry.sender);
            return `<div class="gh-phone-bubble${own ? ' gh-phone-bubble-own' : ''}"><strong>${html(entry.sender)}</strong><p>${html(entry.text)}</p></div>`;
          }).join('')}
        </div>
        ${(thread.replies || []).length ? `<div class="gh-phone-replies">${thread.replies.map(reply => `<button class="gh-phone-button gh-phone-reply" type="button" data-phone-action="reply" data-id="${html(reply.id)}">${html(reply.text)}</button>`).join('')}</div>` : ''}
      </div>`;
    }
    const rows = threads.map(thread => {
      const latest = thread.entries?.at(-1);
      const initials = String(thread.title || '?').split(/\s+/).filter(word => /\w/.test(word)).slice(0, 2).map(word => word[0]).join('').toUpperCase();
      return `<button class="gh-phone-list-row${thread.unread ? ' gh-phone-thread-unread' : ''}" type="button" data-phone-action="thread" data-id="${html(thread.id)}">
        <span class="gh-phone-avatar ${thread.kind === 'Group' ? 'gh-phone-avatar-group' : ''}" aria-hidden="true">${html(initials)}</span>
        <span class="gh-phone-list-text"><strong>${html(thread.title)}</strong><span>${html(latest?.text || thread.kind || 'Conversation')}</span></span>
        ${thread.unread ? '<span class="gh-phone-unread-dot" aria-label="Unread"></span>' : '<span class="gh-phone-list-chevron" aria-hidden="true">›</span>'}
      </button>`;
    }).join('');
    return `<div class="gh-phone-page">${appHeader('messages', threads.length ? `${threads.length} conversation${threads.length === 1 ? '' : 's'}` : 'Island network')}<div class="gh-phone-scroll gh-phone-inbox">${rows || '<p class="gh-phone-empty">Your inbox is quiet.</p>'}</div></div>`;
  }

  function map(id) {
    return `<div class="gh-phone-map"><canvas width="300" height="216" data-phone-map="${id}" aria-label="Greenhaven island map. Use the stops listed below to set a destination."></canvas><span class="gh-phone-map-north" aria-hidden="true">▲ N</span></div>`;
  }

  function stops(action) {
    return (model.stops || []).map(stop => `<button class="gh-phone-stop${destination?.id === stop.id ? ' gh-phone-stop-selected' : ''}" type="button" data-phone-action="${action}" data-id="${html(stop.id)}" ${action === 'taxi-stop' ? `aria-pressed="${destination?.id === stop.id}"` : ''}>${html(stop.name)}</button>`).join('');
  }

  function renderTaxi() {
    const taxi = model.taxi;
    const active = taxi?.phase && !inactiveTaxi.has(taxi.phase);
    const status = taxi?.label || (taxi?.phase ? taxiLabels[taxi.phase] : '');
    const pickup = taxi?.pickup?.name || taxi?.pickupName;
    const stop = taxi?.stop?.name || taxi?.stopName;
    const routeDetail = [pickup && `Pickup · ${pickup}`, stop && `Drop-off · ${stop}`].filter(Boolean).join(' · ');
    const description = taxiMessage || (active ? routeDetail || 'Follow the cab’s progress on the map.' : 'Choose a stop or tap the map.');
    return `<div class="gh-phone-page">
      ${appHeader('taxi', 'Greenhaven dispatch')}
      <div class="gh-phone-scroll gh-phone-map-page">
        ${map('taxi')}
        <div class="gh-phone-taxi-info" aria-live="polite"><strong>${html(active ? status || 'Island taxi' : destinationName || status || 'Where to?')}</strong><p>${html(description)}</p></div>
        ${active ? '' : `<div class="gh-phone-stops">${stops('taxi-stop')}</div>`}
        ${active && taxi?.pickup && ['pickup', 'approach', 'boarding', 'waiting'].includes(taxi.phase) && callbacks.walkToPickup ? '<button class="gh-phone-button gh-phone-primary" type="button" data-phone-action="walk-pickup">Walk to pickup</button>' : ''}
        ${active && callbacks.cancelTaxi ? `<button class="gh-phone-button" type="button" data-phone-action="cancel-taxi">${taxi.phase === 'riding' ? 'Get out here' : 'Cancel ride'}</button>` : ''}
        ${active ? '' : `<button class="gh-phone-button gh-phone-primary" type="button" data-phone-action="call-taxi" ${destination ? '' : 'disabled'}>Call a cab</button>`}
      </div>
    </div>`;
  }

  function renderAtlas() {
    return `<div class="gh-phone-page">
      ${appHeader('atlas', 'The island of Greenhaven')}
      <div class="gh-phone-scroll gh-phone-map-page">${map('atlas')}
        <div class="gh-phone-map-legend"><span><i class="gh-phone-legend-you"></i>You</span><span><i class="gh-phone-legend-pin"></i>Waypoint</span></div>
        <p class="gh-phone-map-help">Tap the map or a stop to set a waypoint.</p>
        <div class="gh-phone-stops">${stops('atlas-stop')}</div>
        ${model.waypoint ? '<button class="gh-phone-button" type="button" data-phone-action="clear-waypoint">Clear waypoint</button>' : ''}
      </div>
    </div>`;
  }

  function renderJournal() {
    const quests = model.quests || [];
    const done = quests.filter(quest => /^(done|complete|tested|restored|finished)$/i.test(quest.status)).length;
    return `<div class="gh-phone-page">
      ${appHeader('journal', quests.length ? `${done} of ${quests.length} logged projects complete` : 'Your field notes')}
      <div class="gh-phone-scroll gh-phone-card-list">
        ${quests.map(quest => `<article class="gh-phone-card"><div><strong>${html(quest.title)}</strong>${quest.status ? `<span>${html(quest.status)}</span>` : ''}</div>${quest.description ? `<p>${html(quest.description)}</p>` : ''}</article>`).join('') || '<p class="gh-phone-empty">New field notes appear as you explore.</p>'}
        ${callbacks.openPanel ? '<button class="gh-phone-button" type="button" data-phone-action="panel" data-id="journal">Open Field Journal</button>' : ''}
      </div>
    </div>`;
  }

  function renderPack() {
    const items = (model.inventory || []).filter(item => item.quantity == null || item.quantity > 0);
    return `<div class="gh-phone-page">
      ${appHeader('pack', items.length ? `${items.length} item type${items.length === 1 ? '' : 's'} carried` : 'Your field equipment')}
      <div class="gh-phone-scroll gh-phone-card-list">${items.map(item => `<article class="gh-phone-card gh-phone-inventory-card"><span class="gh-phone-icon gh-phone-tone-sand">${icon(item.icon || 'pack')}</span><div><strong>${html(item.name)}${item.quantity == null ? '' : ` × ${html(item.quantity)}`}</strong>${item.description ? `<p>${html(item.description)}</p>` : ''}</div></article>`).join('') || '<p class="gh-phone-empty">Your pack is empty. Talk to a resident about local supplies.</p>'}</div>
    </div>`;
  }

  function listPhotos() {
    const external = (model.photos || []).map((photo, index) => typeof photo === 'string' ? { id: `external-${index}`, src: photo } : photo);
    return [...photos.filter(local => !external.some(photo => photo.src === local.src)), ...external];
  }

  function photoSource(value) {
    return typeof value === 'string' && /^(data:image\/(?:png|jpeg|webp);base64,|blob:)/i.test(value) ? value : '';
  }

  function renderCamera() {
    const images = listPhotos();
    const current = images.find(photo => String(photo.id) === String(activePhotoId));
    if (current && photoSource(current.src)) {
      return `<div class="gh-phone-page">${appHeader('camera', 'Photo roll')}<div class="gh-phone-scroll gh-phone-camera-page"><img class="gh-phone-full-photo" src="${html(current.src)}" alt="${html(current.title || 'Greenhaven photo')}"><p>${html(current.title || 'Greenhaven')}</p><button class="gh-phone-button" type="button" data-phone-action="back">Back to camera</button></div></div>`;
    }
    return `<div class="gh-phone-page">${appHeader('camera', 'Field camera')}
      <div class="gh-phone-scroll gh-phone-camera-page">
        <div class="gh-phone-viewfinder${enteringPhoto ? ' gh-phone-camera-flash' : ''}"><canvas width="256" height="148" aria-hidden="true" data-phone-camera></canvas><span aria-hidden="true">+</span></div>
        <button class="gh-phone-button gh-phone-shutter" type="button" data-phone-action="capture" ${callbacks.capture ? '' : 'disabled'} aria-label="Take photo"><i aria-hidden="true"></i></button>
        <div class="gh-phone-photo-label">${images.length ? `Photo roll · ${images.length}` : 'No photos yet'}</div>
        ${images.length ? `<div class="gh-phone-photo-roll">${images.filter(photo => photoSource(photo.src)).map(photo => `<button type="button" data-phone-action="photo" data-id="${html(photo.id)}" aria-label="Open ${html(photo.title || 'Greenhaven photo')}"><img src="${html(photo.src)}" alt=""></button>`).join('')}</div>` : ''}
      </div></div>`;
  }

  const renderers = { home: renderHome, messages: renderMessages, taxi: renderTaxi, atlas: renderAtlas, journal: renderJournal, pack: renderPack, camera: renderCamera };

  function paintMap() {
    const canvas = screen.querySelector('[data-phone-map]');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    ctx.imageSmoothingEnabled = false;
    callbacks.drawMap?.(ctx, width, height);
    if (!callbacks.worldPoint) return;
    const marker = (point, fill) => {
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
      const position = callbacks.worldPoint(point, width, height);
      if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.y)) return;
      const x = Math.round(position.x);
      const y = Math.round(position.y);
      ctx.fillStyle = '#223a31';
      ctx.fillRect(x - 4, y - 9, 9, 8);
      ctx.fillRect(x - 2, y - 2, 5, 4);
      ctx.fillStyle = fill;
      ctx.fillRect(x - 3, y - 8, 7, 6);
      ctx.fillRect(x, y - 2, 1, 3);
      ctx.fillStyle = '#fff0be';
      ctx.fillRect(x - 1, y - 6, 3, 2);
    };
    if (canvas.dataset.phoneMap === 'taxi') {
      marker(model.taxi?.pickup, '#9ed49a');
      marker(destination || model.taxi?.stop, '#f3be67');
    } else {
      marker(model.waypoint, '#f3a65e');
    }
  }

  function paintCamera() {
    const canvas = screen.querySelector('[data-phone-camera]');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const preview = callbacks.cameraPreview?.();
    const source = preview || model.cameraPreview;
    if (source instanceof HTMLCanvasElement || source instanceof HTMLImageElement) {
      const scale = Math.max(canvas.width / source.width, canvas.height / source.height);
      const width = source.width * scale;
      const height = source.height * scale;
      ctx.drawImage(source, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    } else {
      ctx.fillStyle = '#264339';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      callbacks.drawMap?.(ctx, canvas.width, canvas.height);
    }
  }

  function refresh({ focus = false, scrollToLatest = false } = {}) {
    model = callbacks.getModel?.() || {};
    const currentPhase = model.taxi?.phase;
    if (currentPhase !== taxiPhase && inactiveTaxi.has(currentPhase)) {
      destination = undefined;
      destinationName = '';
      taxiMessage = '';
    }
    taxiPhase = currentPhase;
    dot.hidden = !(model.messages || []).some(thread => thread.unread);
    const readout = String(model.clock || '08:00');
    if (clock.textContent !== readout) clock.textContent = readout;
    if (!opened) return;
    const nextContent = renderers[route]();
    if (lastContent !== nextContent) {
      const scrollNode = screen.querySelector('.gh-phone-scroll, .gh-phone-chat');
      const scrollTop = scrollNode?.scrollTop || 0;
      const focused = document.activeElement;
      const previousAction = screen.contains(focused) ? focused.dataset.phoneAction : undefined;
      const previousId = screen.contains(focused) ? focused.dataset.id : undefined;
      screen.innerHTML = nextContent;
      screen.dataset.app = route;
      lastContent = nextContent;
      const nextScroll = screen.querySelector('.gh-phone-scroll, .gh-phone-chat');
      if (nextScroll) nextScroll.scrollTop = scrollToLatest ? nextScroll.scrollHeight : scrollTop;
      if (focus) {
        const control = screen.querySelector('button:not(:disabled)');
        (control || body.querySelector('[data-phone-action="home"]')).focus({ preventScroll: true });
      } else if (previousAction) {
        Array.from(screen.querySelectorAll('button')).find(button => button.dataset.phoneAction === previousAction && button.dataset.id === previousId)?.focus({ preventScroll: true });
      }
    }
    paintMap();
    paintCamera();
  }

  function go(app, options = {}) {
    if (!renderers[app]) return;
    route = app;
    if (app !== 'messages') threadId = undefined;
    if (app !== 'camera') activePhotoId = null;
    lastContent = '';
    screen.querySelector('.gh-phone-scroll, .gh-phone-chat')?.scrollTo(0, 0);
    refresh(options);
  }

  function open(app = 'home') {
    if (!opened) {
      previousFocus = document.activeElement;
      opened = true;
      handset.classList.add('gh-phone-open');
      body.inert = false;
      peeker.setAttribute('aria-expanded', 'true');
      peeker.setAttribute('aria-label', 'Put phone away');
      callbacks.onToggle?.(true);
      callbacks.sound?.('phone-open');
    }
    go(renderers[app] ? app : 'home', { focus: true });
  }

  function close() {
    if (!opened) return;
    opened = false;
    handset.classList.remove('gh-phone-open');
    body.inert = true;
    peeker.setAttribute('aria-expanded', 'false');
    peeker.setAttribute('aria-label', 'Open phone');
    if (host.contains(document.activeElement)) {
      const focus = previousFocus?.isConnected && !body.contains(previousFocus) && previousFocus !== document.body ? previousFocus : peeker;
      focus.focus({ preventScroll: true });
    }
    callbacks.onToggle?.(false);
    callbacks.sound?.('phone-close');
  }

  function toggle() {
    if (opened) close();
    else open();
  }

  function back() {
    if (route === 'messages' && threadId) {
      threadId = undefined;
      go('messages', { focus: true });
    } else if (route === 'camera' && activePhotoId) {
      activePhotoId = null;
      go('camera', { focus: true });
    } else if (route === 'home') {
      close();
    } else {
      go('home', { focus: true });
    }
  }

  function selectDestination(point, name) {
    destination = point;
    destinationName = name || point?.name || 'Pinned destination';
    taxiMessage = '';
    refresh();
  }

  function chooseMapPoint(event, canvas) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
    const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
    const point = callbacks.mapPoint?.(x, y, canvas.width, canvas.height);
    if (!point) return;
    callbacks.sound?.('ui');
    if (canvas.dataset.phoneMap === 'taxi') {
      if (model.taxi?.phase && !inactiveTaxi.has(model.taxi.phase)) return;
      selectDestination(point);
    } else {
      callbacks.setWaypoint?.(point);
      refresh();
    }
  }

  async function capture() {
    if (!callbacks.capture) return;
    const image = await callbacks.capture();
    if (image) {
      const photo = typeof image === 'string' ? { id: `shot-${Date.now()}`, src: image } : image;
      if (photoSource(photo.src)) {
        photos = [photo, ...photos].slice(0, 12);
        enteringPhoto = true;
        refresh();
        window.setTimeout(() => {
          enteringPhoto = false;
          screen.querySelector('.gh-phone-camera-flash')?.classList.remove('gh-phone-camera-flash');
        }, 250);
      }
    }
  }

  host.addEventListener('click', async event => {
    const canvas = event.target.closest('canvas[data-phone-map]');
    if (canvas) {
      chooseMapPoint(event, canvas);
      return;
    }
    const button = event.target.closest('button[data-phone-action]');
    if (!button || !host.contains(button) || button.disabled) return;
    const { phoneAction: action, id } = button.dataset;
    const stop = () => (model.stops || []).find(item => String(item.id) === String(id));
    if (action !== 'toggle' && action !== 'close') callbacks.sound?.('ui');
    switch (action) {
      case 'toggle': toggle(); break;
      case 'close': close(); break;
      case 'home': go('home', { focus: true }); break;
      case 'back': back(); break;
      case 'app': go(id, { focus: true }); break;
      case 'thread': {
        threadId = id;
        callbacks.markRead?.(id);
        go('messages', { focus: true, scrollToLatest: true });
        break;
      }
      case 'reply':
        callbacks.reply?.(threadId, id);
        refresh({ scrollToLatest: true });
        break;
      case 'atlas-stop': if (stop()) { callbacks.setWaypoint?.(stop()); refresh(); } break;
      case 'taxi-stop': if (stop()) selectDestination(stop()); break;
      case 'clear-waypoint': callbacks.setWaypoint?.(null); refresh(); break;
      case 'call-taxi': {
        if (!destination || !callbacks.callTaxi) break;
        taxiMessage = '';
        try {
          const result = await callbacks.callTaxi(destination);
          taxiMessage = typeof result === 'string' ? result : result?.message || '';
        } catch {
          taxiMessage = 'Dispatch is unavailable. Try again in a moment.';
        }
        refresh();
        break;
      }
      case 'walk-pickup': callbacks.walkToPickup?.(); break;
      case 'cancel-taxi': callbacks.cancelTaxi?.(); taxiMessage = ''; refresh(); break;
      case 'panel': close(); callbacks.openPanel?.(id); break;
      case 'capture': await capture(); break;
      case 'photo': activePhotoId = id; go('camera', { focus: true }); break;
    }
  });
  function reset() {
    close();
    route = 'home';
    threadId = undefined;
    destination = undefined;
    destinationName = '';
    taxiMessage = '';
    taxiPhase = undefined;
    photos = [];
    activePhotoId = null;
    refresh();
  }

  refresh();
  return { open, close, toggle, refresh, reset, isOpen: () => opened };
}
