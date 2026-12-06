import {sound} from './state.js';
import {centers,COLS,ROWS,TILE as T,mapPoints,regionAt,local,spawn,work} from './island.js';
import {rect,seed,tree,sprite,vegetation,car,deer} from './pixel.js';

const VW=640,VH=360, WIDTH=COLS*T, HEIGHT=ROWS*T;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const center=(x,y)=>({x:x*T+8,y:y*T+8});
const streets=[0,5];
const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
const buildings=[];
for(const i of [0,3,4,5]){
  const positions=i===4?[[-9,-9,6,4],[0,-10,5,4],[-9,7,6,4]]:i===3?[[-9,-9,5,4],[-2,-8,4,3],[5,-7,5,4],[-3,7,6,4]]:
    [[-10,-9,6,5],[-2,-9,5,5],[5,-8,6,5],[-11,7,6,4],[-3,8,6,5],[6,7,6,5]];
  positions.forEach(([dx,dy,w,h],j)=>buildings.push({i,j,x:centers[i][0]+dx,y:centers[i][1]+dy,w,h}));
}
const within=(x,y,b)=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h;
const land=(x,y)=>x>3&&x<COLS-4&&y>3&&y<ROWS-4&&(
  ((x-53)/49)**2+((y-37)/35)**2<1+Math.sin(y*.33)*.037+Math.sin(x*.27)*.032||
  centers.some(([cx,cy])=>((x-cx)/17)**2+((y-cy)/14)**2<1)
);
function riverLine(y){return 89+Math.round(Math.sin(y*.13)*2+Math.sin(y*.31)*1.5);}
const riverWater=(x,y)=>y>=8&&y<=50&&Math.abs(x-riverLine(y))<=1;
const coastWater=(x,y)=>x>=91&&y>=50&&y<=57;
const water=(x,y)=>!land(x,y)||riverWater(x,y)||coastWater(x,y);
const bridge=(x,y)=>riverWater(x,y)&&(y===23||y===24||y===38||y===39);
const routeRoad=(x,y)=>{
  if(([23,24,38,39,55,56].includes(y)&&x>=12&&x<=96)||([23,24,53,54,82,83].includes(x)&&y>=17&&y<=61))return true;
  return false;
};
const hard=(x,y)=>(water(x,y)&&!bridge(x,y))||buildings.some(b=>within(x,y,b));
const grounds=[
 ['#93958a','#a3a396','#777e76'],['#66824d','#779356','#516d49'],['#70865d','#7e9769','#617452'],
 ['#b18a59','#c59c66','#947250'],['#c0a477','#ccb284','#9f936b'],['#849780','#96a28a','#697f70']
];
const cityRoofs=['#915f54','#4e7380','#b48759','#795d69','#58786f','#606780'];
function house(g,b,healthy){
  const {i,j,x,y,w,h}=b,left=x*T+1,top=y*T+2,width=w*T-2,height=h*T-2;
  const roof=i===3?'#a16d4f':i===4?'#6c7781':healthy?'#527e58':cityRoofs[j%6];
  const edge=i===3?'#765645':'#414a53';
  rect(g,'#202d3559',left+5,top+10,width+4,height+2);
  rect(g,edge,left-2,top-1,width+4,height+2);
  rect(g,'#b48b6f',left,top+height-18,width,19);
  rect(g,j%2?'#e2ba8f':'#d3aa86',left+3,top+height-18,width-6,15);
  rect(g,'#313e4d',left+width/2-6,top+height-14,12,15);
  rect(g,'#7b5e57',left+width/2-4,top+height-13,8,12);
  rect(g,'#e7c08a',left+width/2+1,top+height-7,2,2);
  for(let n=9;n<width-9;n+=17)if(Math.abs(n-width/2)>11){
    rect(g,'#715758',left+n-1,top+height-15,9,8);
    rect(g,'#526f7b',left+n,top+height-14,7,6);
    rect(g,'#b8d1bd',left+n+1,top+height-14,2,5);
  }
  rect(g,roof,left,top,width,height-18);
  rect(g,'#252d405c',left,top+height-24,width,6);
  rect(g,'#fff0b955',left,top,width,3);
  for(let n=5;n<height-23;n+=6)rect(g,'#e4c19a38',left+3,top+n,width-6,1);
  if(healthy&&streets.includes(i)){
    for(let n=0;n<17;n++){
      const sx=left+5+seed(j,n)*(width-12),sy=top+7+seed(n,j+12)*(height-35);
      rect(g,n%3?'#86ab68':'#adc783',sx,sy,8,4);
      if(n%3===0)rect(g,'#f3c493',sx+3,sy,2,2);
    }
  }else{
    rect(g,'#454f57',left+width*.19,top+9,11,8);
    rect(g,'#bdba9e',left+width*.19,top+8,10,3);
  }
  if((i===0||i===5)&&j%2===0){
    for(let n=6;n<width-6;n+=7)rect(g,n%2?'#f6d69a':'#a96059',left+n,top+height-17,7,4);
    rect(g,'#d8af8788',left+7,top+height+2,22,3);
  }
  if(i===3&&healthy){
    rect(g,'#304b58',left+width-19,top+height-22,15,20);
    rect(g,'#8cb4b4',left+width-18,top+height-24,13,4);
    rect(g,'#c9dfc7',left+width-8,top+height-35,2,12);
  }
}
function pond(g,x,y,dirty=false){
  rect(g,'#545b4c',x-13,y-6,26,15);
  rect(g,dirty?'#776e4a':'#3e7880',x-11,y-5,22,12);
  rect(g,dirty?'#a79865':'#84aeaa',x-8,y-3,16,2);
  rect(g,'#c8d2a66b',x-5,y+3,9,1);
}
function stump(g,x,y){
  rect(g,'#624d40',x-4,y-3,9,6);rect(g,'#bd9370',x-4,y-5,9,4);
  rect(g,'#826047',x-1,y-4,3,2);rect(g,'#72604b',x-7,y+3,14,2);
}
function underpass(g,healthy){
  const {x,y}=local(1,0,1);
  rect(g,'#354548',x-17,y-8,34,20);rect(g,'#988878',x-17,y-10,34,4);
  rect(g,'#c8b39a',x-19,y-11,38,3);rect(g,'#7b6f5f',x-16,y-6,32,14);
  rect(g,'#303e43',x-10,y-5,20,12);rect(g,'#252f37',x-7,y-4,14,7);
  rect(g,healthy?'#778c58':'#9c8562',x-12,y+6,24,4);
  rect(g,'#a68f74',x-15,y-4,3,12);rect(g,'#a68f74',x+12,y-4,3,12);
}
function terrain(g,complete){
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
    const i=regionAt(center(x,y)), palette=grounds[i], n=seed(x,y),a=x*T,b=y*T;
    const isWater=water(x,y), isBridge=bridge(x,y), paved=routeRoad(x,y);
    const beach=!isWater&&dirs.slice(0,4).some(([dx,dy])=>water(x+dx,y+dy));
    const dirty=riverWater(x,y)&&y>=16&&y<39&&!complete.has(2);
    rect(g,isWater&&!isBridge?(dirty?(n>.55?'#6b826d':'#687d6b'):(n>.55?'#367983':'#387c85')):isBridge?'#aa8d69':paved?(streets.includes(i)?'#596370':'#aa956a'):beach?'#c4ae7e':palette[0],a,b,T,T);
    if(!isWater&&!paved&&!beach){
      rect(g,n>.52?palette[1]:palette[2],a+2+n*4,b+3+n*6,2+n*3,1);
      rect(g,'#f4de882e',a+10,b+12,3,1);
    }
    if(beach){rect(g,'#ded5a570',a+2,b+11,6,1);rect(g,'#f5daa3ad',a+11,b+7,3,1);}
    if(isBridge){rect(g,'#706759',a,b,16,1);rect(g,'#c5a779',a,b+7,16,1);}
    if(paved&&!isBridge&&!isWater){
      const horizontal=[23,24,38,39,55,56].includes(y);
      if(horizontal&&[23,38,55].includes(y)&&x%2===0)rect(g,streets.includes(i)?'#d3bf80':'#d7c18b',a,b+15,8,1);
      if(horizontal&&[23,56].includes(y))rect(g,'#e4d29663',a,b+(y===56?15:0),T,1);
      if(!horizontal&&x%2===1&&y%2===1)rect(g,'#dbcb9b88',a+15,b,1,9);
    }
    if(!isWater&&!paved&&!hard(x,y)&&!beach){
      const [cx,cy]=centers[i], distant=Math.abs(x-cx)>13||Math.abs(y-cy)>9;
      if(n>(distant?.82:.975)&&i!==3&&i!==4)tree(g,a+9,b+10,x+y);
      else if(n>.86&&(!streets.includes(i)||distant))vegetation(g,a+9,b+11);
      else if(streets.includes(i)&&!distant&&n>.76){rect(g,'#737c76',a+4,b+5,9,6);rect(g,'#b8ae93',a+5,b+5,7,1);}
      else if(n<.045)rect(g,i===3?'#dcbb82':'#efd19a',a+8,b+8,2,2);
    }
  }
  for(const b of buildings)house(g,b,complete.has(b.i));
  for(let i=0;i<6;i++){
    const p=mapPoints(i), healthy=complete.has(i);
    for(const [j,s] of p.sites.entries()){
      const x=s.x+10,y=s.y-5;
      if(i===0||i===5){
        if(j===0){
          rect(g,'#887d76',x-18,y-13,36,29);
          for(let k=-15;k<18;k+=6)rect(g,'#bab097',x+k,y-12,1,27);
          rect(g,'#7b5948',x-6,y+8,17,3);rect(g,'#4a5358',x-5,y+11,2,3);
          if(healthy)tree(g,x+8,y,1);
        }else if(healthy){pond(g,x,y);vegetation(g,x-10,y+6,'reed');vegetation(g,x+9,y+6,'reed');}
        else{pond(g,x,y,true);rect(g,'#4d5356',x-6,y+6,11,4);for(let k=0;k<4;k++)rect(g,'#968b70',x-5+3*k,y+6,1,4);}
      }else if(i===1){
        if(j===0)for(let k=0;k<6;k++){
          const dx=k*7-15,dy=(k*11)%19-10;
          if(healthy)vegetation(g,x+dx,y+dy,'sapling');else stump(g,x+dx,y+dy);
        }
        else {rect(g,'#a68b69',x-17,y-7,34,16);rect(g,'#b39974',x-12,y-5,25,4);}
      }else if(i===2||i===4){
        pond(g,x,y,!healthy&&i===2);
        for(let k=0;k<5;k++){
          if(healthy)vegetation(g,x-14+k*7,y+7,i===4?'mangrove':'reed');
          else rect(g,'#ad8a66',x-15+k*7,y+7,4,2);
        }
      }else{
        rect(g,'#927352',x-17,y-8,34,19);
        for(let k=0;k<6;k++){
          if(healthy)vegetation(g,x-14+k*6,y+7);
          else{rect(g,'#694f43',x-15+k*6,y+(k%3)*4-5,4,1);rect(g,'#694f43',x-12+k*6,y+(k%3)*4-5,1,5);}
        }
      }
    }
    for(const dx of [-13,13]){
      const s=local(i,dx,3);
      rect(g,'#443e3d',s.x-2,s.y-14,3,16);rect(g,'#765340',s.x-12,s.y-14,24,9);
      rect(g,'#e1b985',s.x-11,s.y-15,21,7);
      rect(g,'#75624f',s.x-7,s.y-12,13,1);rect(g,'#75624f',s.x+dx*.45,s.y-13,2,3);
      rect(g,'#75624f',s.x+dx*.55,s.y-12,2,1);
    }
    if(streets.includes(i)){
      for(const dx of [-12,-6,1,8,12]){
        const s=local(i,dx,5);
        rect(g,'#4d5559',s.x,s.y-16,2,17);rect(g,'#425056',s.x,s.y-17,8,2);
        rect(g,'#f7dc93',s.x+4,s.y-15,4,2);
        if(healthy)tree(g,s.x+10,s.y+8,dx%2===0?0:1);
      }
      const s=local(i,-1,1);
      for(let j=0;j<6;j++)rect(g,'#d6d4ae',s.x-10,s.y-4+j*5,16,2);
    }
  }
  underpass(g,complete.has(1));
}
export function createWorld(canvas){
  const g=canvas.getContext('2d'), surface=document.createElement('canvas');
  surface.width=WIDTH;surface.height=HEIGHT;
  const layer=surface.getContext('2d');
  const keys=new Set();
  const player={...spawn,face:1,moving:false};
  const camera={x:0,y:0};
  let targets=[],route=[],pending=null,step=0,complete=new Set(),projects=[],effect=null,clock=0,hover=null;
  let sceneryDirty=true;
  function position(point){
    Object.assign(player,point,{moving:false});stop();
    camera.x=clamp(player.x-VW/2,0,WIDTH-VW);camera.y=clamp(player.y-VH/2,0,HEIGHT-VH);
  }
  function stop(){route=[];pending=null;keys.clear();player.moving=false;}
  const blocked=(x,y)=>[-4,4].some(dx=>[-3,3].some(dy=>hard(Math.floor((x+dx)/T),Math.floor((y+dy)/T))));
  function pathTo(point){
    const sx=Math.floor(player.x/T),sy=Math.floor(player.y/T);
    const tx=clamp(Math.floor(point.x/T),0,COLS-1),ty=clamp(Math.floor(point.y/T),0,ROWS-1);
    const start=sy*COLS+sx,queue=[start],previous=new Int16Array(COLS*ROWS).fill(-2);
    previous[start]=-1;
    let best=start,nearest=Infinity;
    for(let j=0;j<queue.length;j++){
      const index=queue[j],x=index%COLS,y=Math.floor(index/COLS),d=(x-tx)**2+(y-ty)**2;
      if(d<nearest){best=index;nearest=d;}
      if(!d)break;
      for(const [dx,dy] of dirs){
        const nx=x+dx,ny=y+dy,id=ny*COLS+nx;
        if(previous[id]!==-2||hard(nx,ny)||hard(x+dx,y)||hard(x,y+dy))continue;
        previous[id]=index;queue.push(id);
      }
    }
    route=[];
    for(let n=best;n!==start;n=previous[n])route.unshift(center(n%COLS,Math.floor(n/COLS)));
    if(route.length)route.unshift(center(sx,sy));
    if(nearest===0&&!blocked(point.x,point.y))route.push(point);
  }
  function point(e){
    const b=canvas.getBoundingClientRect();
    return {x:(e.clientX-b.left)*VW/b.width+camera.x,y:(e.clientY-b.top)*VH/b.height+camera.y};
  }
  const actorAt=(a,t=clock)=>a.wander?{x:a.x+Math.sin(t*.72+a.id)*a.wander,y:a.y+Math.sin(t*.38+a.id)*4}:a;
  function at(p){
    return targets.filter(a=>!a.disabled&&sq(p,{...actorAt(a),y:actorAt(a).y-(a.type==='person'?12:3)})<(a.type==='plot'?11:18)**2)
      .sort((a,b)=>sq(p,actorAt(a))-sq(p,actorAt(b)))[0];
  }
  const activate=a=>{stop();a.action();};
  const closeTarget=()=>targets.filter(a=>!a.disabled&&sq(actorAt(a),player)<26**2).sort((a,b)=>sq(actorAt(a),player)-sq(actorAt(b),player))[0];
  canvas.addEventListener('pointermove',e=>{
    hover=api.active?at(point(e)):null;
    canvas.style.cursor=hover?'pointer':'crosshair';
  });
  canvas.addEventListener('pointerleave',()=>{hover=null;});
  canvas.addEventListener('click',e=>{
    if(!api.active)return;
    const p=point(e),a=at(p);
    if(a&&sq(actorAt(a),player)<29**2){activate(a);return;}
    pending=a??null;pathTo(a?actorAt(a):p);
  });
  canvas.addEventListener('dragover',e=>{if(api.active)e.preventDefault();});
  canvas.addEventListener('drop',e=>{
    if(!api.active)return;
    e.preventDefault();
    const tool=e.dataTransfer.getData('application/x-greenhaven-tool'),target=at(point(e));
    if(tool&&target?.drop)target.drop(Number(tool));
  });
  function update(dt){
    if(api.active){
      const held=(...k)=>k.some(v=>keys.has(v));
      let dx=Number(held('d','arrowright'))-Number(held('a','arrowleft'));
      let dy=Number(held('s','arrowdown'))-Number(held('w','arrowup'));
      if(dx||dy){route=[];pending=null;}
      else{
        while(route.length&&sq(route[0],player)<6)route.shift();
        if(pending&&!route.length&&sq(actorAt(pending),player)>=28**2&&pending.wander)pathTo(actorAt(pending));
        if(route.length){dx=route[0].x-player.x;dy=route[0].y-player.y;}
      }
      const length=Math.hypot(dx,dy);
      player.moving=length>0;
      if(length){
        const pace=Math.min(116*dt,route.length?length:Infinity);
        const x=player.x+dx/length*pace,y=player.y+dy/length*pace;
        const ox=player.x,oy=player.y;
        if(!blocked(x,player.y))player.x=x;
        if(!blocked(player.x,y))player.y=y;
        player.moving=ox!==player.x||oy!==player.y;
        if(Math.abs(dx)>.05)player.face=Math.sign(dx);
        if(player.moving){step+=dt;if(step>.27){step=0;sound('step');}}
      }
      if(pending&&sq(actorAt(pending),player)<28**2)activate(pending);
    }
    camera.x+=(clamp(player.x-VW/2,0,WIDTH-VW)-camera.x)*Math.min(1,dt*8);
    camera.y+=(clamp(player.y-(api.dialogue?VH*.40:VH/2),0,HEIGHT-VH)-camera.y)*Math.min(1,dt*7);
  }
  function mark(x,y,color='#ffdf95'){
    rect(g,'#3b4547',x-4,y-2,9,6);rect(g,color,x-3,y-3,7,4);rect(g,color,x-1,y+1,3,2);
  }
  function plotArt(a,p,t){
    const {x,y}=p,i=a.region;
    if(i===1){
      rect(g,'#8e805c',x-7,y-5,14,10);rect(g,'#cbb078',x-6,y-4,12,1);
      if(a.value!==null)vegetation(g,x,y+3,'sapling');
    }else if(i===2){
      pond(g,x,y,a.value===null||a.value===0);
      if(a.value===0)for(let j=-8;j<10;j+=4)rect(g,'#c4ad88',x+j,y+(j%3),3,2);
      if(a.value===1)for(let j=-8;j<10;j+=5)vegetation(g,x+j,y+5,'reed');
    }else{
      if(a.kind==='ridge')rect(g,'#d6b97c',x-10,y-6,20,13);
      else{rect(g,a.kind==='channel'?'#34727f':'#678b78',x-10,y-6,20,12);rect(g,'#b6cda598',x-8,y+Math.sin(t*2),15,1);}
      if(a.value!==null)vegetation(g,x,y+3,a.value===0?'mangrove':'grass');
    }
  }
  function animated(t){
    const startX=Math.max(0,Math.floor(camera.x/T)-1),startY=Math.max(0,Math.floor(camera.y/T)-1);
    for(let y=startY;y<Math.min(ROWS,startY+25);y++)for(let x=startX;x<Math.min(COLS,startX+43);x++){
      if(!water(x,y)||bridge(x,y))continue;
      const n=seed(x,y);
      if(n<.7){
        const k=(t*(riverWater(x,y)?14:5)+n*12)%T;
        rect(g,n>.51?'#b9ded9a0':'#79aeca65',x*T+n*4,y*T+k,4+n*8,1);
      }
      if(land(x-1,y)&&!water(x-1,y))rect(g,'#afd3ba83',x*T+1,y*T+(t*8+y*3)%T,3,5);
    }
    const bandX=Math.floor(camera.x/72),bandY=Math.floor(camera.y/43);
    for(let j=bandY-1;j<bandY+11;j++)for(let i=bandX-1;i<bandX+12;i++){
      const n=seed(i,j),x=i*72+Math.sin(t*.8+n*7)*8+n*18,y=j*43+Math.cos(t+n*7)*3+n*17;
      if([0,14,28].some(dx=>land(Math.floor((x+dx)/T),Math.floor(y/T))))continue;
      rect(g,'#8dbdc284',x,y,15+n*9,1);
      rect(g,'#92bfc36e',x+12,y-1,9+n*6,1);
      rect(g,'#b9d9d277',x+26,y,6+n*4,1);
    }
    for(const [i,assignment] of projects.entries()){
      if(!work[i])continue;
      const spots=mapPoints(i).spots;
      if(i===2){
        const a=spots[0],b=spots.at(-1);
        const outX=riverLine(Math.floor(b.y/T))*T;
        rect(g,'#4b675e',a.x-21,a.y-2,outX-a.x+21,5);
        rect(g,'#645d54',a.x-24,a.y-6,12,10);rect(g,'#3f5055',a.x-16,a.y-5,5,8);
      }
      spots.forEach((p,j)=>plotArt({region:i,value:assignment[j]??null,kind:j===3?'ridge':j===2?'channel':'flat'},p,t));
      if(i===2){
        const a=spots[0],b=spots.at(-1),outX=riverLine(Math.floor(b.y/T))*T;
        const span=(assignment[2]===2?outX:b.x)-a.x+19;
        for(let k=0;k<8;k++){
          const d=(t*23+k*18)%span;
          const clarity=assignment[0]===0&&d>26&&assignment[1]===1&&d>70;
          rect(g,clarity?'#9ad1bd':'#c5a276',a.x-19+d,a.y-1+k%3,4,1);
        }
      }
    }
    if(effect){
      const d=t-effect.start;
      if(effect.type==='deer'&&d<3.3){
        const p=local(1,-4+Math.min(d/3,1)*effect.travel,1);
        deer(g,p.x,p.y+4,t);
      }
      if(effect.type==='tide'&&d<3){
        for(const [j,p] of mapPoints(4).spots.entries()){
          if(j===3)continue;
          const range=effect.cover[j]===0?5:12;
          rect(g,'#c1e3cc',p.x+range-Math.min(1,d%1)*range,p.y+4,3,11);
        }
      }
    }
    if(complete.has(1)){
      const p=local(1,-4+(t*.35)%8,1);
      deer(g,p.x,p.y+3,t);
    }
  }
  function drawWorld(t){
    if(sceneryDirty){terrain(layer,complete);sceneryDirty=false;}
    const cx=Math.round(camera.x),cy=Math.round(camera.y);
    g.drawImage(surface,cx,cy,VW,VH,0,0,VW,VH);
    g.save();g.translate(-cx,-cy);
    animated(t);
    const actors=[...targets.filter(a=>a.type!=='plot'),{...player,type:'player',id:0}];
    for(const i of streets)for(let j=0;j<3;j++){
      const d=((t*(19+j*3)+49*j)%280),side=j%2===0?1:-1;
      const p=local(i,0,2);
      actors.push({x:p.x+side*(d-140),y:p.y+side*6,type:'car',id:j,face:side});
    }
    actors.sort((a,b)=>actorAt(a,t).y-actorAt(b,t).y);
    for(const a of actors){
      const p=actorAt(a,t),{x,y}=p;
      if(x<cx-42||x>cx+VW+42||y<cy-30||y>cy+VH+35)continue;
      if(a.type==='person'||a.type==='player')sprite(g,x,y,a.id,t,a.wander||a.moving,a.wander?Math.sign(Math.cos(t*.72+a.id)):a.face??1);
      if(a.type==='car')car(g,x,y,['#cb805d','#729c9e','#b99c6b'][a.id],a.face);
      if(a.type==='supply'){
        rect(g,'#5a4842',x-11,y-9,22,10);rect(g,'#b0875e',x-9,y-9,18,7);rect(g,'#d8ad76',x-10,y-10,20,2);
        vegetation(g,x-4,y-4,a.art);vegetation(g,x+4,y-4,a.art);
      }
      if(a.type==='project'){
        rect(g,'#5c4a41',x-11,y-11,23,13);rect(g,'#aa815f',x-12,y-13,25,6);
        rect(g,'#c8dbb9',x-9,y-13,13,4);rect(g,'#638f79',x-6,y-12,5,1);
      }
      if(a.type==='test'){
        rect(g,'#464953',x-4,y-12,8,14);rect(g,'#a58a62',x-5,y-14,10,5);
        rect(g,'#d2d9a8',x-2,y-12,4,2);
      }
      if(a.mark||a===hover)mark(x,y-(a.type==='person'?40:23)+Math.sin(t*4)*2,a===hover?'#fff3c5':'#e7c682');
    }
    if(hover?.type==='plot')mark(hover.x,hover.y-16,'#f7df9a');
    if(route.length){const p=route.at(-1);rect(g,'#f0f0bdbe',p.x-3,p.y,7,1);rect(g,'#f0f0bdbe',p.x,p.y-3,1,7);}
    g.restore();
  }
  function drawOverview(t,mode,show,current){
    if(sceneryDirty){terrain(layer,complete);sceneryDirty=false;}
    rect(g,'#1f4b5b',0,0,VW,VH);
    for(let i=0;i<145;i++)rect(g,'#8db7ae32',seed(i,31)*VW+Math.sin(t+i)*3,seed(i,74)*VH,5+i%7,1);
    const w=mode==='menu'?407:430,h=w*HEIGHT/WIDTH, x=mode==='menu'?230:(VW-w)/2,y=mode==='menu'?29:12;
    g.drawImage(surface,x,y,w,h);
    if(mode==='menu'){
      const fade=g.createLinearGradient(0,0,410,0);
      fade.addColorStop(0,'#122e36');fade.addColorStop(.52,'#122e36f9');fade.addColorStop(1,'#122e3600');
      g.fillStyle=fade;g.fillRect(0,0,410,VH);return;
    }
    g.font='bold 8px monospace';g.textBaseline='middle';g.textAlign='center';
    centers.forEach(([tx,ty],i)=>{
      const px=x+tx*T/WIDTH*w,py=y+ty*T/HEIGHT*h;
      rect(g,'#253e46',px-8,py-7,16,15);
      rect(g,i===current?'#f1d28b':show.has(i)?'#a8cc85':'#aed0c5',px-6,py-5,12,11);
      g.fillStyle='#263c40';g.fillText(String(i+1),px,py);
    });
  }
  const api={
    active:false,dialogue:false,keys,player,position,stop,update,
    setTargets(list){targets=list;hover=null;},
    setComplete(list){complete=new Set(list);sceneryDirty=true;},
    setProjects(list){projects=list;},
    showEffect(config){effect={...config,start:clock};},
    closeTarget,
    interact(){const a=closeTarget();if(a)activate(a);},
    draw(t,mode='world',show=complete,current=-1){
      clock=t;g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;
      if(mode==='world')drawWorld(t);else drawOverview(t,mode,show,current);
    },
    portrait(canvas,id,t){const p=canvas.getContext('2d');p.clearRect(0,0,40,43);sprite(p,20,38,id,t);}
  };
  position(spawn);
  return api;
}



