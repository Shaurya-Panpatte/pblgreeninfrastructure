import {el,button} from './puzzles.js';

export function mountDialogue(overlay,world,{speaker,id,pages,choices,end}){
  const dock=el('section','','conversation');
  dock.setAttribute('aria-label','Conversation with '+speaker);
  const portrait=el('div','','speaker-portrait'),sprite=el('canvas');
  sprite.width=40;sprite.height=43;sprite.setAttribute('aria-hidden','true');
  portrait.append(sprite);
  const column=el('div','','speech-column');
  const name=el('div',speaker,'speaker-name'),speech=button('',advance,'speech');
  const writing=el('span','','speech-text'),caret=el('span','▼','speech-caret');
  caret.setAttribute('aria-hidden','true');speech.append(writing,caret);
  speech.setAttribute('aria-label','Reveal or advance dialogue');
  const response=el('div','','response-options');response.hidden=true;
  column.append(name,speech,response);dock.append(portrait,column);overlay.replaceChildren(dock);
  let page=0,characters=0,last=performance.now(),handle=0,finished=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show=()=>{
    writing.textContent=pages[page].slice(0,characters);
    caret.hidden=characters<pages[page].length;
    if(!caret.hidden&&page===pages.length-1&&choices&&!finished){
      finished=true;caret.hidden=true;response.hidden=false;
      for(const [label,run] of choices)response.append(button(label,run));
    }
  };
  function advance(){
    if(characters<pages[page].length){characters=pages[page].length;show();return;}
    if(page<pages.length-1){
      page++;characters=reduce?pages[page].length:0;last=performance.now();show();return;
    }
    if(!choices)end();
  }
  function frame(now){
    if(!dock.isConnected){
      if(world.dialogue)handle=requestAnimationFrame(frame);
      return;
    }
    world.portrait(sprite,id,now/1000);
    const count=reduce?pages[page].length:Math.floor((now-last)/19);
    if(count&&characters<pages[page].length){
      characters=Math.min(pages[page].length,characters+count);last=now;show();
    }
    handle=requestAnimationFrame(frame);
  }
  show();handle=requestAnimationFrame(frame);
  return ()=>cancelAnimationFrame(handle);
}
