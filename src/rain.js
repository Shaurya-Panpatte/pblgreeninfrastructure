import {el,button} from './puzzles.js';
import {rect,vegetation} from './pixel.js';

export function mountRain(panel,{finish,close,sound}){
  const art=el('canvas','','storm-diagram');art.width=330;art.height=148;
  art.setAttribute('aria-label','Roof, water tank, and planted infiltration basin');
  const ctx=art.getContext('2d'), paint=(color,x,y,w,h)=>rect(ctx,color,x,y,w,h);
  const status=el('p','','feedback');status.setAttribute('role','status');
  const footer=el('footer'),left=el('div'),right=el('div');
  const diagram=el('div','','pipe-scene');
  let inlet=0,outlet=0,trial=0,done=false,raf=0;
  const gate=button('Turn downpipe',()=>{if(done)return;inlet=(inlet+1)%3;change();},'pipe-control inlet');
  const valve=button('Turn overflow',()=>{if(done)return;outlet=(outlet+1)%3;change();},'pipe-control outlet');
  const change=()=>{trial=0;status.textContent='';sound('build');};
  const next=button('Continue',finish,'primary');next.hidden=true;
  const run=button('Storm test',()=>{
    trial=performance.now();sound('build');
    status.textContent=inlet!==1?'Roof water misses the tank.':outlet!==2?'The tank fills, but overflow misses the planted basin.':'The tank holds water for dry days, and the overflow soaks into the planted basin.';
    if(inlet===1&&outlet===2){done=true;run.disabled=true;next.hidden=false;sound('complete');}
  });
  left.append(button('Back',()=>{cancelAnimationFrame(raf);close();}),button('Hint',()=>{
    status.textContent=inlet!==1?'Turn the roof pipe toward the tank inlet.':'Turn the overflow pipe downhill toward the plants.';
  }));
  right.append(run,next);footer.append(left,right);
  diagram.append(art,gate,valve);
  panel.classList.add('rain-panel');
  panel.append(el('h2','Catch the Rain'),el('p','Turn both pipes, then watch where the rain goes.'),diagram,status,footer);
  function line(points,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='bevel';ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  }
  const pipeIn=()=>[[117,58],[125,58],[125,77],[[125,106],[167,77],[101,77]][inlet]];
  const pipeOut=()=>[[220,95],[[220,119],[220,70],[264,114]][outlet]];
  const water=(points,time,count)=>{
    const lengths=points.slice(1).map(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1]));
    const total=lengths.reduce((a,b)=>a+b,0);
    for(let j=0;j<count;j++){
      let pos=(time*42+j*total/count)%total,k=0;
      while(pos>lengths[k])pos-=lengths[k++];
      const r=pos/lengths[k],[x,y]=points[k],[tx,ty]=points[k+1];
      paint('#bce7d7',x+(tx-x)*r,y+(ty-y)*r,3,2);
    }
  };
  function draw(now){
    if(!diagram.isConnected){
      if(document.querySelector('#game').dataset.screen==='pause')raf=requestAnimationFrame(draw);
      return;
    }
    const time=trial?Math.max(0,(now-trial)/1000):0;
    paint('#73999b',0,0,330,148);paint('#a6b3a0',0,106,330,42);
    paint('#b79666',0,116,330,32);paint('#785e4d',0,138,330,10);
    for(let i=0;i<25;i++)paint('#d2b382',i*14,125+i%4*3,5,1);
    paint('#d8bd91',27,55,89,62);
    line([[13,63],[70,24],[124,57]],'#4f454b',12);
    line([[13,58],[70,20],[124,53]],'#9b6254',8);
    paint('#647b80',42,76,19,19);paint('#b3ccc1',44,78,6,14);
    paint('#69554d',78,85,23,32);paint('#cba57f',81,89,3,25);
    paint('#4b6873',164,78,58,44);paint('#38606e',168,80,51,41);
    paint('#789ca0',166,76,54,5);paint('#adbbb0',168,80,5,37);
    if(trial&&inlet===1){
      const h=Math.min(31,Math.max(0,(time-.65)*15));
      paint('#60aaa9',176,117-h,39,h);paint('#b2d4c5',177,117-h,36,1);
    }
    paint('#756447',256,118,56,13);paint('#638b67',257,113,54,11);
    for(let i=0;i<6;i++)vegetation(ctx,261+i*9,118,'reed');
    for(const p of [pipeIn(),pipeOut()]){line(p,'#394f5c',7);line(p,'#d8bd83',4);}
    paint('#e7cf98',122,73,7,7);paint('#e7cf98',217,92,7,7);
    if(trial){
      for(let i=0;i<22;i++){
        const y=(time*50+i*17)%55,x=7+i*9;
        paint('#d9e9cb',x-y*.24,y,1,5);
      }
      water(pipeIn(),time,8);
      if(inlet===1&&time>2.3)water(pipeOut(),time,5);
    }
    raf=requestAnimationFrame(draw);
  }
  raf=requestAnimationFrame(draw);
}
