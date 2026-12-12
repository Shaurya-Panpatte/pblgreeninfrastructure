import { districtPlaces, projectGuide } from './guidance.js';
import { AGREEMENT_EFFECTS, CONSULTATIONS, REACTIONS } from './consultations.js';
import { REGIONS, OBJECTS, SPAWN, WORLD_WIDTH, WORLD_HEIGHT, isWalkable, terrainAt, routePath, drawWorld, drawAtlas, atlasPoint, worldPoint, districtAt, fromOriginalMap, hitsObject, interactionTop, drawInteractionOutline, createTraffic, advanceTraffic, trafficBlocks } from './world.js';
import { drawCharacter } from './sprites.js';
import { PEOPLE, PROJECTS, THREADS, ENCYCLOPEDIA, FINALE, ENDINGS, residentOutcome } from './content.js';
import { METRICS, REGION_IDS, WORK, projectLimits, createProgress, applyAction, getStats, computeEnding, metroCrewOrder } from './engine.js';
import { openRoof, openFinale, stormSummary } from './challenges.js';
import { mountPhone } from './phone.js';
import { ranked } from './ranked-client.js';
import { createAudio } from './audio.js';

const $ = id => document.getElementById(id);
const stage = $('stage');
const canvas = $('world');
const ctx = canvas.getContext('2d', {alpha:false});
const dialogueMount = $('dialogue-mount');
const projectMount = $('project-mount');
const panelMount = $('panel-mount');
const guestKey = 'ecoquest-greenhaven-2026-guest';
const settingsKey = 'ecoquest-greenhaven-2026-settings';
const easeMotion = matchMedia('(prefers-reduced-motion: reduce)');
const defaultSettings = {music:.58,effects:.72,mute:false,typewriter:true,reduced:easeMotion.matches};
const point = (x,y) => ({x,y});
const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const byRegion = Object.fromEntries(REGIONS.map(region => [region.id,region]));
const byObject = Object.fromEntries(OBJECTS.map(object => [object.id,object]));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
})[char]);
function readStorage(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeStorage(key,value) {
  try { localStorage.setItem(key,JSON.stringify(value)); } catch { /* Private sessions can still play. */ }
}

const pixelIcons = {
  leaf:['00000111','00011111','00111110','01111100','01111000','01110000','11000000','10000000'],
  drop:['00011000','00011000','00111100','01111110','01111110','11011111','01111110','00111100'],
  wind:['00001100','00010010','11111100','00000000','11111110','00000001','00100010','00011100'],
  sun:['10010010','01000010','00011000','10111101','00111100','00011000','01000010','10010001'],
  pin:['00111100','01111110','11011011','11111111','01111110','00111100','00011000','00011000'],
  play:['01100000','01110000','01111000','01111100','01111100','01111000','01110000','01100000'],
  map:['11001101','10110011','10101001','10101001','10101001','10101001','11001101','10001011'],
  menu:['00000000','11111111','11111111','00000000','11111111','11111111','00000000','00000000'],
  sound:['00010001','00110010','01110001','11110101','11110101','01110001','00110010','00010001'],
  muted:['00010000','00110101','01110010','11110101','11110000','01110000','00110000','00010000'],
  help:['00111100','01100110','00000110','00001100','00011000','00011000','00000000','00011000'],
  book:['01111110','11000010','11011010','11000010','11011010','11000010','11111110','01111110'],
  award:['11111111','10111101','01111110','00111100','00011000','00011000','00111100','01111110'],
  arrow:['00000000','00001000','00001100','11111110','11111110','00001100','00001000','00000000'],
  gear:['00111100','01100110','11011011','10100101','10100101','11011011','01100110','00111100'],
  star:['00011000','00011000','11111111','01111110','00111100','00111100','01100110','01000010'],
};
const iconCache = {};
function icon(name) {
  if (!iconCache[name]) {
    const shape = pixelIcons[name] || pixelIcons.leaf;
    const paths = shape.flatMap((row,y) => [...row].map((v,x) => v === '1' ? 'M'+x+' '+y+'h1v1h-1z' : '')).join('');
    iconCache[name] = '<svg class="icon" aria-hidden="true" viewBox="0 0 8 8"><path fill="currentColor" d="'+paths+'"/></svg>';
  }
  return iconCache[name];
}
for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon);
const button = (label,action,{style='',glyph='',extra=''}={}) =>
  '<button type="button" class="game-button '+style+'" data-ui="'+action+'" '+extra+'>'+(glyph ? icon(glyph) : '')+escape(label)+'</button>';

const settings = {...defaultSettings,...readStorage(settingsKey)};
const {activate:activateAudio,sound,refresh:refreshAudio} = createAudio(() => settings);
document.addEventListener('pointerdown',activateAudio,{passive:true});
document.addEventListener('keydown',activateAudio);
function refreshSettings() {
  document.body.classList.toggle('no-motion',Boolean(settings.reduced));
  $('sound-label').textContent = settings.mute ? 'Sound off' : 'Sound on';
  $('sound-button').querySelector('[data-icon]').innerHTML = icon(settings.mute ? 'muted' : 'sound');
  $('sound-button').setAttribute('aria-pressed',String(settings.mute));
  refreshAudio();
  writeStorage(settingsKey,settings);
}
refreshSettings();

function newLocal() {
  return {layout:2,player:{...SPAWN,facing:'down'},seconds:0,seen:{},tours:{},read:{},replies:{},waypoint:null,photos:[]};
}
let local = newLocal();
let progress = createProgress();
let mode = 'title';
let session = null;
let activeRun = null;
let runningAction = false;
let actionQueue = Promise.resolve();
let panel = '';
let closeProject = null;
let dialogue = null;
let workDock = false;
let visualTest = null;
let guide = null;
let taxi = null;
let walkingPath = [];
let pendingObject = null;
let walkingTarget = null;
let targetFlash = null;
let regionId = 'urban';
let lastRegion = '';
let districtName = 'Urban City';
let traffic = createTraffic();
let sceneState = {};
let interaction = null;
let hover = null;
let shownAction = '';
let toastTimer;
let saveTimer = 0;
let lastTick = 0;
let footstep = 0;
let hudLast = 0;
let previousFocus;
let selectedBoard = 'overall';
let particles = [];
let carriedTool = null;
const pressed = new Set();
const actorPositions = {};
const camera = {x:0,y:0,w:416,h:246};
const player = {...SPAWN,facing:'down',walking:false};
const preferFast = () => settings.reduced ? .32 : 1;
const inGame = () => mode === 'play';
const halted = () => Boolean(panel || dialogue || workDock || closeProject || visualTest || phone.isOpen());
const objectPoint = obj => actorPositions[obj.id] || obj;
const objectLabel = obj => obj.id==='coast-7' && progress.agreements.coast==='dunes' ? 'Old Boat Lane' : obj.label;
const lookupLead = region => byObject[region === 'metro' && byObject['mayor-metro'] ? 'mayor-metro' : PROJECTS[region]?.lead];
const personFor = obj => PEOPLE[obj.person || obj.id];
const heardIn = region => progress.consultations?.[region] || [];
const voicesIn = region => Object.keys(CONSULTATIONS[region] || {});
const missingVoices = region => voicesIn(region).filter(id=>!heardIn(region).includes(id));
const residentIn = (region,id) => OBJECTS.find(obj=>obj.region===region && (obj.person||obj.id)===id);
const labels = $('world-labels');
const labelNodes = new Map();
const resultCount = () => REGION_IDS.filter(id => progress.results[id]).length;
const sampleRegion = pos => REGIONS.reduce((nearest,item) => distance(pos,item) < distance(pos,nearest) ? item : nearest).id;
const walkKeys = {KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};

function save() {
  if (!inGame()) return;
  local.player = {x:player.x,y:player.y,facing:player.facing};
  if (activeRun) writeStorage('ecoquest-ranked-local-'+activeRun.id,local);
  else writeStorage(guestKey,{local,progress});
  $('save-status').textContent = activeRun ? 'Ranked · server save' : 'Guest · saved locally';
}
function toast(message) {
  if (!message) return;
  const element = $('toast');
  clearTimeout(toastTimer);
  element.textContent = message;
  element.hidden = false;
  toastTimer = setTimeout(() => element.hidden = true,4000);
}
function updateProgress(next) {
  progress = next;
  save();
  updateHud(true);
  phone.refresh();
}
function doAction(event,quiet=false) {
  const perform = async () => {
    const probe = applyAction(progress,event);
    if (!probe.ok) {
      if (!quiet) {toast(probe.error);sound('error');}
      return null;
    }
    try {
      if (activeRun) {
        const received = await ranked.action(activeRun.id,event);
        activeRun = received.run || {...activeRun,progress:received.progress};
        session = {...session,run:activeRun};
        updateProgress(received.progress || activeRun.progress);
        return {progress,result:received.result || probe.result,submission:received.submission};
      }
      updateProgress(probe.progress);
      return probe;
    } catch (error) {
      toast(error.message);
      sound('error');
      return null;
    }
  };
  const result = actionQueue.then(perform,perform);
  actionQueue = result.catch(() => {});
  return result;
}

function metricMarkup(stats) {
  return METRICS.map(({id,name,icon:glyph,color}) =>
    '<div class="metric" style="--metric:'+color+';--percentage:'+stats[id]+'%" title="'+name+' · '+stats[id]+' / 100"><strong>'+icon(glyph)+'<span>'+stats[id]+'</span></strong><small>'+name+'</small><b></b></div>').join('');
}
function updateHud(force=false) {
  if (!inGame()) return;
  const selected = sampleRegion(player);
  if (regionId !== selected) { regionId = selected;force=true; }
  const district = districtAt(player);
  if(districtName!==district.name) {districtName=district.name;force=true;}
  if (!force && performance.now()-hudLast < 200) return;
  hudLast = performance.now();
  if (force || regionId !== lastRegion) {
    lastRegion = regionId;
    $('location').innerHTML = icon('pin')+'<span><strong>'+escape(districtName)+'</strong><small>GREENHAVEN · DAY '+(1+Math.floor(local.seconds/720))+'</small></span>';
    $('metrics').innerHTML = metricMarkup(getStats(progress));
    $('footer-status').textContent = districtName;
  }
  const count = resultCount();
  const project = PROJECTS[regionId];
  let headline;
  let desc;
  if (progress.finale) {
    headline = ENDINGS[computeEnding(progress)].title; desc = 'Game complete. Explore the island or read your journal.';
  } else if (count === 6) {
    headline = 'Storm over Greenhaven'; desc = 'Go to the Storm Response Station at the south end of Eco Metropolis.';
  } else if (guide) {
    headline = 'Follow '+personFor(guide.actor).name; desc = 'Your guide will wait if you fall behind.';
  } else if (progress.results[regionId]) {
    headline = count+' of 6 projects tested'; desc = progress.sides[regionId] ? 'Choose another district on the map.' : 'Do an extra job or visit another district.';
  } else if (progress.agreements[regionId]) {
    headline = projectGuide(regionId,progress.agreements[regionId]).goal;
    desc = fieldTask(regionId).text;
  } else if (regionId==='urban' && !local.seen.mayor && !local.seen.flora) {
    headline = 'Meet Mayor Green'; desc = 'Mayor Green is near Nia’s School Crossing.';
  } else {
    const remaining=missingVoices(regionId);
    headline=remaining.length?'Talk to '+PEOPLE[remaining[0]].name:'Return to '+PEOPLE[project.lead].name;
    desc=remaining.length?'Talked to '+heardIn(regionId).length+' of '+voicesIn(regionId).length+' people. '+project.problem:'Choose a plan with '+PEOPLE[project.lead].name+'.';
  }
  const target=regionalProjectStep();
  const guideRegion=count===6?'finale':regionId;
  const markerButton=target?'<button class="text-button" type="button" data-ui="go-to-'+escape(target.id)+'">'+icon('pin')+' Mark next stop</button>':'';
  const objective = '<div class="kicker">'+icon('book')+'Current objective</div><strong>'+escape(headline)+'</strong><p>'+escape(desc)+'</p>'+
    '<div class="objective-actions"><button class="text-button" type="button" data-ui="guide-'+guideRegion+'">Show steps</button>'+markerButton+'</div>';
  if ($('objective').innerHTML !== objective) $('objective').innerHTML = objective;
  $('quick-waypoint').hidden=!local.waypoint || distance(player,local.waypoint)<15 || taxi?.phase==='riding';
  updateTravel();
}

function renderTitle() {
  mode = 'title';
  stage.classList.add('title-mode');
  resetLabels();
  $('hud').hidden = true;
  $('phone-mount').hidden = true;
  $('menu-label').textContent = 'Menu';
  $('footer-status').textContent = 'Greenhaven Island';
  $('save-status').textContent = 'Guest game';
  const guest = readStorage(guestKey);
  $('title-view').innerHTML =
    '<div class="title-copy"><div class="title-eyebrow">Welcome to Greenhaven</div><h1>Eco Quest</h1><h2>The Green Frontier</h2><p>Solve six environmental problems and protect Greenhaven from a storm.</p><div class="title-actions">'+
    (guest ? button('Continue','continue',{style:'primary',glyph:'play'})+button('New Game','new',{style:'subtle'}) : button('New Game','new',{style:'primary',glyph:'play'}))+
    button('Ranked Play','ranked',{style:'subtle',glyph:'award'})+'</div><div class="title-secondary">'+
    '<button type="button" data-ui="how">'+icon('help')+' How to Play</button><button type="button" data-ui="settings">'+icon('gear')+' Settings</button><button type="button" data-ui="credits">Credits</button></div></div>'+
    '<div class="title-credit">'+icon('pin')+' GREENHAVEN ISLAND</div>';
}
function startGame(state, run=null) {
  closePanel();
  stopDialogue();
  closeWorkshop();
  phone.close();
  phone.reset?.();
  taxi=null; guide=null; visualTest=null; particles=[];carriedTool=null;
  traffic=createTraffic(); resetLabels();
  for (const id of Object.keys(actorPositions)) delete actorPositions[id];
  walkingPath=[];walkingTarget=null;pendingObject=null;targetFlash=null;
  lastRegion='';
  activeRun = run;
  progress = run?.progress || state?.progress || createProgress();
  const savedLocal=state?.local || (run ? readStorage('ecoquest-ranked-local-'+run.id) : null);
  local = {...newLocal(),...savedLocal};
  if(savedLocal && savedLocal.layout!==2) {
    local.player={...local.player,...fromOriginalMap(local.player)};
    if(local.waypoint) local.waypoint=fromOriginalMap(local.waypoint);
  }
  const origin = isWalkable(local.player.x,local.player.y) ? local.player : SPAWN;
  Object.assign(player,origin,{facing:local.player.facing || 'down',walking:false});
  mode = 'play';
  regionId=sampleRegion(player);
  stage.classList.remove('title-mode');
  $('title-view').replaceChildren();
  $('hud').hidden=false;
  $('phone-mount').hidden=false;
  $('menu-label').textContent='Pause';
  resize(true);
  updateHud(true);
  save();
  phone.refresh();
  if (progress.finale) showEnding();
  else if (!savedLocal && !Object.keys(progress.agreements).length) openPanel('intro');
}
function leaveGame() {
  save();
  closePanel();
  stopDialogue();
  closeWorkshop();
  phone.close();
  pressed.clear();
  activeRun=null;
  renderTitle();
}

function fieldTask(region) {
  const agreement=progress.agreements[region];
  const instructions=projectGuide(region,agreement);
  const plan=progress.plans[region] || {};
  const remaining=instructions.steps.filter(item=>item.value && plan[item.id]!==item.value);
  const limit=projectLimits[region];
  if (region==='urban') return {object:byObject['site-urban'],text:'Open the Roof Workshop by Nia’s School Crossing.'};
  if (remaining.length && !(limit && Object.keys(plan).length>=limit)) {
    const next=remaining[0];
    return {object:byObject[next.id],text:next.text};
  }
  const station=byObject['site-'+region];
  if (remaining.length) {
    const changed=Object.keys(plan).find(id=>!instructions.steps.some(step=>step.id===id && step.value===plan[id]));
    return {object:byObject[changed] || station,
      text:'All supplies are in use. Open Show steps to check the plan. Remove or replace work at a marked spot to make changes.'};
  }
  return {object:station,text:'Return to the '+station.label+' and run the test.'};
}

function regionalProjectStep() {
  if (guide) return null;
  if (resultCount() === 6) return progress.finale ? null : byObject['site-finale'];
  if (progress.results[regionId]) return progress.sides[regionId] ? null : byObject['side-'+regionId];
  if (regionId==='urban' && !local.seen.mayor && !local.seen.flora) return byObject.mayor;
  if (!progress.agreements[regionId]) {
    return residentIn(regionId,missingVoices(regionId)[0]) || lookupLead(regionId);
  }
  return fieldTask(regionId).object;
}
function isAvailable(object) {
  return object.kind !== 'work' || Boolean(progress.agreements[object.region]);
}
function targetAt(pointer) {
  if(taxi?.phase==='boarding' && Math.abs(pointer.x-taxi.pickup.x)<19 && pointer.y>taxi.pickup.y-22 && pointer.y<taxi.pickup.y+6) {
    return {id:'taxi-boarding',kind:'taxi',...taxi.pickup,label:'Board taxi'};
  }
  const time=settings.reduced?lastTick*.35:lastTick;
  const flag=OBJECTS.find(obj=>obj.kind==='work' && progress.agreements[obj.region] &&
    !progress.results[obj.region] && distance(player,obj)<145 &&
    Math.abs(pointer.x-obj.x)<3 && Math.abs(pointer.y-(obj.y-12))<3);
  if(flag) return flag;
  let selected=null;
  for(const obj of OBJECTS) {
    if(!isAvailable(obj)) continue;
    if(hitsObject(obj,pointer,sceneState,time) &&
      (!selected || objectPoint(obj).y>objectPoint(selected).y)) selected=obj;
  }
  return selected;
}
function nearestObject() {
  if (taxi?.phase === 'boarding' && distance(player,taxi.pickup) < 25) return {id:'taxi-boarding',kind:'taxi',...taxi.pickup,label:'Board taxi'};
  return OBJECTS.filter(obj=>isAvailable(obj)&&obj.id!==guide?.actor.id).reduce((best,obj) => {
    const gap = distance(player,objectPoint(obj));
    return gap < (best ? distance(player,objectPoint(best)) : 25) ? obj : best;
  },null);
}
function resize(snap=false) {
  if (!inGame()) return;
  const {width,height} = canvas.getBoundingClientRect();
  const ratio=width/Math.max(1,height);
  const viewW=ratio<.85 ? 285 : ratio<1.4 ? 365 : 432;
  const viewH=clamp(Math.round(viewW/ratio),205,535);
  if (canvas.width!==viewW || canvas.height!==viewH) {
    canvas.width=viewW;canvas.height=viewH;ctx.imageSmoothingEnabled=false;snap=true;
  }
  camera.w=viewW;camera.h=viewH;
  if (snap) {
    camera.x=clamp(player.x-camera.w*.50,0,WORLD_WIDTH-camera.w);
    camera.y=clamp(player.y-camera.h*.52,0,WORLD_HEIGHT-camera.h);
  }
}
new ResizeObserver(() => resize()).observe(stage);

function screenPoint(event) {
  const bound=canvas.getBoundingClientRect();
  return {x:Math.round(camera.x)+(event.clientX-bound.left)*camera.w/bound.width,y:Math.round(camera.y)+(event.clientY-bound.top)*camera.h/bound.height};
}
function walkTo(to,object=null) {
  if (taxi?.phase === 'riding') return;
  if (object && object.id===guide?.actor.id) object=null;
  let destination=to;
  if (object && distance(player,to)<26) { interact(object);return; }
  if (!object && !isWalkable(to.x,to.y)) {
    const near=routePath(player,to);
    if (!near.length || distance(near.at(-1),to)>38) return;
    destination=near.at(-1);
  }
  const path=routePath(player,destination);
  if (!path.length) { toast('Follow a path around this spot.'); return; }
  pendingObject=object;walkingTarget=destination;
  walkingPath=path.filter((step,index) => index>0 || distance(player,step)>2);
  targetFlash={...destination,time:performance.now(),object};
}
canvas.addEventListener('pointermove',event => {
  hover=inGame() && !halted() ? targetAt(screenPoint(event)) : null;
  canvas.style.cursor=hover ? 'pointer' : 'crosshair';
});
canvas.addEventListener('pointerleave',() => hover=null);
canvas.addEventListener('click',event => {
  if (!inGame() || halted()) return;
  const pos=screenPoint(event);
  const object=targetAt(pos);
  walkTo(object ? objectPoint(object) : pos,object);
});
function stopWalking() {
  walkingPath=[];pendingObject=null;walkingTarget=null;player.walking=false;
}
function walkStep(actor, destination, maximum) {
  const gap=distance(actor,destination);
  if (gap<.01) return true;
  const dx=destination.x-actor.x,dy=destination.y-actor.y;
  actor.facing=Math.abs(dx)>Math.abs(dy) ? dx<0?'left':'right' : dy<0?'up':'down';
  const fraction=Math.min(1,maximum/gap);
  actor.x+=dx*fraction;actor.y+=dy*fraction;
  return fraction===1;
}
function canStep(x,y) {
  return isWalkable(x,y) && (!trafficBlocks(traffic,x,y) || trafficBlocks(traffic,player.x,player.y));
}
function movePlayer(delta) {
  player.walking=false;
  if (halted() || taxi?.phase === 'riding') return;
  const dx=Number(pressed.has('right'))-Number(pressed.has('left'));
  const dy=Number(pressed.has('down'))-Number(pressed.has('up'));
  if (dx || dy) {
    stopWalking();
    const advance=delta*112/Math.hypot(dx,dy),x=player.x+dx*advance,y=player.y+dy*advance;
    if (canStep(x,player.y)) {player.x=x;player.walking=true;}
    if (canStep(player.x,y)) {player.y=y;player.walking=true;}
    player.facing=dx ? dx<0?'left':'right' : dy<0?'up':'down';
  } else if (walkingPath.length) {
    const target=walkingPath[0];
    const step={...player};
    const arrived=walkStep(step,target,delta*118);
    if (canStep(step.x,step.y)) {
      Object.assign(player,step,{walking:true});
      if(arrived) walkingPath.shift();
    }
  }
  if (pendingObject && (distance(player,objectPoint(pendingObject))<24 || !walkingPath.length)) {
    const object=pendingObject;
    stopWalking();
    if (distance(player,objectPoint(object))<30) interact(object);
    else toast('Get closer to interact.');
  }
  if (player.walking) {
    footstep+=delta;
    if (footstep>.24) {
      footstep=0;
      const terrain=String(terrainAt(player.x,player.y));
      sound(/road|pav|bridge/.test(terrain)?'road':/sand|beach/.test(terrain)?'sand':'step');
    }
  }
}

function updateActors(time,delta) {
  for (const obj of OBJECTS) {
    if (obj.kind !== 'npc' || obj.id === guide?.actor.id) continue;
    if (!obj.routine?.length || dialogue?.resident === (obj.person || obj.id)) continue;
    const offset=obj.x%17;
    const cycle=(time/1000+offset)%15;
    const target=obj.routine[cycle>=10 ? Math.min(2,obj.routine.length-1) : cycle>=5 ? 1 : 0] || obj.routine[0];
    const state=actorPositions[obj.id] ||= {...obj,facing:'down',walking:false};
    state.walking=distance(state,{x:target[0],y:target[1]})>1 && isWalkable(target[0],target[1]);
    if (state.walking) walkStep(state,{x:target[0],y:target[1]},delta*15);
  }
  if (!guide || halted()) return;
  const state=actorPositions[guide.actor.id];
  state.walking=false;
  if (!guide.path.length) {
    if (distance(player,state)<37) {
      const actor=guide.actor;
      const speaker=actor.person || actor.id;
      local.tours[actor.id]=true;
      guide=null;
      save();
      updateHud(true);
      say(speaker,personFor(actor).tour.at(-1),() => showProjectProposal(actor));
    }
    return;
  }
  if (distance(player,state)>54) return;
  state.walking=true;
  if (walkStep(state,guide.path[0],delta*58)) guide.path.shift();
}
function beginTour(actor) {
  const site=byObject['site-'+actor.region];
  const current = {...objectPoint(actor)};
  const clearance=site && {x:site.x-19,y:site.y+9};
  const destination=clearance && isWalkable(clearance.x,clearance.y) ? clearance : site || actor;
  const path=routePath(current,destination);
  if (path.length<2 || distance(current,destination)<13) {
    local.tours[actor.id]=true;
    say(actor.person||actor.id,[personFor(actor).tour.at(-1)],() => showProjectProposal(actor));
    return;
  }
  actorPositions[actor.id]={...current,walking:false};
  guide={actor,path:path.slice(1)};
  stopDialogue();
  toast('Follow '+personFor(actor).name+' to the work site.');
  updateHud(true);
}

function lineArray(lines) { return (Array.isArray(lines) ? lines : [lines]).filter(Boolean); }
function stopDialogue() {
  dialogue=null;workDock=false;dialogueMount.replaceChildren();
}
function drawPortrait(target,speaker) {
  if (!target) return;
  const art=target.getContext('2d');
  art.imageSmoothingEnabled=false;
  const obj=byObject[speaker];
  art.fillStyle='#344e3d';art.fillRect(0,0,28,28);
  art.fillStyle='#40563e';art.fillRect(2,2,24,24);
  drawCharacter(art,14,27,{facing:'down',palette:obj?.palette || (speaker === 'guardian' ? 'player' : speaker),time:0});
}
function say(speaker,lines,complete) {
  const entries=lineArray(lines).map(text=>typeof text==='string' ? {speaker,text} : text);
  if (!entries.length) {complete?.();return;}
  stopWalking();
  workDock=false;
  dialogue={entries,index:0,started:performance.now(),lastLetter:0,revealed:false,complete,resident:speaker,speaker:entries[0].speaker};
  renderDialogue();
}
function renderDialogue() {
  if (!dialogue) return;
  const {speaker,text}=dialogue.entries[dialogue.index];
  const person=PEOPLE[speaker] || (speaker==='guardian' ? {name:'Guardian',role:'You'} : {name:'Field Journal',role:'Greenhaven'});
  dialogue.speaker=speaker;
  let elapsed=0;
  const revealAt = Array.from(text,character=>{
    elapsed += /[.!?]/.test(character)?105:/[,;:]/.test(character)?57:25;
    return elapsed;
  });
  dialogue.revealAt=revealAt;
  const immediate=!settings.typewriter || dialogue.revealed;
  const displayed=immediate?text:Array.from(text).slice(0,dialogue.lastLetter).join('');
  dialogueMount.innerHTML='<section class="dialogue" aria-label="Conversation"><button class="dialogue-main" type="button" data-dialogue="next" aria-label="Reveal or advance dialogue"><canvas class="dialogue-portrait" width="28" height="28" aria-hidden="true"></canvas><span><span class="dialogue-name">'+escape(person.name)+'<small>'+escape(person.role)+'</small></span><span class="dialogue-line"><span class="dialogue-measure" aria-hidden="true">'+escape(text)+'</span><span class="dialogue-typed'+(immediate?'':' typing')+'">'+escape(displayed)+'</span></span></span><span class="dialogue-caret">▼</span></button></section>';
  drawPortrait(dialogueMount.querySelector('canvas'),speaker);
}
function animateDialogue(time) {
  if (!dialogue || dialogue.revealed || !settings.typewriter) return;
  const line=Array.from(dialogue.entries[dialogue.index].text);
  const elapsed=time-dialogue.started;
  let count=dialogue.lastLetter;
  while(count<line.length && dialogue.revealAt[count]<=elapsed) count++;
  if(count===dialogue.lastLetter) return;
  const text=dialogueMount.querySelector('.dialogue-typed');
  text.textContent=line.slice(0,count).join('');
  if(Math.floor(count/4)>Math.floor(dialogue.lastLetter/4) && line[count-1]!==' ') {
    sound(dialogue.speaker==='guardian'?'player-voice':'npc-voice');
  }
  dialogue.lastLetter=count;
  if(count===line.length) {
    text.classList.remove('typing');
    dialogue.revealed=true;
  }
}
function advanceDialogue() {
  if (!dialogue) return;
  if (!dialogue.revealed && settings.typewriter) {
    dialogue.revealed=true;
    const text=dialogueMount.querySelector('.dialogue-typed');
    text.textContent=dialogue.entries[dialogue.index].text;
    text.classList.remove('typing');
    return;
  }
  if (dialogue.index+1<dialogue.entries.length) {
    dialogue.index++;dialogue.lastLetter=0;dialogue.started=performance.now();dialogue.revealed=false;
    renderDialogue();
    return;
  }
  const done=dialogue.complete;
  stopDialogue();
  done?.();
}
let dockActions=[];
function showDock({title,role,text,portrait,actions}) {
  stopDialogue();
  stopWalking();
  workDock=true;dockActions=actions;
  dialogueMount.innerHTML='<section class="dialogue work-dock" aria-label="'+escape(title)+'"><div class="dialogue-main"><canvas class="dialogue-portrait" width="28" height="28" aria-hidden="true"></canvas><div><div class="dialogue-name">'+escape(title)+'<small>'+escape(role||'')+'</small></div><div class="dialogue-line">'+escape(text)+'</div></div></div><div class="replies">'+actions.map(({label,style=''},index)=>'<button type="button" data-dock="'+index+'" class="'+style+'">'+escape(label)+'</button>').join('')+'</div></section>';
  if (portrait) drawPortrait(dialogueMount.querySelector('canvas'),portrait);
  else {
    const art=dialogueMount.querySelector('canvas').getContext('2d');
    art.fillStyle='#3e5843';art.fillRect(0,0,28,28);
    art.fillStyle='#e4d99b';art.fillRect(7,6,14,16);art.fillStyle='#627552';
    art.fillRect(9,9,10,2);art.fillRect(9,13,9,2);art.fillRect(9,17,6,2);
  }
}
dialogueMount.addEventListener('click',async event => {
  const reply=event.target.closest('[data-dock]');
  if (reply) {
    const action=dockActions[Number(reply.dataset.dock)];
    if (!action || runningAction) return;
    sound('ui');
    runningAction=true;
    try { await action.run(); } finally { runningAction=false; }
  } else if (event.target.closest('[data-dialogue]')) advanceDialogue();
});

function meet(object,replay=false) {
  const key=object.person || object.id;
  const person=personFor(object);
  if (!person) return;
  const project=PROJECTS[object.region];
  const result=progress.results[object.region];
  if (key==='mayor' && object.region==='urban') {
    local.seen[key]=true;
    updateHud(true);
    say(key,resultCount()===6 ? FINALE.introduction : person.hello,() => {
      if (resultCount()===6) showDock({title:'Storm Response',role:'Field Journal',text:FINALE.objective,
        actions:[{label:'Mark the response station',style:'primary',run:() => {setWaypoint(byObject['site-finale']);stopDialogue();}},{label:'I will be there.',run:stopDialogue}]});
    });
    save();
    return;
  }
  const lead=project?.lead===key;
  const stance=CONSULTATIONS[object.region]?.[key];
  const promise=progress.agreements[object.region];
  const reaction=REACTIONS[object.region]?.[promise]?.[key];
  if (result) {
    const after = residentOutcome(object.region,key,result,progress);
    say(key,after,() => {
      if (lead && !progress.sides[object.region] && !progress.finale) showDock({title:project.side.title,role:'Extra job',text:project.side.description,
        actions:[{label:'Mark on map',style:'primary',run:() => {setWaypoint(byObject['side-'+object.region]);stopDialogue();}},{label:'Keep exploring',run:stopDialogue}]});
    });
    return;
  }
  if (promise) {
    say(key,reaction || (lead?project.agreements.find(plan=>plan.id===promise)?.line:person.hello),lead?()=>showBuildDock(object):undefined);
    return;
  }
  if(!stance) {
    say(key,person.hello);
    return;
  }
  const alreadyHeard=heardIn(object.region).includes(key);
  local.seen[object.id]=true;
  save();
  updateHud(true);
  if(alreadyHeard && lead && !replay) {showProjectProposal(object);return;}
  say(key,[stance.opening,{speaker:'guardian',text:stance.question},stance.note],async()=>{
    if(!alreadyHeard) {
      const recorded=await doAction({type:'consult',region:object.region,resident:key},true);
      if(!recorded) return;
    }
    if(lead) showProjectProposal(object);
    else showConsultationDock(object);
  });
}
function trackResident(region,id) {
  const target=residentIn(region,id);
  if(target) setWaypoint(objectPoint(target));
  stopDialogue();
}
function showConsultationDock(object) {
  const region=object.region;
  const key=object.person||object.id;
  const person=personFor(object);
  const next=missingVoices(region)[0] || PROJECTS[region].lead;
  const proposal=PROJECTS[region].agreements.find(a=>a.id===CONSULTATIONS[region][key].choice);
  showDock({title:'Field Journal',role:CONSULTATIONS[region][key].place,
    text:person.name+' prefers “'+proposal.title+'.” Talked to '+heardIn(region).length+' of '+voicesIn(region).length+' people.',
    actions:[{label:'Talk to '+PEOPLE[next].name,style:'primary',run:()=>trackResident(region,next)},{label:'Back to the island',run:stopDialogue}]});
}
function showProjectProposal(object) {
  const key=object.person||object.id;
  const person=personFor(object);
  const project=PROJECTS[object.region];
  const actions=[];
  if (person.tour && !local.tours[object.id] && guide?.actor.id!==object.id) {
    actions.push({label:'Show me the site',run:() => {
      say(key,person.tour[0],() => beginTour(object));
    }});
  }
  const unheard=missingVoices(object.region);
  if(unheard.length) {
    for(const id of unheard) actions.push({label:'Talk to '+PEOPLE[id].name,run:()=>trackResident(object.region,id)});
  } else {
    actions.push({label:'Compare plans',style:'primary',run:()=>showAgreements(object)});
  }
  actions.push({label:'Talk again',run:()=>meet(object,true)});
  actions.push({label:'Back to the island',run:stopDialogue});
  showDock({title:'Field Journal',role:person.name,text:project.problem,actions});
}
function showAgreements(object) {
  const {region}=object;
  const project=PROJECTS[region];
  const key=object.person||object.id;
  const actions=project.agreements.map(agreement => ({
    label:agreement.title+' · Supported by: '+Object.entries(CONSULTATIONS[region])
      .filter(([,position])=>position.choice===agreement.id).map(([id])=>PEOPLE[id].name).join(', '),
    run:()=>showDock({title:agreement.title,role:'Choose a plan',
      text:AGREEMENT_EFFECTS[region][agreement.id].tradeoff+' This choice is final.',
      actions:[{label:'Choose this plan',style:'primary',run:async ()=>{
        const response=await doAction({type:'promise',region,choice:agreement.id});
        if (!response) return;
        sound('promise');
        if (local.waypoint && distance(local.waypoint,object)<32) setWaypoint(null,false);
        say(key,[{speaker:'guardian',text:agreement.reply},agreement.line],()=>showBuildDock(object));
      }},{label:'Compare plans',run:()=>showAgreements(object)}],
    }),
  }));
  actions.push({label:'Decide later',run:stopDialogue});
  showDock({title:'Compare plans',role:project.region,text:'Pick a plan to see what it helps and what it costs.',actions});
}
function showBuildDock(object) {
  const {region}=object;
  const task=fieldTask(region);
  const instructions=projectGuide(region,progress.agreements[region]);
  showDock({title:instructions.goal,role:'Your next step',text:task.text,
    actions:[
      region==='urban'
        ? {label:'Open the roof workshop',style:'primary',run:openUrban}
        : {label:'Mark next stop',style:'primary',run:()=>{setWaypoint(task.object);stopDialogue();}},
      {label:'Show steps',run:()=>openGuide(region)},
      {label:'Back to the island',run:stopDialogue},
    ],
  });
}
function interact(object) {
  if (object.kind==='taxi') {boardTaxi();return;}
  if (taxi?.phase==='riding' || halted()) return;
  sound('ui');
  if (object.kind==='npc') meet(object);
  if (object.kind==='work') useWork(object);
  if (object.kind==='site') showSiteMenu(object);
  if (object.kind==='side') useSide(object);
  if (object.kind==='landmark') showDock({title:object.label,role:byRegion[object.region].name,text:object.description,
    actions:[...(object.id.startsWith('deer-')?[{label:'Show steps',run:()=>openGuide('forest')}]:[]),
      {label:'Back to the island',run:stopDialogue}]});
}
function activePlanName(object) {
  return WORK[object.id]?.options.find(([value]) => value===progress.plans[object.region]?.[object.id])?.[1] || 'Not built';
}
function useWork(object) {
  const work=WORK[object.id];
  if (!work || !progress.agreements[object.region]) return;
  const {region}=object;
  const result=progress.results[region];
  if (result) {
    showDock({title:work.label,role:activePlanName(object),text:result.detail,actions:[{label:'Close',run:stopDialogue}]});
    return;
  }
  const count=Object.keys(progress.plans[region] || {}).length;
  const limit=projectLimits[region];
  const newShore=object.id==='coast-7' && progress.agreements.coast==='dunes';
  const suggested=projectGuide(region,progress.agreements[region]).steps.find(item=>item.id===object.id)?.value;
  const actions=work.options.filter(([value]) => value!=='none' || progress.plans[region]?.[object.id])
    .map(([value,label]) => ({label,style:value===suggested?'primary':'',run:async () => {
    const response=await doAction({type:'work',region,id:object.id,value});
    if (!response) return;
    sound(region==='forest'||region==='coast'?'plant':region==='river'?'gate':region==='dry'?'pipe':'snap');
    const planted=region==='forest'||region==='coast';
    const started=performance.now();
    const tint=planted?'#d3d98a':'#e5c393';
    carriedTool={from:{x:player.x,y:player.y-12},to:{x:object.x,y:object.y-4},started,planted,tint};
    particles.push({x:object.x,y:object.y-3,started:started+190,color:tint});
    stopDialogue();
    toast(value==='none'?'Spot cleared.':'Done at '+objectLabel(object)+'.');
  }}));
  actions.push({label:'Leave this as it is',run:stopDialogue});
  showDock({title:newShore?'Old Boat Lane':work.label,role:limit?count+' of '+limit+' used':activePlanName(object),
    text:(newShore?'The ferry now goes to East Dock. A mangrove can grow in the wet mud here.':work.description)+
      (region==='metro'?' '+crewOrderText()+' A new or changed job goes to the end of the list.': ''),actions});
}
function useSide(object) {
  const project=PROJECTS[object.region];
  const side=project.side;
  if (!progress.results[object.region]) {
    showDock({title:side.title,role:'Local follow-up',text:side.description+' Check back after the regional test.',actions:[{label:'Back',run:stopDialogue}]});
    return;
  }
  if (progress.sides[object.region] || progress.finale) {
    showDock({title:side.title,role:'Local follow-up',text:progress.sides[object.region]?side.success:side.description,actions:[{label:'Back',run:stopDialogue}]});
    return;
  }
  showDock({title:side.title,role:'Optional follow-up',text:side.description,actions:[
    {label:side.action,style:'primary',run:async () => {
      if (!await doAction({type:'side',region:object.region})) return;
      particles.push({x:object.x,y:object.y-3,started:performance.now(),color:'#e8d186'});
      stopDialogue();sound('success');toast(side.success);
    }},{label:'Later',run:stopDialogue},
  ]});
}
function crewOrderText() {
  const order=metroCrewOrder(progress);
  if (!order.length) return 'No crews sent yet.';
  return 'Crew order · '+order.map((id,index)=>{
    const job=progress.plans.metro[id];
    const label=WORK[id].options.find(([value])=>value===job)[1];
    return (index+1)+'. '+WORK[id].label+' ('+label+')';
  }).join(' · ');
}

function showSiteMenu(object) {
  if (!object) return;
  const {region}=object;
  if (region==='finale') {
    if (progress.finale) {showEnding();return;}
    if (resultCount()===6) {openStorm();return;}
    showDock({title:FINALE.title,role:'Island response station',text:FINALE.objective+' '+(6-resultCount())+' regional tests remain.',actions:[{label:'Open the Field Journal',run:() => {stopDialogue();openPanel('journal');}},{label:'Back',run:stopDialogue}]});
    return;
  }
  const project=PROJECTS[region];
  const result=progress.results[region];
  if (result) {
    showDock({title:project.title,role:gradeLabel(result.grade),text:result.detail,actions:[{label:'Replay the recorded test',style:'primary',run:() => animateFieldTest(region,result,true)},{label:'Back',run:stopDialogue}]});
    return;
  }
  if (!progress.agreements[region]) {
    const next=missingVoices(region)[0] || project.lead;
    showDock({title:project.title,role:'Work site',text:'Talk to '+PEOPLE[next].name+' before starting work.',
      actions:[{label:'Find '+PEOPLE[next].name,style:'primary',run:()=>trackResident(region,next)},{label:'Show steps',run:()=>openGuide(region)},{label:'Back',run:stopDialogue}]});
    return;
  }
  if (region==='urban') {openUrban();return;}
  const total=Object.keys(progress.plans[region]||{}).length;
  const task=fieldTask(region);
  showDock({title:project.title,role:'Test station',text:(total?'Check your work before you run the test.':task.text)+(region==='metro'?' '+crewOrderText():''),actions:[
    total?{label:'Run test',style:'primary',run:()=>confirmField(region)}:
      {label:'Mark next stop',style:'primary',run:()=>{setWaypoint(task.object);stopDialogue();}},
    {label:'Show steps',run:()=>openGuide(region)},
    {label:'Back to the island',run:stopDialogue},
  ]});
}
function gradeLabel(grade) {return {excellent:'Worked well',mixed:'Partly worked',poor:'Repairs needed'}[grade] || 'Test recorded';}
function agreementImpact(result) {
  return result?.agreementEffect?.flatMap((value,i)=>value?
    [METRICS[i].name+' '+(value>0?'+':'')+value]:[]).join(' · ') || '';
}
function confirmField(region) {
  const checks={
    forest:'Check that there are trees on both sides of the Deer Tunnel. See whether the trees block Ada’s Cart Lane or leave it open, as you planned.',
    river:'Follow the arrows from each gate. Check where the mud, clean spring water, and extra rain go.',
    dry:'Check the pipe shapes from the Roof Pipe to both tanks and the Gravel Drain.',
    coast:'Check that mangroves are in wet mud, beach grass is in dry sand, and the ferry lane is clear.',
    metro:'Check that all three jobs are set and the first crew matches your plan. '+crewOrderText(),
  };
  showDock({title:'Test your work?',role:byRegion[region].name,text:'You can only test this work once. '+checks[region],
    actions:[{label:'Test now',style:'primary',run:async () => {
      const data=await doAction({type:'test',region});
      if (data) animateFieldTest(region,data.result);
    }},{label:'Show steps',run:()=>openGuide(region)},{label:'Keep working',run:stopDialogue}],
  });
}
const testViews={
  urban:{x:461,y:487,message:'Watch where rain from Teo’s Bakery goes.',labels:districtPlaces.urban},
  forest:{x:611,y:318,message:'Watch the deer approach the Deer Tunnel.',labels:['deer-start','deer-tunnel','forest-4','forest-6','deer-exit']},
  river:{x:875,y:481,message:'Follow the water from the gates to Jules’s Ferry Steps.',labels:['muddy-hill','reed-basin','clean-spring','high-channel','ferry-steps']},
  dry:{x:1150,y:376,message:'Watch where rain reaches the tanks or spills.',labels:districtPlaces.dry},
  coast:{x:1072,y:805,message:'Watch the ferry and the shore as the tide rises.',labels:['main-dock','east-dock','coast-7']},
  metro:{x:526,y:749,message:'Watch the School Walk and the rain from the Car Park.',labels:['metro-1','metro-3','low-market']},
};
function animateFieldTest(region,result,replay=false) {
  stopDialogue();stopWalking();
  const view=testViews[region];
  const focus=fromOriginalMap(region==='coast' && progress.agreements.coast==='dunes' ? {x:1240,y:792} : view);
  visualTest={region,result,replay,focus,started:performance.now(),duration:3000*preferFast()};
  toast(view.message);
  sound(region==='forest'?'soil':'rain');
}
function completeFieldTest(test) {
  visualTest=null;
  sound(test.result.grade==='excellent'?'success':'promise');
  const project=PROJECTS[test.region];
  const impact=agreementImpact(test.result);
  showDock({title:project.title,role:gradeLabel(test.result.grade),
    text:test.result.detail+(impact?' Effect of your plan · '+impact:''),actions:[
    {label:'Back to the island',style:'primary',run:() => {
      stopDialogue();
      if (!test.replay) toast(resultCount()===6?'All six tests are done. Go to the Storm Response Station.':'Test recorded · Check your messages.');
    }},{label:'Show the follow-up on my map',run:() => {setWaypoint(byObject['side-'+test.region]);stopDialogue();}},
  ]});
}
function closeWorkshop() {
  if (!closeProject) return;
  closeProject();
}
function openUrban() {
  stopDialogue();
  closeProject=openRoof(projectMount,{
    region:byRegion.urban,plan:progress.plans.urban,agreement:progress.agreements.urban,
    onChange:plan=>doAction({type:'roof-plan',plan},true),
    onCommit:async () => Boolean(await doAction({type:'test',region:'urban'})),
    onClose:({committed}={}) => {
      closeProject=null;
      if (committed) completeFieldTest({region:'urban',result:progress.results.urban});
    },sound,
  });
}
function openStorm() {
  stopDialogue();
  closeProject=openFinale(projectMount,{
    regions:REGIONS,results:progress.results,stats:getStats(progress),plan:progress.plans.finale,drawMap:(c,w,h)=>drawAtlas(c,w,h,player),
    projectPoint:(region,w,h)=>worldPoint(region,w,h),
    onChange:plan=>doAction({type:'finale-plan',crews:plan.crews},true),
    onCommit:async () => Boolean(await doAction({type:'finish'})),
    onClose:({committed}={}) => {closeProject=null;if(committed) showEnding();},sound,
  });
}

const taxiStops=REGIONS.map(region=>({id:region.id,name:region.name,...region.stop}));
function setWaypoint(pos,notify=true) {
  local.waypoint=pos ? {x:pos.x,y:pos.y} : null;
  const target=pos && OBJECTS.find(object=>objectPoint(object)===pos);
  local.waypointName=target ? objectLabel(target) : pos?.name || '';
  if (notify) toast(pos?(local.waypointName ? 'Marked '+local.waypointName+'.' : 'Pin added to your phone map.'):'Pin removed.');
  save();updateHud(true);phone.refresh();
}
function callTaxi(destination) {
  if (taxi && !['arrived','cancelled'].includes(taxi.phase)) return 'A cab is already assigned.';
  if (!destination || !isWalkable(destination.x,destination.y)) {
    const nearby=taxiStops.some(stop=>distance(stop,destination||{x:-1000,y:-1000})<30);
    if (!nearby) return 'Choose a stop or a pin on a walkable part of the island.';
  }
  const stop=taxiStops.find(item=>item.id===destination.id) ||
    [...taxiStops].sort((a,b)=>distance(a,destination)-distance(b,destination))[0];
  const ride=routePath(player,stop,{roadsOnly:true});
  if (!ride.length || distance(player,ride[0])>150) return 'There’s no safe roadside pickup here. Walk closer to a road.';
  const pickup={...ride[0],name:byRegion[sampleRegion(ride[0])].name+' curb'};
  if (distance(pickup,stop)<24) return 'You are already close to this stop.';
  const curbRoute=routePath(player,pickup);
  if (!curbRoute.length || distance(curbRoute.at(-1),pickup)>19) return 'There’s no safe footpath to this pickup.';
  const dispatch=[...taxiStops].sort((a,b)=>distance(a,pickup)-distance(b,pickup)).find(item=>distance(item,pickup)>57) || taxiStops[0];
  const approach=routePath(dispatch,pickup,{roadsOnly:true});
  if (!approach.length) return 'The dispatcher couldn’t reach that curb.';
  taxi={phase:'pickup',pickup,stop,ride,route:ride,approach:approach.slice(1),car:{...approach[0],facing:'right'}};
  setWaypoint(pickup,false);
  sound('taxi');updateTravel();phone.refresh();
  return {message:'Meet the cab at '+pickup.name+'. Drop-off is '+stop.name+'.'};
}
function exitTaxi(facing) {
  const car=taxi.car;
  const position=isWalkable(car.x,car.y) ? car : routePath(car,car)[0] || SPAWN;
  Object.assign(player,{x:position.x,y:position.y,facing});
}
function cancelTaxi() {
  if (!taxi || ['arrived','cancelled'].includes(taxi.phase)) return;
  if (taxi.phase==='riding') exitTaxi(taxi.car.facing);
  taxi={...taxi,phase:'cancelled',route:null};
  setWaypoint(null,false);
  toast('Taxi ride cancelled.');
  updateTravel();
}
function boardTaxi() {
  if (taxi?.phase!=='boarding' || distance(player,taxi.pickup)>27) return;
  stopWalking();
  phone.close();
  taxi.phase='riding';
  taxi.remaining=taxi.ride.slice(1);
  sound('taxi');
  updateTravel();phone.refresh();
}
function updateTaxi(dt) {
  if (!taxi || panel || closeProject) return;
  if (taxi.phase==='pickup') {
    if (taxi.approach.length && walkStep(taxi.car,taxi.approach[0],dt*165)) taxi.approach.shift();
    if (!taxi.approach.length) {
      taxi.phase='boarding';
      taxi.car.x=taxi.pickup.x;taxi.car.y=taxi.pickup.y;
      toast('Your cab has arrived at the pickup.');
      sound('taxi');updateTravel();phone.refresh();
    }
  } else if (taxi.phase==='riding') {
    if (taxi.remaining.length && walkStep(taxi.car,taxi.remaining[0],dt*170)) taxi.remaining.shift();
    player.x=taxi.car.x;player.y=taxi.car.y;
    if (!taxi.remaining.length) {
      taxi.phase='arrived';taxi.route=null;
      exitTaxi('down');
      sound('taxi');setWaypoint(null,false);updateTravel();phone.refresh();
      toast('Arrived · '+taxi.stop.name);
    }
  }
}
let travelHtml='';
function updateTravel() {
  const node=$('travel-status');
  const visible=taxi && !['arrived','cancelled'].includes(taxi.phase);
  node.hidden=!visible;
  if (!visible) {travelHtml='';node.replaceChildren();return;}
  let content;
  if (taxi.phase==='riding') content=icon('arrow')+' Riding to '+escape(taxi.stop.name)+' <button type="button" data-ui="taxi-cancel">Get out</button>';
  else if (taxi.phase==='boarding' && distance(player,taxi.pickup)<26) content=icon('pin')+' Your cab is here <button type="button" data-ui="taxi-board">Board taxi</button>';
  else content=icon('pin')+' '+(taxi.phase==='boarding'?'Cab is waiting':'Cab on its way')+' <button type="button" data-ui="taxi-walk">Walk to pickup</button>';
  if (travelHtml!==content) {travelHtml=content;node.innerHTML=content;}
}
function threadEntries(thread) {
  const entries=thread.entries.map(entry=>({...entry}));
  const reply=thread.replies?.find(item=>item.id===local.replies[thread.id]);
  if (reply) {
    entries.push({sender:'Guardian',text:reply.text});
    if (reply.response) {
      const match=reply.response.match(/^([^:]+):\s+(.+)$/);
      entries.push({sender:match?.[1] || thread.entries[0].sender,text:match?.[2] || reply.response});
    }
  }
  const region=thread.id==='teo'?'urban':thread.id;
  const result=progress.results[region];
  if (result) {
    const residents=thread.id==='teo'?['teo']:Object.keys(CONSULTATIONS[region]);
    for (const id of residents) {
      entries.push({sender:PEOPLE[id].name,text:residentOutcome(region,id,result,progress)});
    }
  } else if (progress.agreements[region]) {
    const reactions=REACTIONS[region]?.[progress.agreements[region]];
    for (const [id,text] of Object.entries(reactions || {})) {
      if (thread.id!=='teo' || id==='teo') entries.push({sender:PEOPLE[id].name,text});
    }
  }
  return entries;
}
function threadState(thread) {
  const region=thread==='teo'?'urban':thread;
  return progress.results[region]?'result':progress.agreements[region]?'plan':'initial';
}
function phoneModel() {
  const timeMinutes=532+Math.floor(local.seconds*1.4);
  const clock=String(Math.floor(timeMinutes/60)%24).padStart(2,'0')+':'+String(timeMinutes%60).padStart(2,'0');
  const inventory=[{name:'Field notebook',icon:'journal',quantity:1,description:'Your notes and chosen plans.'}];
  const equipment={
    urban:['Roof materials','Four layers and an outlet at the workshop.','pack',4],
    forest:['Native saplings','Plant trees by the Deer Tunnel.','sprout',4],
    river:['Gate handle','Fits the three gates in Riverlands.','pack',1],
    dry:['Pipe fittings','Join the Roof Pipe to both tanks.','pack',5],
    coast:['Shore seedlings','Mangroves for wet mud. Beach grass for dry sand.','sprout',4],
    metro:['Crew orders','Send crews to three jobs in Eco Metropolis.','journal',3],
  };
  for (const id of REGION_IDS.filter(id=>progress.agreements[id] && !progress.results[id])) {
    const [name,description,glyph,total]=equipment[id];
    const plan=progress.plans[id] || {};
    const placed=id==='urban' ? plan.layers?.length || 0 : id==='river' ? 0 : Object.keys(plan).length;
    inventory.push({name,description,icon:glyph,quantity:Math.max(0,total-placed)});
  }
  const messages=THREADS.map(thread => ({...thread,entries:threadEntries(thread),replies:local.replies[thread.id]?[]:thread.replies,
    unread:(threadState(thread.id)!=='initial' || thread.unread) && local.read[thread.id] !== threadState(thread.id),
  }));
  return {region:byRegion[regionId],clock,day:1+Math.floor(local.seconds/720),messages,inventory,
    quests:REGION_IDS.map(id=>({id,title:byRegion[id].name,done:Boolean(progress.results[id]),description:progress.results[id]?.detail || (progress.agreements[id]?fieldTask(id).text:PROJECTS[id].problem),status:progress.results[id]?'Test done':progress.agreements[id]?'Required · In progress':'Required · Open',optional:progress.results[id]&&!progress.sides[id]?PROJECTS[id].side.title:null})),
    waypoint:local.waypoint,waypointName:local.waypointName,taxi,stops:taxiStops,photos:local.photos,stats:getStats(progress),
  };
}
const phone=mountPhone($('phone-mount'),{
  getModel:phoneModel,drawMap:(c,w,h)=>drawAtlas(c,w,h,player,{route:taxi?.route}),mapPoint:atlasPoint,worldPoint,
  setWaypoint,callTaxi,cancelTaxi,openPanel,
  walkToPickup:()=>{if(taxi?.pickup){phone.close();walkTo(taxi.pickup);}},
  markRead:id=>{local.read[id]=threadState(id);save();},
  reply:(id,replied)=>{local.replies[id]=replied;save();},
  sound,cameraPreview:()=>canvas,
  capture:()=>{
    const photoCanvas=document.createElement('canvas');
    photoCanvas.width=180;photoCanvas.height=Math.round(canvas.height*180/canvas.width);
    const tool=photoCanvas.getContext('2d');tool.imageSmoothingEnabled=false;
    tool.drawImage(canvas,0,0,photoCanvas.width,photoCanvas.height);
    const photo={id:Date.now(),src:photoCanvas.toDataURL('image/webp',.63),title:byRegion[regionId].name};
    local.photos=[photo,...local.photos].slice(0,9);save();sound('snap');return photo;
  },
  onToggle:opened=>{if(opened)stopWalking();},
});

function marker(x,y,style,time=0) {
  if (x < -10 || y < 1 || x > camera.w+10 || y > camera.h+15) return;
  const dotStyle=style==='objective' ? '#f3d38b' : style==='waypoint' ? '#f1af82' : '#c6e4a9';
  const wobble=style==='objective' && !settings.reduced ? Math.round(Math.sin(time/400)) : 0;
  y+=wobble;
  ctx.fillStyle='#20352d';ctx.fillRect(x-4,y-5,9,8);
  ctx.fillStyle=dotStyle;ctx.fillRect(x-2,y-4,5,5);ctx.fillRect(x,y+1,1,2);
}

function resetLabels() {
  labels.replaceChildren();
  labelNodes.clear();
}

function drawLabels(time,objective) {
  const width=canvas.clientWidth,height=canvas.clientHeight;
  const sx=width/camera.w,sy=height/camera.h;
  const vx=Math.round(camera.x),vy=Math.round(camera.y);
  const testPlaces=visualTest && testViews[visualTest.region].labels;
  const nearby=visualTest?.focus || player;
  const hidden=(halted() && !testPlaces) || taxi?.phase==='riding';
  labels.hidden=hidden;
  if(hidden) return;
  const safeArea=$('objective');
  const hudLeft=safeArea.offsetLeft,hudRight=hudLeft+safeArea.offsetWidth;
  const hudTop=safeArea.offsetTop,hudBottom=hudTop+safeArea.offsetHeight;
  const isPinned = obj => local.waypoint && distance(local.waypoint,objectPoint(obj))<1;
  const candidates=OBJECTS.filter(obj=>testPlaces ? testPlaces.includes(obj.id) : (isAvailable(obj) || isPinned(obj)) &&
    (obj===objective || obj===hover || obj===guide?.actor || isPinned(obj) || obj.kind==='landmark' ||
     obj.kind==='npc' || obj.kind==='site' ||
     obj.kind==='work' && !progress.results[obj.region] && distance(player,obj)<57))
    .map(obj=>({obj,pos:objectPoint(obj),high:obj===hover?3:obj===guide?.actor || isPinned(obj)?2:
      obj===objective || obj.kind==='work' && distance(player,obj)<28 ? 1 : 0}))
    .filter(({obj,pos,high})=>pos.x>vx+10 && pos.x<vx+camera.w-10 &&
       pos.y>vy+18 && pos.y<vy+camera.h+12 &&
       (high || distance(nearby,pos)<(obj.kind==='landmark'?210:184)))
    .sort((a,b)=>b.high-a.high || distance(nearby,a.pos)-distance(nearby,b.pos));
  const seen=new Set();
  const placed=[];
  for(const {obj,pos,high} of candidates) {
    const name=objectLabel(obj);
    const title=obj===guide?.actor?(distance(player,pos)>54?'Waiting for you':'Follow '+name):name;
    const approxWidth=Math.min(188,title.length*6.8+19);
    const halfWidth=approxWidth/2;
    const x=clamp(Math.round((pos.x-vx)*sx),halfWidth+4,width-halfWidth-4);
    const anchorY=obj.kind==='landmark' && ['metro','townhouse','cabin','greenhouse'].includes(obj.sprite)?
      pos.y+9:interactionTop(obj,sceneState,time);
    let y=Math.round((anchorY-vy)*sy)-5;
    if(y>hudTop && y-22<hudBottom && x+halfWidth>hudLeft && x-halfWidth<hudRight) y=hudBottom+26;
    if(y<13 || y>height-4) continue;
    if(!high && placed.some(label=>Math.abs(x-label.x)<(label.width+approxWidth)/2+5 && Math.abs(y-label.y)<24)) continue;
    placed.push({x,y,width:approxWidth});
    let label=labelNodes.get(obj.id);
    if(!label) {
      label=document.createElement('button');
      label.type='button';
      label.tabIndex=-1;
      label.className='world-label';
      label.dataset.object=obj.id;
      labelNodes.set(obj.id,label);
      labels.append(label);
    }
    seen.add(obj.id);
    label.disabled=Boolean(testPlaces);
    if(label.textContent!==title) label.textContent=title;
    label.dataset.priority=String(high);
    label.dataset.kind=obj.kind;
    label.dataset.unheard=String(obj.kind==='npc' && missingVoices(obj.region).includes(obj.person||obj.id) && !progress.agreements[obj.region]);
    label.style.left=x+'px';
    label.style.top=y+'px';
  }
  for(const [id,label] of labelNodes) {
    if(!seen.has(id)) {label.remove();labelNodes.delete(id);}
  }
}

labels.addEventListener('click',event=>{
  const button=event.target.closest('[data-object]');
  const object=button && byObject[button.dataset.object];
  if(object && !halted()) walkTo(objectPoint(object),object);
});
labels.addEventListener('pointerover',event=>{
  const button=event.target.closest('[data-object]');
  if(button) hover=byObject[button.dataset.object];
});
labels.addEventListener('pointerout',event=>{
  if(event.target.closest('[data-object]')) hover=null;
});
function drawOverlay(time) {
  const vx=Math.round(camera.x),vy=Math.round(camera.y);
  const adjust=(p,lift=0)=>({x:Math.round(p.x-vx),y:Math.round(p.y-vy-lift)});
  if (targetFlash && time-targetFlash.time<900) {
    const at=adjust(targetFlash);
    const ratio=(time-targetFlash.time)/900;
    const spread=Math.floor(4+ratio*6);
    ctx.globalAlpha=1-ratio;
    ctx.strokeStyle='#fff0ae';ctx.lineWidth=1;
    ctx.strokeRect(at.x-spread,at.y-spread,spread*2,spread*2);
    ctx.globalAlpha=1;
  }
  const objective=regionalProjectStep();
  if (objective && !visualTest) {
    const pos=objectPoint(objective),at=adjust(pos,objective.kind==='npc'?29:19);
    marker(at.x,at.y,'objective',time);
  }
  if (guide) {
    const at=adjust(objectPoint(guide.actor),27);
    marker(at.x,at.y,'objective',time);
  }
  if (local.waypoint && (!objective || distance(local.waypoint,objective)>12)) {
    const at=adjust(local.waypoint,10);
    marker(at.x,at.y,'waypoint');
  }
  if (!halted()) {
    if (progress.agreements[regionId] && !progress.results[regionId]) {
      for (const obj of OBJECTS) {
        if (obj.region!==regionId || obj.kind!=='work'||hover?.id===obj.id) continue;
        if (distance(player,obj)>145) continue;
        const at=adjust(obj,12);
        ctx.fillStyle='#21382f';ctx.fillRect(at.x-2,at.y-2,5,5);
        ctx.fillStyle=progress.plans[regionId]?.[obj.id]?'#9ed997':'#f0d195';ctx.fillRect(at.x-1,at.y-1,3,3);
      }
    }
    if (hover && hover.kind!=='taxi') {
      ctx.save();
      ctx.translate(-vx,-vy);
      drawInteractionOutline(ctx,hover,sceneState,settings.reduced?time*.35:time);
      ctx.restore();
    }
  }
  if (visualTest) {
    const t=(time-visualTest.started)/visualTest.duration;
    const dry=visualTest.region==='dry';
    if (['urban','dry','metro'].includes(visualTest.region)) {
      ctx.fillStyle='#577b9b';ctx.globalAlpha=.15*Math.sin(Math.PI*t);
      ctx.fillRect(0,0,camera.w,camera.h);
      ctx.globalAlpha=.58*Math.sin(Math.PI*t);
      for (let i=0;i<100;i++) {
        const x=(i*53+Math.floor(time/28))%camera.w;
        const y=(i*77+Math.floor(time/(dry?13:9)))%camera.h;
        ctx.fillStyle=i%2?'#85bfca':'#bcddd5';ctx.fillRect(x,y,1,dry?3:5);
      }
      ctx.globalAlpha=1;
    }
  }
  if (carriedTool) {
    const t=Math.min(1,(time-carriedTool.started)/230);
    const at=adjust({x:carriedTool.from.x+(carriedTool.to.x-carriedTool.from.x)*t,y:carriedTool.from.y+(carriedTool.to.y-carriedTool.from.y)*t-Math.sin(t*Math.PI)*4});
    if (t===1 || settings.reduced) carriedTool=null;
    else {
      ctx.fillStyle='#304033';ctx.fillRect(at.x-3,at.y-2,7,5);
      ctx.fillStyle=carriedTool.tint;ctx.fillRect(at.x-2,at.y-1,5,3);
      ctx.fillStyle=carriedTool.planted?'#639160':'#c59b69';ctx.fillRect(at.x,at.y-3,2,3);
    }
  }
  particles=particles.filter(item=>time-item.started<850);
  for (const item of particles) {
    if (time<item.started) continue;
    const life=(time-item.started)/850,at=adjust(item);
    ctx.globalAlpha=1-life;
    for(let i=0;i<6;i++){
      const phase=i*Math.PI/3;
      ctx.fillStyle=i%2?'#fff1b9':item.color;
      ctx.fillRect(at.x+Math.round(Math.cos(phase)*life*22),at.y+Math.round(Math.sin(phase)*life*15-life*8),2,2);
    }
    ctx.globalAlpha=1;
  }
}
function updateInteraction() {
  interaction=inGame()&&!halted()&&taxi?.phase!=='riding'?nearestObject():null;
  $('quick-interact').disabled=!interaction;
  if ((interaction?.id||'')===shownAction) return;
  shownAction=interaction?.id||'';
  const name=interaction && objectLabel(interaction);
  $('context-action').innerHTML=name?'<button type="button" class="game-button small" data-ui="interact"><kbd>E</kbd>'+escape(name)+'</button>':'';
}
function frame(time) {
  requestAnimationFrame(frame);
  const dt=Math.min(.045,(time-lastTick)/1000 || .016);
  lastTick=time;
  if (!inGame()) return;
  local.seconds+=dt;
  animateDialogue(time);
  movePlayer(dt);
  updateActors(time,dt);
  updateTaxi(dt);
  const focus=visualTest?.focus || player;
  const cx=clamp(focus.x-camera.w*.50,0,WORLD_WIDTH-camera.w);
  const cy=clamp(focus.y-camera.h*.52,0,WORLD_HEIGHT-camera.h);
  const smoothing=settings.reduced?1:Math.min(1,dt*7);
  camera.x+=(cx-camera.x)*smoothing;
  camera.y+=(cy-camera.y)*smoothing;
  const taxiVisual=taxi&&!['arrived','cancelled'].includes(taxi.phase)?{...taxi.car,aboard:taxi.phase==='riding'}:null;
  advanceTraffic(traffic,dt,player,taxiVisual);
  sceneState={...progress,actorPositions,visualTest,taxiVisual,traffic};
  const worldTime=settings.reduced?time*.35:time;
  drawWorld(ctx,camera,player,sceneState,worldTime);
  drawOverlay(time);
  drawLabels(worldTime,regionalProjectStep());
  if (visualTest && time-visualTest.started>=visualTest.duration) completeFieldTest(visualTest);
  updateInteraction();
  updateHud();
  if (time-saveTimer>2800) {
    saveTimer=time;save();
    if (phone.isOpen()) phone.refresh();
  }
}

function setPanel(id,title,body,{wide=false,kicker='Eco Quest'}={}) {
  previousFocus=panel?previousFocus:document.activeElement;
  panel=id;
  stopWalking();pressed.clear();
  panelMount.innerHTML='<div class="scrim"><section class="panel '+(wide?'wide':'')+'" role="dialog" aria-modal="true" aria-labelledby="panel-title"><div class="panel-heading"><div><div class="kicker">'+escape(kicker)+'</div><h2 id="panel-title">'+escape(title)+'</h2></div><button type="button" class="panel-close" data-ui="close" aria-label="Close">×</button></div>'+body+'</section></div>';
  panelMount.querySelector('.panel-close')?.focus({preventScroll:true});
}
function closePanel() {
  if (!panel) return;
  panel='';
  panelMount.replaceChildren();
  if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
  previousFocus=null;
}
function openPanel(id) {
  if (phone.isOpen()) phone.close();
  switch (id) {
    case 'pause':
      setPanel(id,inGame()?'Game paused':'Main menu','<div class="panel-actions">'+
        (inGame()?button('Resume','close',{style:'primary',glyph:'play'})+button('Field Journal','journal',{glyph:'book'})+button('Back to title','title'):button('Back to title','close',{style:'primary'}))+
        button('Eco Encyclopedia','encyclopedia')+button('Settings','settings',{glyph:'gear'})+button('How to Play','how',{glyph:'help'})+button('Ranked Play','ranked',{glyph:'award'})+button('Credits','credits')+'</div>');
      break;
    case 'settings':
      setPanel(id,'Settings','<label class="settings-row">Music volume <input data-setting="music" type="range" min="0" max="1" step=".05" value="'+settings.music+'"></label>'+
        '<label class="settings-row">Sound effects <input data-setting="effects" type="range" min="0" max="1" step=".05" value="'+settings.effects+'"></label>'+
        '<label class="settings-row">Mute all audio <input data-setting="mute" type="checkbox" '+(settings.mute?'checked':'')+'></label>'+
        '<label class="settings-row">Dialogue typewriter <input data-setting="typewriter" type="checkbox" '+(settings.typewriter?'checked':'')+'></label>'+
        '<label class="settings-row">Reduce motion <input data-setting="reduced" type="checkbox" '+(settings.reduced?'checked':'')+'></label>');
      break;
    case 'intro':
      setPanel(id,'Welcome to Greenhaven',
        '<p>A storm is coming to Greenhaven. Help residents in all six districts. Choose how to use plants, trees, paths, and pipes to solve each problem. Test each project before you prepare for the storm.</p>'+
        '<div class="panel-list onboarding-grid">'+REGION_IDS.map(region=>
          '<article><h3>'+escape(byRegion[region].name)+'</h3><p>'+escape(PROJECTS[region].problem)+'</p></article>').join('')+'</div>'+
        '<p><strong>Start in Urban City.</strong> Mayor Green is near Nia’s School Crossing. Talk to him to find out what happened.</p>'+
        '<div class="panel-actions">'+button(inGame()?'Begin exploring':'Back to title','close',{style:'primary',glyph:'play'})+
        button('How to Play','how',{glyph:'help'})+'</div>',{wide:true,kicker:'Your mission'});
      break;
    case 'how':
      setPanel(id,'How to Play',
        '<p>Talk to three residents in each district. Choose a plan, build it, and run the required test. You can visit the six districts in any order.</p>'+
        '<div class="panel-list onboarding-grid">'+[
          ['Move and talk','Click or tap to move, or use WASD or the arrow keys. Click a person or work spot to go there. Press E or Interact when you are close. Click the dialogue or press E to continue.'],
          ['Current objective','Follow the Current objective box. Show steps names the places and shows what to build. Mark on map sets a pin. Walk to pin takes you there.'],
          ['Choose a plan','Talk to all three people in each district. They may want different things. Compare both plans and decide which problem matters most. Your choice is final.'],
          ['Build and test','Open a marked work spot to add, change, or remove work. Check Show steps before you test. Each district test can only be run once.'],
          ['Phone (P)','Click Phone or press P. Messages has local chats, Map shows the island, Taxi helps you travel, Journal tracks jobs, Supplies shows your items, and Camera takes photos.'],
          ['Finish the game','After all six tests, go to the Storm Response Station in Eco Metropolis. Send up to three crews where the tests show help is needed. Extra jobs are optional and improve your score.'],
          ['Save and settings','Esc opens the menu or closes a screen. Continue loads your guest save. Ranked Play lets you compete for scores and times. Use Sound or Settings to change audio.'],
        ].map(([title,text])=>'<article><h3>'+escape(title)+'</h3><p>'+escape(text)+'</p></article>').join('')+'</div>'+
        '<div class="panel-actions">'+button('Island overview','intro',{glyph:'map'})+button('Close','close',{style:'primary'})+'</div>',{wide:true});
      break;
    case 'credits':
      setPanel(id,'Credits','<p><strong>Eco Quest · The Green Frontier</strong></p><p>The island, game sprites, writing and synthesized music were created for this remake. The title illustration was generated for Greenhaven.</p><p>DM Sans and Silkscreen are distributed under the SIL Open Font License.</p><p>Based on the Greenhaven campaign and design brief.</p>');
      break;
    case 'journal': renderJournal();break;
    case 'encyclopedia': renderEncyclopedia();break;
    case 'ranked': showRanked();break;
    case 'boards': showBoards(selectedBoard);break;
    case 'new':
      if(!readStorage(guestKey)) {startGame();return;}
      setPanel(id,'Start a new game?','<p>Starting a new game replaces your guest save. Choose Continue to keep playing your saved game.</p><div class="panel-actions">'+button('Start new game','fresh',{style:'primary',glyph:'play'})+button('Cancel','close')+'</div>');
      break;
  }
}

function openGuide(region) {
  stopDialogue();
  const project=PROJECTS[region];
  const agreement=progress.agreements[region];
  const instructions=projectGuide(region,agreement);
  const tested=Boolean(progress.results[region]);
  const plan=progress.plans[region] || {};
  const placeButton=id=>id?button('Mark on map','go-to-'+id,{style:'small',glyph:'pin'}):'';
  const line=(text,id,done=false)=>'<li><span class="guide-check" aria-hidden="true">'+(done?'✓':'')+'</span><span>'+
    (done?'<span class="sr-only">Done. </span>':'')+escape(text)+'</span>'+(!done?placeButton(id):'')+'</li>';
  let steps;
  let tip=instructions.tip;
  if (region==='finale') {
    steps=line('Finish all six district tests.',null,resultCount()===6)+
      line('Go to the Storm Response Station.', 'site-finale',Boolean(progress.finale))+
      line('Read each test result. Send up to three crews to clear drains and paths or make small repairs.',null,Boolean(progress.finale));
  } else if (!agreement) {
    tip=instructions.tip+' Talk to all three people, then choose a plan with '+PEOPLE[project.lead].name+'.';
    steps=voicesIn(region).map(id=>line('Talk to '+PEOPLE[id].name+'.',residentIn(region,id)?.id,heardIn(region).includes(id))).join('')+
      line('Choose a plan with '+PEOPLE[project.lead].name+'.',lookupLead(region)?.id);
  } else if(tested) {
    tip='This test is done. Visit another district to keep going.';
    steps=line('Required test completed.',null,true)+line('Optional job. '+project.side.description,'side-'+region,Boolean(progress.sides[region]));
  } else if(region==='urban') {
    steps=line('Go to the Roof Workshop.','site-urban')+
      instructions.steps.map(item=>line(item.text)).join('')+line('Run the rain test.');
  } else {
    steps=instructions.steps.map(item=>line(item.text,item.id,plan[item.id]===item.value)).join('')+
      line('Return to '+byObject['site-'+region].label+' and run the test.','site-'+region);
  }
  const caution=agreement&&!tested&&instructions.caution?'<p class="guide-caution">'+escape(instructions.caution)+'</p>':'';
  const places=(districtPlaces[region] || []).map(id=>{
    const object=byObject[id];
    const name=objectLabel(object);
    return '<li><span>'+escape(name)+'</span>'+placeButton(id)+'</li>';
  }).join('');
  const placesList=places?'<details class="guide-places"><summary>Places on the map</summary><ul>'+places+'</ul></details>':'';
  const order=region==='metro' && agreement?'<p>'+escape(crewOrderText())+'</p>':'';
  setPanel('steps',instructions.goal,'<p>'+escape(tip)+'</p>'+placesList+'<ol class="guide-steps">'+steps+'</ol>'+caution+order+
    '<div class="panel-actions">'+button('Field Journal','journal',{glyph:'book'})+'</div>',{kicker:project?.region || 'Greenhaven'});
}
function renderJournal() {
  const count=resultCount();
  const items=REGION_IDS.map(id => {
    const project=PROJECTS[id];
    const result=progress.results[id];
    const recorded=project.agreements.find(agreement=>agreement.id===progress.agreements[id]);
    const note=recorded ? projectGuide(id,recorded.id).goal : project.problem;
    const agreementScore=agreementImpact(result);
    const details=result?'<p><strong>'+gradeLabel(result.grade)+'</strong> · '+escape(result.detail)+'</p>'+
      (agreementScore?'<p>Effect of your plan · '+escape(agreementScore)+'</p>':''):'';
    const perspectives=Object.entries(CONSULTATIONS[id]).map(([person,position])=>
      '<li><strong>'+escape(PEOPLE[person].name)+'</strong> · '+escape(position.place)+
      (heardIn(id).includes(person)?'<br>'+escape(position.note):' · Talk to this person')+'</li>').join('');

    const side=result?'<p>Optional job · '+escape(project.side.title)+(progress.sides[id]?' · Done.':'. '+escape(project.side.description))+'</p>':'';
    return '<details><summary>'+escape(project.title)+' <small>· '+escape(byRegion[id].name)+'</small></summary>'+
      '<p>'+escape(note)+'</p>'+(recorded?'<p><strong>Agreement</strong> · '+escape(recorded.title)+'</p>':'')+details+side+'<ul class="consultation-notes">'+perspectives+'</ul>'+
      (inGame()?button('Show steps','guide-'+id,{style:'small'})+
       button(result&&!progress.sides[id]?'Track extra job':'Mark next stop','track-'+id,{style:'small',glyph:'pin'}):'')+'</details>';
  });
  const heading=inGame()?'<p>'+count+' of 6 required district tests done. '+(count===6?'The Storm Response Station is ready.':'You can work on districts in any order.')+'</p>':'<p>Observations and results from Greenhaven.</p>';
  setPanel('journal','Field Journal',heading+'<div class="panel-list archive">'+items.join('')+'</div><div class="panel-actions">'+
    (count===6&&inGame()?button('Track response station','track-finale',{style:'primary',glyph:'pin'}):'')+button('Eco Encyclopedia','encyclopedia',{glyph:'book'})+'</div>',{wide:true,kicker:'Game journal'});
}
function renderEncyclopedia() {
  const html=ENCYCLOPEDIA.map((entry,index)=>'<details><summary>'+escape(entry.title)+'</summary><p>'+escape(entry.body)+'</p>'+
    (entry.quiz?'<p><strong>'+escape(entry.quiz.question)+'</strong></p><div class="quiz-options">'+entry.quiz.options.map((option,i)=>button(option,'quiz-'+index+'-'+i,{style:'small'})).join('')+'</div><p data-quiz-answer="'+index+'" aria-live="polite"></p>':'')+'</details>').join('');
  setPanel('encyclopedia','Eco Encyclopedia','<div class="panel-list">'+html+'</div>',{wide:true,kicker:'Field reference'});
}
function showEnding() {
  stopDialogue();
  const id=computeEnding(progress);
  const ending=ENDINGS[id];
  const stats=getStats(progress);
  const restoration=Object.values(stats).reduce((sum,n)=>sum+n,0);
  const score=activeRun?.submission;
  setPanel('ending',ending.title,'<p>'+escape(ending.line)+'</p><p><strong>Mayor Green</strong> · '+escape(ending.mayor)+'</p>'+
    '<div class="ending-stats">'+metricMarkup(stats)+'</div><p>Restoration '+restoration+' / 400'+(score?' · Overall '+Number(score.overall).toFixed(2):'')+'</p><p>'+escape(progress.finale.impacts?.length ? stormSummary(progress.finale.impacts) : progress.finale.detail)+'</p>'+
    '<div class="panel-actions">'+button('Explore the island','close',{style:'primary',glyph:'map'})+button('Field Journal','journal',{glyph:'book'})+
    (activeRun?button('Leaderboards','boards',{glyph:'award'}):'')+button('Title screen','title')+'</div>',{kicker:'Expedition complete'});
}

async function showRanked() {
  setPanel('ranked','Ranked Play','<p>Checking ranked play…</p><div class="panel-actions">'+button('Leaderboards','boards',{glyph:'award'})+'</div>');
  try {session=await ranked.status();}
  catch(error) {
    if(panel==='ranked') setPanel('ranked','Ranked Play','<p class="error">'+escape(error.message)+'</p>');
    return;
  }
  if(panel!=='ranked') return;
  renderRanked();
}
function renderRanked() {
  if(session?.username) {
    const run=session.run;
    setPanel('ranked','Ranked Play','<p>Signed in as <strong>'+escape(session.username)+'</strong>. Ranked time starts when you begin and includes time away.</p>'+
      '<div class="panel-actions">'+button(run?(run.ending?'View completed game':'Resume game'):'Start ranked game','rank-start',{style:'primary',glyph:'play'})+
      (run?button('New ranked game','rank-new'):'')+button('Leaderboards','boards',{glyph:'award'})+button('Sign out','rank-logout')+'</div><p class="error" id="rank-error" aria-live="polite"></p>');
  } else {
    setPanel('ranked','Ranked Play','<p>Compete for the best overall score, fastest time, or highest restoration score.</p><form id="rank-form">'+
      '<label class="form-field">Username<input id="rank-user" type="text" autocomplete="username" required maxlength="24"></label>'+
      '<label class="form-field">Password<input id="rank-pass" type="password" autocomplete="current-password" required maxlength="128"></label>'+
      '<div class="panel-actions"><button class="game-button primary" type="submit" name="operation" value="login">Sign in</button><button class="game-button" type="submit" name="operation" value="register">Create account</button>'+button('Leaderboards','boards',{glyph:'award'})+'</div>'+
      '<p class="error" id="rank-error" aria-live="polite"></p></form>');
  }
}
panelMount.addEventListener('submit',async event => {
  if(event.target.id!=='rank-form') return;
  event.preventDefault();
  if(runningAction) return;
  runningAction=true;
  const label=$('rank-error');
  label.textContent='';
  const operation=event.submitter?.value==='register'?'register':'login';
  try {
    session=await ranked[operation]($('rank-user').value,$('rank-pass').value);
    if(panel==='ranked') renderRanked();
  } catch(error) {if(label.isConnected)label.textContent=error.message;}
  finally {runningAction=false;}
});
async function beginRanked(fresh=false) {
  if(runningAction) return;
  runningAction=true;
  try {
    if(fresh || !session?.run) session=await ranked.start(fresh);
    if(session.run) startGame(null,session.run);
  } catch(error) {
    const label=$('rank-error');
    if(label)label.textContent=error.message;
    else toast(error.message);
  } finally {runningAction=false;}
}
function clockDuration(seconds) {
  const total=Math.round(seconds);
  return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
}
async function showBoards(board) {
  selectedBoard=board;
  const tabs='<div class="leader-tabs">'+[['overall','Overall'],['time','Time'],['restoration','Restoration']].map(([id,title])=>button(title,'board-'+id,{style:id===board?'small primary':'small'})).join('')+'</div>';
  setPanel('boards','Global Leaderboards',tabs+'<p>Loading results…</p>',{wide:true,kicker:'Ranked play'});
  try {
    const data=await ranked.board(board);
    if(panel!=='boards'||board!==selectedBoard) return;
    const rows=data.rows.map((row,index)=>'<tr><td>'+String(index+1)+'</td><td>'+escape(row.username)+'</td><td>'+Number(row.overall).toFixed(2)+'</td><td>'+clockDuration(row.time)+'</td><td>'+row.restoration+' / 400</td></tr>').join('');
    const table='<table class="leader-table"><thead><tr><th scope="col">Rank</th><th scope="col">Guardian</th><th scope="col">Overall</th><th scope="col">Time</th><th scope="col">Restoration</th></tr></thead><tbody>'+rows+'</tbody></table>';
    setPanel('boards','Global Leaderboards',tabs+(rows?table:'<p>No completed games this season.</p>')+'<div class="panel-actions">'+button('Ranked Play','ranked')+'</div>',{wide:true,kicker:'Ranked play'});
  } catch(error) {
    if(panel==='boards'&&board===selectedBoard)setPanel('boards','Global Leaderboards',tabs+'<p class="error">'+escape(error.message)+'</p>',{wide:true,kicker:'Ranked play'});
  }
}

stage.addEventListener('click',event => {
  const trigger=event.target.closest('[data-ui]');
  if(!trigger)return;
  const action=trigger.dataset.ui;
  sound('ui');
  if(action==='close') {closePanel();return;}
  if(action==='continue') {startGame(readStorage(guestKey));return;}
  if(action==='fresh') {startGame();return;}
  if(action==='title') {leaveGame();return;}
  if(action==='interact' && interaction) {interact(interaction);return;}
  if(action==='taxi-walk' && taxi?.pickup) {phone.close();walkTo(taxi.pickup);return;}
  if(action==='taxi-board') {boardTaxi();return;}
  if(action==='taxi-cancel') {cancelTaxi();return;}
  if(action==='rank-start') {beginRanked();return;}
  if(action==='rank-fresh') {beginRanked(true);return;}
  if(action==='rank-new') {
    setPanel('ranked','Start a new ranked game?','<p>Your completed records stay on the leaderboards. Your current ranked game will end.</p><div class="panel-actions">'+
      button('Start new game','rank-fresh',{style:'primary'})+button('Back','ranked')+'</div><p class="error" id="rank-error"></p>');
    return;
  }
  if(action==='rank-logout') {
    ranked.logout().then(value=>{session=value;if(activeRun)leaveGame();showRanked();}).catch(error=>toast(error.message));
    return;
  }
  if(action.startsWith('board-')) {showBoards(action.slice(6));return;}
  if(action.startsWith('guide-')) {openGuide(action.slice(6));return;}
  if(action.startsWith('go-to-')) {
    const target=byObject[action.slice(6)];
    closePanel();
    if(target) setWaypoint(objectPoint(target));
    return;
  }
  if(action.startsWith('track-')) {
    const id=action.slice(6);
    const target=id==='finale'?byObject['site-finale']:progress.results[id]&&!progress.sides[id]?byObject['side-'+id]:progress.agreements[id]?fieldTask(id).object:residentIn(id,missingVoices(id)[0])||lookupLead(id);
    closePanel();
    if(target) {setWaypoint(objectPoint(target));phone.open('atlas');}
    return;
  }
  if(action.startsWith('quiz-')) {
    const [,index,response]=action.split('-').map(Number);
    const quiz=ENCYCLOPEDIA[index].quiz;
    const label=panelMount.querySelector('[data-quiz-answer="'+index+'"]');
    label.textContent=response===quiz.answer?'That’s right.':'Try again using the field note above.';
    label.classList.toggle('good-text',response===quiz.answer);
    return;
  }
  openPanel(action);
});
panelMount.addEventListener('input',event => {
  const name=event.target.dataset.setting;
  if(!name)return;
  settings[name]=event.target.type==='checkbox'?event.target.checked:Number(event.target.value);
  refreshSettings();
  if(dialogue)renderDialogue();
});
$('brand-button').addEventListener('click',() => {
  if(closeProject)closeProject();
  else if(!visualTest)inGame()?openPanel('pause'):closePanel();
});
$('menu-button').addEventListener('click',() => {
  if(closeProject)closeProject();
  else if(!visualTest)panel?closePanel():openPanel('pause');
});
$('help-button').addEventListener('click',() => openPanel('how'));
$('sound-button').addEventListener('click',() => {settings.mute=!settings.mute;refreshSettings();sound('ui');});
$('quick-map').addEventListener('click',() => phone.isOpen()?phone.close():phone.open('atlas'));
$('quick-waypoint').addEventListener('click',() => {
  if(!local.waypoint || panel || dialogue || workDock || closeProject)return;
  phone.close();
  walkTo(local.waypoint);
});
$('quick-interact').addEventListener('click',() => {if(interaction)interact(interaction);});

document.addEventListener('keydown',event => {
  const k=event.code;
  if(k==='Escape') {
    if(panel)closePanel();
    else if(closeProject)closeProject();
    else if(phone.isOpen())phone.close();
    else if(dialogue||workDock)stopDialogue();
    else openPanel('pause');
    pressed.clear();event.preventDefault();return;
  }
  if(!inGame()||event.target.matches('input,textarea'))return;
  if(walkKeys[k]&&!halted()) {pressed.add(walkKeys[k]);event.preventDefault();}
  if(event.repeat)return;
  if(k==='KeyP'&&!panel&&!closeProject&&!dialogue&&!workDock) {phone.toggle();event.preventDefault();}
  if(k==='KeyE'&&!panel&&!closeProject) {
    if(dialogue)advanceDialogue();
    else if(interaction)interact(interaction);
    event.preventDefault();
  }
});
document.addEventListener('keyup',event => {if(walkKeys[event.code])pressed.delete(walkKeys[event.code]);});
window.addEventListener('blur',() => {pressed.clear();save();});
window.addEventListener('pagehide',save);
for(const key of document.querySelectorAll('[data-move]')) {
  const direction=key.dataset.move;
  key.addEventListener('pointerdown',event => {key.setPointerCapture(event.pointerId);pressed.add(direction);event.preventDefault();});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])key.addEventListener(event,() => pressed.delete(direction));
}

renderTitle();
requestAnimationFrame(frame);
