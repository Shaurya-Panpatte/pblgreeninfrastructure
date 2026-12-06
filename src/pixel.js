export const rect=(g,color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
export const seed=(x,y)=>((Math.imul(x+91,374761393)^Math.imul(y+81,668265263))>>>0)%997/997;
export function tree(g,x,y,type=0){
  const colors=[['#264941','#32764e','#509653','#95bf69'],['#274d47','#2b6d5c','#4f9671','#8abf84'],['#466940','#688b4b','#91a652','#c0c675']][type%3];
  const p=(color,dx,dy,w,h)=>rect(g,color,x+dx,y+dy,w,h);
  p('#132b303b',-12,1,32,7);
  p('#443c3b',-3,-12,6,19);p('#aa7953',-2,-11,2,17);
  p(colors[0],-16,-24,32,19);p(colors[0],-11,-32,22,30);
  p(colors[1],-14,-26,27,16);p(colors[1],-11,-33,21,13);
  p(colors[2],-12,-25,20,10);p(colors[2],-8,-34,14,15);p(colors[2],3,-28,10,10);
  p(colors[3],-5,-33,9,4);p(colors[3],-11,-25,7,3);
  p(colors[0],-5,-10,17,5);
}
export function sprite(g,x,y,id,t,walk=false,face=1){
  const palette=[
    ['#df8957','#f7ca7a','#523329','#bf8158','#493b4e'],
    ['#a54469','#eab1bc','#492841','#bf865f','#54445f'],
    ['#477c50','#d5b269','#673e2c','#dbab78','#385d59'],
    ['#2d6686','#73bbca','#222e46','#a56a53','#405279'],
    ['#a15b39','#dfab64','#493234','#d3a075','#66465e'],
    ['#92454f','#ef9565','#302f42','#9d6450','#394c63'],
    ['#647e49','#d9d594','#cfcbad','#c69267','#414859'],
    ['#586686','#9eaad0','#473544','#c5815e','#3e485f'],
    ['#8b6251','#e1b58a','#3b2e43','#a26c50','#4a4963'],
    ['#477d76','#a4d1ad','#453143','#e4b184','#3b5b62'],
    ['#8d5365','#e1bd8b','#4b382e','#ad7452','#485064']
  ][id%11];
  const [coat,light,hair,skin,pants]=palette;
  const mirror=(dx,w)=>face<0?-dx-w:dx;
  const shadow=(color,dx,dy,w,h)=>rect(g,color,x+mirror(dx,w),y+dy,w,h);
  const stride=walk?Math.round(Math.sin(t*25)*2):0;
  const bob=walk?Math.round(Math.sin(t*25)**2*2):Math.floor((t+id*.2)*2)%2;
  const p=(color,dx,dy,w,h)=>shadow(color,dx,dy-bob,w,h);
  shadow('#16263454',-9,-1,19,4);
  shadow('#27303e',-6,-7+stride,5,7);shadow('#27303e',2,-7-stride,5,7);
  shadow(pants,-5,-9+stride,4,6);shadow(pants,2,-9-stride,4,6);
  shadow(light,-6,-2+stride,5,1);shadow(light,2,-2-stride,5,1);
  p('#2d3242',-8,-19,16,12);p(coat,-6,-19,12,10);p(light,-4,-18,7,2);
  p(coat,-9,-16+(stride<0?1:0),4,7);p(skin,-9,-10+(stride<0?1:0),3,3);
  p(coat,6,-16+(stride>0?1:0),4,7);p(skin,7,-10+(stride>0?1:0),3,3);
  if(id===0){p('#6d4d3b',-9,-19,5,10);p('#e3ab60',-8,-18,3,6);p('#693e3f',-2,-15,2,7);}
  p('#302d3a',-6,-29,12,11);
  p(skin,-4,-26,10,8);p(hair,-5,-29,11,5);p(hair,-6,-26,4,6);
  p('#3a3141',3,-24,2,2);p('#f3b98b',1,-21,3,1);
  if(id===0||id===2||id===5||id===6){
    p(coat,-6,-30,13,5);p(light,-5,-31,9,2);p(light,-8,-26,17,2);
  }else if(id===1){
    p(hair,-6,-30,12,4);p(hair,-7,-22,3,9);p('#f1cf93',1,-25,6,1);
  }else if(id===3){p(light,-6,-29,12,2);p(light,-3,-18,7,3);}
  else if(id===4){p(light,-7,-27,13,3);p(light,-5,-30,9,4);}
}
export function vegetation(g,x,y,type='grass'){
  const p=(color,dx,dy,w,h)=>rect(g,color,x+dx,y+dy,w,h);
  if(type==='sapling'||type==='mangrove'){
    p('#654934',-1,-14,3,15);
    p('#386349',-7,-17,14,8);p('#589652',-4,-21,9,8);p('#9bc16b',-5,-18,5,3);
    if(type==='mangrove'){p('#836044',-5,-4,2,6);p('#836044',4,-4,2,6);p('#8d6949',-3,-6,2,3);p('#8d6949',2,-6,2,3);}
  }else{
    const color=type==='reed'?'#679451':'#9bb75a';
    for(let i=-5;i<7;i+=3){p('#536744',i, -6-(i+6)%5,2,8+(i+6)%5);p(color,i+1,-8-(i+6)%6,2,7);}
  }
}
export function car(g,x,y,color,face){
  const p=(c,dx,dy,w,h)=>rect(g,c,x+(face<0?-dx-w:dx),y+dy,w,h);
  p('#182b3688',-19,-5,40,13);p('#222c39',-14,1,7,6);p('#222c39',9,1,7,6);
  p('#303242',-20,-10,40,13);p(color,-19,-12,38,12);p('#243d4e',-11,-18,21,9);
  p('#82a6a9',-8,-17,14,7);p('#d7e1c8',3,-16,3,6);p('#f4d795',16,-8,3,4);p('#903a49',-19,-8,3,4);
  p('#f6e9c06b',-15,-11,29,2);
}
export function deer(g,x,y,t,face=1){
  const p=(color,dx,dy,w,h)=>rect(g,color,x+(face<0?-dx-w:dx),y+dy,w,h);
  const stride=Math.round(Math.sin(t*18)*2);
  p('#1d303449',-9,2,23,4);p('#705342',-8+stride,-4,2,8);p('#705342',5-stride,-4,2,8);
  p('#ba7955',-10,-10,20,9);p('#e4ad76',-8,-10,13,4);p('#8a654b',7,-13,4,9);
  p('#c88c63',8,-16,8,7);p('#7d5848',9,-20,2,6);p('#7d5848',12,-19,2,5);p('#35333d',14,-14,2,2);
  p('#f0d9a1',-13,-11,4,3);
}
