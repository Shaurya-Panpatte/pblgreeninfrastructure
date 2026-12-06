const slot=(label,kind='soil')=>({label,kind});
import {deer,rect,tree,vegetation} from './pixel.js';
const design=(title,instruction,test,tools,slots,answer,outcomes,hint,columns=slots.length)=>({title,instruction,test,tools,slots,answer,outcomes,hint,columns});
const roof=design('Rooftop Revolution','Build from the roof deck upward. Drag a layer or select it and click a slot.','Rain test',
 ['Vegetation','Drainage layer','Waterproof membrane','Growing medium'],
 ['Roof deck contact','Water outlet level','Root zone','Exposed surface'].map(x=>slot(x)),
 [2,1,3,0],
 ['Water reaches the roof deck.','Water cannot reach the outlet.','Roots need a layer that holds moisture.','Soil needs living cover.'],
 'The membrane touches the deck. Put the free-draining layer immediately above it.',1);
const city=design('The Master Plan','Place one treatment at every site. Run the storm from roofs and streets to the low basin.','Test the block',
 ['Wetland','Urban trees','Rain garden','Permeable pavement','Green roof'],
 [slot('School roof','road'),slot('Hot sidewalk','road'),slot('Low-speed parking','road'),slot('Curb inlet'),slot('Downstream basin','water'),slot('Library roof','road')],[4,1,3,2,0,4],
 ['The school roof still sheds rapid runoff.','The walkway needs canopy shade at street level.','Parking needs a load-bearing surface that lets water through.','The curb needs a shallow planted depression to take the first flush.','The basin needs a larger treatment area for combined runoff.','The library roof still adds runoff downstream.'],
 'Start at the roofs. Shade the walkway and give remaining runoff two downstream places to slow.',3);
const flood=design('Hold Back the Flood','A storm is approaching. Improve the island’s main runoff route before the water reaches the estuary.','Run storm',
 ['Rain garden','Permeable pavement','Green roof','Sealed asphalt'],
 [slot('Urban roofs','road'),slot('Island parking courts','road'),slot('Downhill curb inlets')],[2,1,0],
 ['Too much runoff starts at the roofs.','Sealed parking makes runoff rise faster.','The downstream curb needs a place to catch street runoff.'],
 'Slow water at the source, let it pass through parking, then catch the rest downhill.');
const integrated=design('Link the Living Landscape','Keep the upstream flood controls and forest corridor. Finish the downstream link to the coast.','Test island',
 ['Riparian buffer','Mangroves','Constructed wetland','Bare embankment'],
 [slot('Riverbank below the forest'),slot('Low basin below the city','water'),slot('Sheltered estuary','water')],[0,2,1],
 ['Water reaches a bare bank and carries soil downstream.','The basin needs enough space to slow runoff from the improved city.','The estuary needs roots in the tidal zone to hold sediment and shelter wildlife.'],
 'Stabilize the riverbank, treat the city runoff in the low basin, and protect the sheltered tidal shore.');
export const puzzles=[roof,null,null,'rain',null,city];
export const finale=[flood,'corridor-final',integrated];
export const explanations={
 'Rooftop Revolution':'The membrane protects the deck. Drainage carries excess water away while the growing medium holds moisture for plants.',
 'The Master Plan':'Shade helps at street level. Roofs, permeable parking, a rain garden and a wetland manage runoff from source to outlet.',
 'Hold Back the Flood':'The roofs and parking slow runoff before it reaches the curb gardens. Less water arrives downstream at once.',
 'Link the Living Landscape':'Upstream storage eases pressure on the wetland, the forest links into a greener riverbank, and the sheltered estuary gains a living shoreline.'
};
const fieldTests={
  'Rooftop Revolution': [['Deck sealed',0,2],['Outlet clear',1],['Roots supported',2,3]],
  'Wetland Wonders': [['Sediment settles',0],['Flow slows',0,1],['Outlet drains',2]],
  'Catch the Rain': [['Roof runoff captured',0],['Water stored',0,1],['Overflow infiltrates',0,1,2]],
  'Mangrove Mission': [['Tide channel open',0],['Tidal bank sheltered',1,3],['Dune stable',2]],
  'The Master Plan': [['Roof runoff slowed',0,5],['Sidewalk shaded',1],['Street runoff intercepted',2,3],['Downstream flow treated',4]],
  'Hold Back the Flood': [['Source runoff slowed',0,1],['Downhill runoff intercepted',2]],
  'Link the Living Landscape': [['Bank protected',0],['Runoff treated',1],['Estuary sheltered',2]]
};
function el(tag,text,className){
  const node=document.createElement(tag);if(text)node.textContent=text;if(className)node.className=className;return node;
}
function button(label,click,kind=''){const b=el('button',label,kind);b.type='button';b.onclick=click;return b;}
export {el,button};

function treatmentArt(tool,kind,site=''){
  const art=el('canvas','','treatment-art');
  art.width=56;art.height=28;art.setAttribute('aria-hidden','true');
  paintTreatment(art,tool,kind,site);
  return art;
}
function paintTreatment(art,tool,kind,site=''){
  const c=art.getContext('2d');
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  c.clearRect(0,0,56,28);
  if(!tool&&site==='roof-layer'){
    rect('#d0d8c18a',1,19,54,1);
    for(let x=3;x<52;x+=5)rect('#566c72',x,19,2,1);
    return;
  }
  if(tool==='Waterproof membrane'||tool==='Drainage layer'||tool==='Growing medium'||tool==='Vegetation'){
    const color={'Waterproof membrane':'#758599','Drainage layer':'#b0a986','Growing medium':'#996849','Vegetation':'#629956'}[tool];
    rect('#112828',0,17,56,8);rect(color,0,13,56,7);
    for(let x=2;x<55;x+=7){
      rect('#ebdf9e88',x,15,3,2);
      if(tool==='Vegetation'){rect('#b1d477',x+1,6+x%3,2,8);rect('#86b567',x-1,9,6,2);}
    }
    return;
  }
  const ground=kind==='water'?'#367886':kind==='road'?'#777b80':'#a18355';
  rect(ground,0,13,56,13);
  for(let x=2;x<54;x+=10)rect('#f8e4a044',x,18+x%4,6,1);
  if(!tool){
    if(/roof/i.test(site)){
      rect('#5a5360',12,5,32,19);rect('#8c7773',14,5,28,14);
      rect('#c4ada0',15,6,26,2);rect('#d4bb8e',14,20,28,5);
      rect('#4f6774',19,21,5,3);rect('#4f6774',32,21,5,3);
    }else if(/parking|sidewalk/i.test(site)){
      rect('#505961',3,10,50,15);
      for(let j=4;j<53;j+=7)rect('#cec8a0',j,11,1,7);
      if(/sidewalk/i.test(site))rect('#c8b89e',3,20,50,4);
    }else if(/inlet|riverbank/i.test(site)){
      rect('#655e58',8,14,39,9);for(let j=9;j<47;j+=4)rect('#a9a28a',j,15,1,6);
    }
    return;
  }
  if(/roof|gutter/.test(tool.toLowerCase())){
    rect('#ceae7c',14,12,27,12);rect('#414c50',9,6,37,9);rect('#73955c',13,7,29,5);
    rect('#526977',39,13,4,12);return;
  }
  if(/cistern/.test(tool.toLowerCase())){
    rect('#234a53',17,6,23,19);rect('#7cb7b5',15,5,27,4);rect('#4c8994',20,9,4,12);return;
  }
  if(/wetland|pool|forebay|garden|basin/.test(tool.toLowerCase())){
    rect('#455e51',3,13,50,11);rect('#61a0a0',7,15,42,7);
    for(let x=10;x<48;x+=12){rect('#b4c66f',x,10,2,9);rect('#d5d998',x-2,10,4,2);}
    return;
  }
  if(/trees|grass|seedlings|buffer|shallows/.test(tool.toLowerCase())){
    for(let x=10;x<48;x+=14){
      rect('#745142',x+3,11,3,14);rect('#367854',x-2,6+x%4,14,10);rect('#8eb76e',x,5+x%4,9,5);
    }
    return;
  }
  for(let x=4;x<56;x+=9)rect('#d2e8c282',x,20,4,2);
}

function habitatArt(tile,planted=false){
  const art=el('canvas','','habitat-art');art.width=42;art.height=26;
  const g=art.getContext('2d');
  if(tile==='#'||tile==='B'){
    rect(g,'#4d5860',10,0,22,26);rect(g,'#e3c98e',20,0,2,7);rect(g,'#e3c98e',20,17,2,7);
    rect(g,'#81908b',8,0,2,26);rect(g,'#81908b',32,0,2,26);
    if(tile==='B'){
      rect(g,'#ba9674',2,9,38,12);rect(g,'#544d4d',4,11,34,7);
      rect(g,'#262e38',6,12,30,5);rect(g,'#88905d',1,19,40,3);
    }
  }else if(tile==='S'||tile==='E'){
    tree(g,12,24,0);tree(g,27,20,1);
  }else if(planted){
    vegetation(g,14,22,'sapling');vegetation(g,27,23,'sapling');
  }else{
    rect(g,'#d1b47d86',9,17,9,1);rect(g,'#d1b47d86',29,7,5,1);
  }
  return art;
}
export function mountPuzzle(panel,definition,{finish,close,sound}){
  const footer=el('footer'),left=el('div'),right=el('div');
  footer.append(left,right);
  const feedback=el('p','','feedback'); feedback.setAttribute('role','status');
  const readings=el('div','','readings');readings.hidden=true;
  const board=el('div','','board');
  let done=false;
  const trace=(cells)=>{
    cells.forEach((cell,index)=>{cell.style.setProperty('--delay',index*.12+'s');cell.classList.add('trace');});
  };
  function resetTrace(){
    board.querySelectorAll('.trace').forEach(b=>b.classList.remove('trace'));
    board.querySelector('.trail-animal')?.remove();
    readings.hidden=true;
  }
  const testResult=(ok,description,visited)=>{
    trace(visited);feedback.textContent=description;
    if(ok){done=true;sound('complete');run.disabled=true;next.hidden=false;}
  };
  const run=button('Test',()=>test());
  const next=button('Continue',finish,'primary');next.hidden=true;
  left.append(button('Back',close),button('Hint',()=>{if(!done)feedback.textContent=hint;}));
  right.append(run,next);
  let hint,test;
  if(typeof definition==='string'){

    const terrain=['..##...','.S#..E.','..B....','..#....','..#....'].join('');
    panel.append(el('h2','Reconnect the Island'),
      el('p','Plant native cover between the two habitats. Wildlife moves one square at a time and can cross the road only at the underpass.'));
    board.classList.add('habitat-landscape');board.style.gridTemplateColumns='repeat(7,1fr)';
    const planted=new Set(), limit=6, cells=[];
    const count=el('small');
    const refresh=()=>{count.textContent=(limit-planted.size)+' plantings left';};
    [...terrain].forEach((tile,i)=>{
      const names={S:'West habitat',E:'East habitat',B:'Underpass','#':'Road','.':'Open ground'};
      const b=button(tile==='.'||tile==='#'?'':names[tile],()=>{
        if(done||tile!=='.')return;
        resetTrace();
        if(planted.has(i))planted.delete(i);
        else if(planted.size<limit){planted.add(i);sound('build');}
        b.replaceChildren(habitatArt(tile,planted.has(i)));
        b.setAttribute('aria-label',planted.has(i)?'Native cover':'Open ground');
        b.classList.toggle('fitted',planted.has(i));refresh();
      },'tile');
      b.dataset.kind=tile==='#'?'road':tile==='.'?'soil':'plant';
      b.setAttribute('aria-label',names[tile]);
      b.classList.add('habitat-cell');
      b.append(habitatArt(tile));b.title=names[tile];
      if(tile!=='B'&&tile!=='.')b.setAttribute('aria-disabled','true');
      cells.push(b);board.append(b);
    });
    run.textContent='Track wildlife';hint='Connect cover to both ends of the underpass. Corners do not count as connections.';
    test=()=>{
      resetTrace();
      const start=terrain.indexOf('S'),end=terrain.indexOf('E');
      const queue=[start], parents=new Map([[start,null]]);
      for(let j=0;j<queue.length;j++){
        const i=queue[j];
        for(const n of [i-7,i+7,i%7?i-1:-1,i%7<6?i+1:-1]){
          if(parents.has(n)||(!planted.has(n)&&!'SEB'.includes(terrain[n]??'?')))continue;
          parents.set(n,i);queue.push(n);
        }
      }
      const ok=parents.has(end), visited=[];
      const destination=ok?end:queue.at(-1),path=[];
      for(let n=destination;n!==null;n=parents.get(n)){visited.unshift(cells[n]);path.unshift(n);}
      const animal=el('canvas','','trail-animal');animal.width=34;animal.height=25;
      deer(animal.getContext('2d'),14,22,0);board.append(animal);
      const width=board.getBoundingClientRect().width/7,height=board.getBoundingClientRect().height/5;
      animal.animate(path.map(i=>({transform:'translate('+(i%7*width)+'px,'+(Math.floor(i/7)*height)+'px)'})),{duration:Math.max(500,path.length*210),fill:'forwards'});
      testResult(ok,ok?'Wildlife reached the second habitat through continuous cover and the underpass.':'Wildlife stops at a gap, exposed ground, or the road. Follow the highlighted cover from the west habitat.',
        ok?visited:queue.map(i=>cells[i]));
    };
    refresh();panel.append(count,board);
  }else{
    const {title,instruction,tools,slots,answer,outcomes,columns}=definition;
    panel.append(el('h2',title),el('p',instruction));
    board.style.gridTemplateColumns='repeat('+columns+',1fr)';
    const palette=el('div','','palette'), placed=slots.map(()=>null), nodes=[];
    let selected=null;
    const select=i=>{selected=i;[...palette.children].forEach((b,j)=>b.classList.toggle('selected',i===j));};
    const place=(i,tool)=>{
      if(done||tool===null||!Number.isInteger(tool)||!tools[tool])return;
      resetTrace();
      placed[i]=placed[i]===tool?null:tool;
      nodes[i].querySelector('strong').textContent=tools[placed[i]]??'';
      nodes[i].classList.toggle('fitted',placed[i]!==null);
      paintTreatment(nodes[i].querySelector('canvas'),tools[placed[i]],slots[i].kind,columns===1?'roof-layer':slots[i].label);
      sound('build');
    };
    tools.forEach((name,i)=>{
      const b=button(name,()=>select(i));
      b.prepend(treatmentArt(name,'soil'));
      b.draggable=true;b.ondragstart=e=>{select(i);e.dataTransfer.setData('text/plain',String(i));};
      palette.append(b);
    });
    slots.forEach(({label,kind},i)=>{
      const b=button('',()=>place(i,selected),'tile');
      b.dataset.kind=kind;b.setAttribute('aria-label',label);
      b.append(treatmentArt(null,kind,columns===1?'roof-layer':label),el('small',label),el('strong'));
      b.ondragover=e=>e.preventDefault();
      b.ondrop=e=>{e.preventDefault();const value=e.dataTransfer.getData('text/plain');if(value)place(i,Number(value));};
      nodes.push(b);board.append(b);
    });
    run.textContent=definition.test;hint=definition.hint;
    test=()=>{
      resetTrace();
      const first=answer.findIndex((tool,i)=>tool!==placed[i]);
      readings.replaceChildren(...fieldTests[title].map(([label,...indices])=>{
        const pass=indices.every(i=>placed[i]===answer[i]);
        const result=el('span',label+(pass?' ✓':' · at risk'),pass?'passing':'at-risk');
        return result;
      }));
      readings.hidden=false;
      testResult(first===-1,first===-1?explanations[title]:outcomes[first],first===-1?nodes:nodes.slice(0,first+1));
    };
    if(columns===1)board.classList.add('cross-section');
    if(title==='The Master Plan')board.classList.add('district-model');
    panel.append(palette,board);
  }
  panel.append(readings,feedback,footer);
}

