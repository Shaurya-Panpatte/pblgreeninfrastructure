import {regions,encyclopedia,metricNames} from './data.js';
import {fresh,load,save,settings,saveSettings,unlockAudio,sound} from './state.js';
import {createWorld} from './world.js';
import {puzzles,finale,mountPuzzle,el,button} from './puzzles.js';
import {work,workers,conversations,locals,spawn,local,mapPoints,regionAt} from './island.js';
import {mountDialogue} from './dialogue.js';
import {mountRain} from './rain.js';

const overlay=document.querySelector('#overlay'),hud=document.querySelector('#hud');
const world=createWorld(document.querySelector('#world'));
const prepare=s=>Object.assign(s,{
  plans:s.plans??[],supplies:s.supplies??[],
  planting:s.planting??work.map((job,i)=>{
    const slots=Array(job?.plots.length??0).fill(null);
    if(!s.completed.includes(i)||!job)return slots;
    if(i===1)job.need.forEach(j=>slots[j]=0);
    else job.need.forEach((tool,j)=>slots[j]=tool);
    return slots;
  })
});
let state=load();
if(state)prepare(state);
let current=0, scene='menu', screen='menu', transformStart=0, elapsed=state?.seconds??0;
const selectedTool=Array(6).fill(null);
const action=(label,fn,kind)=>button(label,()=>{unlockAudio();sound();fn();},kind);
const store=()=>{
  if(scene==='world'){state.region=current;state.position={x:world.player.x,y:world.player.y};}
  state.seconds=Math.floor(elapsed);
  state.indicators=progress();
  state.achievements=state.completed.map(i=>regions[i].badge);
  if(state.won)state.achievements.push('Eco Guardian of Greenhaven');
  state.encyclopedia=['Green infrastructure',...state.completed.flatMap(i=>regions[i].entries)];
  save(state);
};
const progress=()=>[17,20,28,15].map((base,i)=>Math.min(100,base+regions.reduce((sum,r,j)=>sum+(state?.finds[j].length===r.sites.length?1:0)+(state?.completed.includes(j)?r.gains[i]:0),0)+(state?.won?10:0)));
function panel(name,heading='',narrow=false){
  setScreen(name);world.active=false;world.stop();
  const shade=el('div','','shade'),body=el('section','','panel'+(narrow?' narrow':''));
  if(heading)body.append(el('h2',heading));
  shade.append(body);overlay.replaceChildren(shade);return body;
}
function footer(body,...buttons){const area=el('footer');area.append(...buttons);body.append(area);}
function main(){
  if(state)store();
  scene='menu';setScreen('menu');hud.hidden=true;world.active=false;world.stop();
  const menu=el('section','','menu'),nav=el('nav');
  menu.append(el('div','Greenhaven Island','eyebrow'),el('h1','ECO QUEST'),el('div','THE GREEN FRONTIER','subtitle'));
  if(state){
    nav.append(action('Continue',resumeCampaign,'primary'),action('New Game',confirmNew));
  }else nav.append(action('Play',start,'primary'));
  nav.append(action('How to Play',how),action('Eco Encyclopedia',()=>book(main)),action('Settings',()=>options(main)),action('Credits',credits));
  menu.append(nav);overlay.replaceChildren(menu);
}
function confirmNew(back=main){
  if(typeof back!=='function')back=main;
  const body=panel('reset','Begin a new expedition?',true);
  body.append(el('p','Starting over replaces the current campaign save.'));
  footer(body,action('Cancel',back),action('New Game',start,'primary'));
}
function start(){
  state=prepare(fresh());selectedTool.fill(null);elapsed=0;store();intro(0);
}
function resumeCampaign(){
  if(state.won){results();return;}
  if(!state.intro){intro(0);return;}
  enter(state.region,state.position);
}
function intro(index){
  scene='intro';
  if(index>0&&index<=regions.length){world.setComplete([]);world.position(local(index-1,0,3));world.setTargets([]);scene='preview';}
  const slides=[
    ['The mayor’s landing','Mayor Green','Welcome to Greenhaven. The island needs someone who can read the land and help it recover.'],
    ...regions.map(r=>[r.name,r.npc,r.sites[0][1]]),
    ['Restore Greenhaven','Mayor Green','You’re our Eco Guardian. Dr. Flora is just up the street. The island roads are open if you want to see what’s happening elsewhere.']
  ];
  const [title,speaker,line]=slides[index];
  const body=panel('intro','',true);
  body.append(el('div',speaker,'eyebrow'),el('h2',title),el('p',line));
  const finish=()=>{state.intro=true;store();enter(0);};
  footer(body,action('Skip introduction',finish),action(index===slides.length-1?'Begin expedition':'Next',index===slides.length-1?finish:()=>intro(index+1),'primary'));
}
function how(){
  const body=panel('how','How to Play',true);
  body.append(el('p','Click the ground to walk or click a person to approach and talk.'),el('p','WASD and arrows also move. E interacts nearby. Esc pauses.'),el('p','Follow the roads to any region. Hear what residents have seen, then help test a restoration plan.'));
  footer(body,action('Back',main));
}
function credits(){
  const body=panel('credits','Credits',true);
  body.append(el('p','Eco Quest: The Green Frontier'),el('p','An original Greenhaven adventure with procedural pixel art, synthesized music and field puzzles about green infrastructure.'));
  footer(body,action('Back',main));
}
function options(back){
  const body=panel('options','Settings',true),row=el('div','','row');
  for(const key of ['music','sound']){
    const label=()=> (key==='music'?'Music':'Sound effects')+' · '+(settings[key]?'On':'Off');
    const b=action(label(),()=>{settings[key]=!settings[key];saveSettings();b.textContent=label();b.setAttribute('aria-pressed',settings[key]);});
    b.setAttribute('aria-pressed',settings[key]);row.append(b);
  }
  body.append(row);footer(body,action('Back',back));
}
function book(back,selected='Green infrastructure'){
  const body=panel('book','Eco Encyclopedia'),layout=el('div','','book'),nav=el('nav'),article=el('article');
  const unlocked=new Set(['Green infrastructure',...regions.flatMap((r,i)=>state?.completed.includes(i)?r.entries:[])]);
  for(const title of Object.keys(encyclopedia)){
    const b=action(title+(unlocked.has(title)?'':' · Locked'),()=>book(back,title),title===selected?'selected':'');
    b.disabled=!unlocked.has(title);nav.append(b);
  }
  article.append(el('h3',selected));
  encyclopedia[selected].forEach((line,i)=>{
    const p=el('p');p.append(el('strong',['Definition','How it works','Benefits','Applications','Limitations'][i]+' — '),document.createTextNode(line));article.append(p);
  });
  layout.append(nav,article);body.append(layout);footer(body,action('Back',back),action('Eco Quiz',()=>quiz(()=>book(back,selected))));
}
function quiz(back){
  const body=panel('quiz','Eco Quiz',true),feedback=el('p','','feedback');
  body.append(el('p','Rainwater collects at the downhill curb after even small storms. Which treatment can receive and slow that flow?'));
  const row=el('div','','row'),next=action('Continue',back,'primary');next.hidden=true;
  for(const [name,text] of [['Rain garden','A planted depression catches runoff where it collects and lets it soak in or drain slowly.'],['Coastal dune','A dune buffers waves along a sandy shore. Think of a shallow planted basin.'],['Sealed asphalt','Water runs off sealed asphalt. Look for a place to collect it.']]){
    row.append(action(name,()=>{feedback.textContent=text;if(name==='Rain garden'){next.hidden=false;sound('complete');[...row.children].forEach(b=>b.disabled=true);}}));
  }
  body.append(row,feedback);footer(body,action('Back',back),next);
}
function objective(i){
  const r=regions[i],job=work[i];
  if(state.completed.includes(i))return ['Restored',''];
  if(!state.npcs.includes(i))return ['Explore',r.npc+' is nearby'];
  if(state.finds[i].length<r.sites.length)return [r.survey,state.finds[i].length+' / '+r.sites.length+' conversations'];
  if(!state.plans.includes(i))return [r.project,'Speak with '+r.npc];
  if(job&&!state.supplies.includes(i))return [r.project,job.supply+' available'];
  return [r.project,''];
}
function renderHud(){
  const left=el('div','','hudbox objective'),right=el('div','','hudbox metrics');
  const [mission,detail]=objective(current);
  left.append(el('div',regions[current].name,'region-name'),el('strong',mission));
  if(detail)left.append(el('small',detail));
  progress().forEach((value,i)=>{
    const label=el('label',metricNames[i]+' '+value),meter=el('meter');
    meter.max=100;meter.value=value;meter.setAttribute('aria-label',metricNames[i]);label.append(meter);right.append(label);
  });
  const controls=el('div','','hudbox controls');controls.id='context';controls.hidden=true;
  const quick=el('div','','mapcontrols');
  quick.append(action('Island map · '+state.completed.length+'/6',()=>worldMap(play)),action('Pause',pause));
  hud.replaceChildren(left,right,controls,quick);hud.hidden=false;
  const job=work[current];
  if(job?.tools&&state.supplies.includes(current)&&!state.completed.includes(current)){
    const tray=el('div','','field-tools'),index=current;
    job.tools.forEach((name,i)=>{
      const b=action(name,()=>{selectedTool[index]=selectedTool[index]===i?null:i;renderHud();},selectedTool[index]===i?'selected':'');
      b.draggable=true;
      b.addEventListener('dragstart',event=>{
        selectedTool[index]=i;
        event.dataTransfer.setData('application/x-greenhaven-tool',String(i));
      });
      tray.append(b);
    });
    hud.append(tray);
  }
  if(job&&current===1&&state.supplies.includes(1)&&!state.completed.includes(1)){
    const remaining=5-state.planting[1].filter(v=>v!==null).length;
    hud.append(el('div',remaining+' native saplings left','field-banner'));
  }
}
function setScreen(name){
  if(name!=='dialogue'){stopDialogue?.();stopDialogue=null;world.dialogue=false;}
  screen=name;document.querySelector('#game').dataset.screen=name;
}
function play(){
  scene='world';setScreen('world');overlay.replaceChildren();world.active=true;targets();renderHud();
}
function enter(index,point){
  const place=point??(index===0?spawn:local(index,-12,2));
  current=index;
  world.setComplete(state.completed);
  world.position(place);
  state.region=index;
  play();
}
let stopDialogue=null;
function talk(speaker,id,pages,choices=null,end=play){
  stopDialogue?.();world.stop();world.active=false;world.dialogue=true;setScreen('dialogue');
  stopDialogue=mountDialogue(overlay,world,{speaker,id,pages,choices,end});
}
const accept=(fn)=>[['I’ll help.',fn],['Maybe later.',play]];
function person(p,i,name,mark,action,wander=0){
  return {...p,type:'person',id:i,label:'Talk to '+name,mark,action,wander};
}
const fieldName=index=>['','Watch the crossing','Release test flow','','Watch a tide cycle'][index];
function targets(){
  const list=[];
  regions.forEach((r,i)=>{
    const p=mapPoints(i),lines=conversations[i],job=work[i];
    const heard=state.npcs.includes(i),survey=state.finds[i].length===r.sites.length,ready=state.plans.includes(i);
    const supplied=state.supplies.includes(i),done=state.completed.includes(i);
    const lead=()=>{
      if(done){talk(r.npc,i+1,lines.after);return;}
      if(!heard){
        talk(r.npc,i+1,lines.lead,accept(()=>{
          state.npcs.push(i);store();play();
        }));return;
      }
      if(!survey){
        const remaining=workers[i].filter((_,j)=>!state.finds[i].includes(j));
        talk(r.npc,i+1,[lines.lead[0],'I haven’t heard from '+remaining.join(' or ')+' yet.']);return;
      }
      if(!ready){
        talk(r.npc,i+1,lines.plan,accept(()=>{
          state.plans.push(i);store();play();
        }));return;
      }
      if(job)talk(r.npc,i+1,lines.plan,[['Any advice?',()=>talk(r.npc,i+1,[job.hint])],['See you later.',play]]);
      else talk(r.npc,i+1,lines.plan);
    };
    list.push(person(p.npc,i+1,r.npc,!heard||(survey&&!ready),lead));
    p.sites.forEach((place,j)=>{
      const name=workers[i][j],id=7+(i+j)%4,found=state.finds[i].includes(j);
      list.push(person(place,id,name,heard&&!found,()=>{
        talk(name,id,lines.sites[j],null,()=>{
          if(!state.finds[i].includes(j)){
            state.finds[i].push(j);store();sound('complete');
          }
          play();
        });
      },j%2===0?10:0));
    });
    const [name,rumor]=locals[i];
    list.push(person(local(i,-4,4),7+(i+1)%4,name,false,()=>talk(name,7+(i+1)%4,[rumor]),32));
    if(i===0||i===5){
      for(const [j,offset] of [-4,4,9].entries()){
        const names=['Jo','Val','Paz'], id=8+j;
        list.push(person(local(i,offset,5),id,names[j],false,()=>talk(names[j],id,[
          ['I’m headed down the central road. There’s always a breeze by the bend.','We could use some shade on this side of the street.','The side roads stay open if you want to take the long way around.'][j]
        ]),12+j*5));
      }
    }
    if(!job){
      list.push({...p.project,type:'project',label:'Examine '+r.project,mark:ready&&!done,action:()=>{
        if(!ready){lead();return;}
        challenge(puzzles[i],done?play:()=>restore(i),play);
      }});
      return;
    }
    if(ready&&!supplied)list.push({...p.supply,type:'supply',art:job.art,label:'Collect '+job.supply,mark:true,action:()=>{
      state.supplies.push(i);sound('build');store();play();
    }});
    if(!supplied)return;
    if(!done){
      p.spots.forEach((p,j)=>{
        const value=state.planting[i][j],kind=i===4?['Sheltered mud','Tidal creek','Open channel','Sandy ridge'][j]:i===2?['Inlet basin','Shallow basin','Outlet basin'][j]:'Planting ground';
        list.push({...p,type:'plot',label:kind,action:()=>place(i,j,i===1?0:selectedTool[i]),drop:tool=>place(i,j,tool),value});
      });
      const test=i===1?local(i,-4,4):i===2?local(i,-2,2):local(i,6,4);
      list.push({...test,type:'test',label:fieldName(i),mark:true,action:()=>testField(i)});
    }
  });
  if(state.completed.length===6){
    list.push(person(local(5,4,5),6,'Mayor Green',true,finalBrief));
  }
  world.setTargets(list);
  world.setProjects(state.planting.map((array,i)=>state.plans.includes(i)||state.completed.includes(i)?array:[]));
}
function fieldNote(text){
  hud.querySelector('.field-banner')?.remove();
  hud.append(el('div',text,'field-banner'));
}
function place(i,j,tool){
  if(!state.supplies.includes(i)||state.completed.includes(i))return;
  const job=work[i],slots=state.planting[i];
  if(tool===null||tool===undefined){
    if(slots[j]===null){fieldNote('Choose a material first.');return;}
    slots[j]=null;
  }else{
    if(tool<0||tool>=(job.tools?.length??1))return;
    if(i===1&&slots[j]===null&&slots.filter(v=>v!==null).length>=5){fieldNote('Move a sapling from another spot.');return;}
    slots[j]=slots[j]===tool?null:tool;
  }
  store();sound('build');targets();renderHud();
}
function testField(i){
  const a=state.planting[i];
  if(i===1){
    const gap=work[i].need.findIndex(j=>a[j]!==0);
    world.showEffect({type:'deer',travel:gap<0?8:gap+(gap>=3?1:0)});
    if(gap<0){restore(i);return;}
    fieldNote('The deer turns back at a gap in cover.');
  }else if(i===2){
    if(work[i].need.every((n,j)=>a[j]===n)){restore(i);return;}
    fieldNote(a[0]!==0?'Sediment washes past the inlet.':a[1]!==1?'The flow stays cloudy across the middle basin.':'Water collects before it can reach the river.');
  }else{
    world.showEffect({type:'tide',cover:[...a]});
    if(work[i].need.every((n,j)=>a[j]===n)){restore(i);return;}
    fieldNote(a[2]!==null?'The open channel needs room to carry the tide.':a[3]!==1?'Sand is still spilling through the bare dune.':'Waves still reach exposed mud in the sheltered flats.');
  }
}
function challenge(definition,finish,close){
  const body=panel('puzzle');
  if(scene==='final')body.append(el('div','The Greenhaven Project · '+(state.final+1)+' of 3','eyebrow'));
  if(definition==='rain')mountRain(body,{finish,close,sound});
  else mountPuzzle(body,definition,{finish,close,sound});
}
function restore(index){
  const r=regions[index];
  if(state.completed.includes(index)){play();return;}
  state.completed.push(index);store();sound('unlock');
  world.setComplete(state.completed);targets();renderHud();
  fieldNote(r.badge+' badge awarded');
  talk(r.npc,index+1,[
    ...conversations[index].after,
    ...(state.completed.length===6?['The mayor is bringing everyone together in Eco Metropolis. I hear a storm’s on the way.']:[])
  ]);
}
let resumePaused=play;
function pause(resume=play){
  if(typeof resume!=='function')resume=play;
  resumePaused=resume;
  const back=()=>pause(resume);
  const body=panel('pause','Paused',true);
  const row=el('div','','row');row.append(action('Resume',resume,'primary'),action('World Map',()=>worldMap(back)),action('Field Journal',()=>journal(back)),action('Eco Encyclopedia',()=>book(back)),action('Settings',()=>options(back)),action('Main Menu',main));body.append(row);
}
function journal(back,index=current){
  const body=panel('journal','Field Journal');
  const row=el('div','','row');
  regions.forEach((r,i)=>row.append(action(r.name,()=>journal(back,i),i===index?'selected':'')));
  body.append(row);
  if(!state.finds[index].length)body.append(el('p','No field notes yet.'));
  else for(const j of state.finds[index]){
    const item=el('article','','journal-note');
    item.append(el('h3',workers[index][j]),el('p',conversations[index].sites[j][0]));
    body.append(item);
  }
  footer(body,action('Back',back));
}
function worldMap(back){
  const body=panel('map','Greenhaven'),grid=el('div','','mapgrid');
  body.parentElement.classList.add('map-shade');
  const active=state.completed.length;
  regions.forEach((r,i)=>{
    const status=state.completed.includes(i)?'Restored':state.npcs.includes(i)?'In progress':'Open';
    const cell=el('div','','map-label'+(i===current?' current':''));
    cell.append(el('strong',(i+1)+'. '+r.name),el('small',status+(i===current?' · Here':'')));
    grid.append(cell);
  });
  body.append(el('p',state.completed.length+' / 6 regions restored · '+objective(current)[0]),grid);
  footer(body,action('Back',back));
  if(active===6)body.querySelector('footer').append(el('small','Meet Mayor Green at the plaza in Eco Metropolis.'));
}
function finalBrief(){
  if(state.won){results();return;}
  if(state.completed.length!==6)return;
  scene='final';hud.hidden=true;
  const body=panel('final','The Greenhaven Project',true);
  body.append(el('p','A major storm is approaching. Slow the urban runoff, protect habitat connections and finish the downstream plan before the storm reaches the coast.'));
  const line=el('div','','mapgrid');
  regions.forEach(r=>line.append(el('span',r.name,'eyebrow')));
  body.append(line);
  footer(body,action('Back to island',play),action('Continue project',finalStage,'primary'));
}
function finalStage(){
  const stage=state.final;
  challenge(finale[stage],()=>{
    state.final++;
    if(state.final===3){state.won=true;store();cinematic();}
    else{store();finalStage();}
  },finalBrief);
}
function cinematic(){
  scene='cinematic';hud.hidden=true;transformStart=performance.now();
  sound('award');
  const body=panel('cinematic','Greenhaven is growing',true);
  body.parentElement.classList.add('cinematic');
  footer(body,action('See results',results,'primary'));
}
function results(){
  scene='results';hud.hidden=true;
  const body=panel('results','Greenhaven has been restored!');
  body.append(el('div','Eco Guardian of Greenhaven','eyebrow'),el('p','Your journey has shown that a greener future is built one decision at a time.'));
  const row=el('div','','row');progress().forEach((value,i)=>row.append(el('span',metricNames[i]+' '+value+'/100 · ')));
  body.append(row,el('small','Expedition time '+Math.floor(state.seconds/60)+'m '+state.seconds%60+'s · Indicators are game scores.'));
  footer(body,action('Play Again',()=>confirmNew(results),'primary'),action('View Achievements',achievements),action('Return to Main Menu',main));
}
function achievements(){
  const body=panel('awards','Achievements',true);
  const list=el('ul');regions.filter((_,i)=>state.completed.includes(i)).forEach(r=>list.append(el('li',r.badge)));
  if(state.won)list.append(el('li','Eco Guardian of Greenhaven'));
  body.append(list);footer(body,action('Back',results));
}
const movement=new Set(['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright']);
window.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(key==='escape'){
    if(screen==='world')pause();
    else if(screen==='pause')resumePaused();
    else if(screen==='dialogue')play();
    else if(screen==='puzzle'){
      const previous=screen, view=overlay.firstElementChild;
      pause(()=>{setScreen(previous);overlay.replaceChildren(view);});
    }
    return;
  }
  if(!world.active)return;
  if(movement.has(key)){e.preventDefault();world.keys.add(key);}
  if(key==='e'&&!e.repeat){e.preventDefault();world.interact();}
});
window.addEventListener('keyup',e=>world.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>world.stop());
window.addEventListener('pagehide',()=>{if(state&&scene!=='menu')store();});
let last=performance.now();
function frame(now){
  const dt=Math.min(.06,(now-last)/1000);last=now;
  if(state&&!state.won&&scene!=='menu'&&screen!=='pause'&&!document.hidden)elapsed+=dt;
  if(scene==='world'){
    world.update(dt);
    const location=regionAt(world.player);
    if(world.active&&location!==current){current=location;state.region=current;renderHud();}
    const hint=world.active?world.closeTarget():null;
    const status=document.querySelector('#context');
    if(status){
      status.hidden=!hint;
      if(hint&&status.textContent!==hint.label)status.textContent=hint.label;
    }
  }
  const completed=state?.completed??[];
  const visible=new Set(scene==='cinematic'?completed.slice(0,Math.floor((now-transformStart)/400)):completed);
  world.draw(now/1000,screen==='map'?'map':scene==='preview'?'world':scene,visible,screen==='map'?current:-1);
  requestAnimationFrame(frame);
}
main();requestAnimationFrame(frame);


