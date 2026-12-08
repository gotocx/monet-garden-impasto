import * as T from 'three';
import {riverZ,waterY,v} from './layout.js';
import {shapes,surfaceMarks,pal,pick} from './paint.js';
import {rng} from './noise.js';

export function riverSails(world,shared){
 const r=rng(847),records=[],cream=pal('d1b993 d8cbb0 f0dfbc e5d8bf ccbcaf f1e8ca'),rose=pal('a78073 bda58f d7c0a4 e8ceb1');
 for(const [idx,x,scale] of [[0,9,1],[1,-5,.70]]){
  const s=shapes(shared),paint=surfaceMarks(),root=new T.Group(),timber=pal('544c4d 776657 947658 c2a381');
  const extent=1.77;
  for(let k=0;k<14;k++){const u=k/14,w=(Math.sin(Math.PI*u)**.72)*.48+.012,u2=(k+1)/14,w2=Math.sin(Math.PI*u2)**.72*.48+.012;
   for(const side of [-1,1])s.polygon([[extent*(u*2-1),.29,side*w],[extent*(u2*2-1),.29,side*w2],[extent*(u2*2-1),.04,side*w2*.49],[extent*(u*2-1),.04,side*w*.49]],timber[k%3]);}
  s.beam(v(-.22,.20,0),v(-.24,4,0),.042,timber[2],.42);s.beam(v(-.27,.59,.04),v(1.29,.69,.08),.031,timber[1],.70);
  const cloth=idx?rose:cream;
  function panel(side,height,base,width){
   const point=(t,u)=>v(-.23+side*(.08+u*width*(1-t)),base+t*height+.095*u*(1-t),.19*Math.sin(u*Math.PI)*(1-t)*Math.sin(t*2.6+.25)+.11*u);
   for(let row=0;row<15;row++)for(let col=0;col<5;col++){
    const t=row/15,tt=(row+1)/15,u=col/5,uu=(col+1)/5;
    s.polygon([point(t,u),point(t,uu),point(tt,uu),point(tt,u)].map(p=>p.toArray()),cloth[(col+(row%6===0?1:0))%cloth.length]);
    for(let k=0;k<6;k++){const p=point(t+r()/15,u+r()/5);p.z+=.008;paint.add(p.toArray(),[.18,-1,.06],[0,0,1],.029+.025*r(),.055+.14*r(),pick(cloth,r),r()*7000);}
   }
  }
  panel(1,3.20,.66,1.47);panel(-1,2.3,.53,1.09);
  root.add(s.finish(),paint.mesh(shared));world.add(root);root.scale.setScalar(scale);records.push({root,x,idx});
 }
 return t=>records.forEach(({root,x,idx})=>{const xx=x+Math.sin(.034*t+idx)*2.1;root.position.set(xx,waterY+.024*Math.sin(t*1.2+idx),riverZ(xx)-.42+idx*.7);root.rotation.set(.018*Math.sin(t*.8+idx),-.24-idx*.22,.023*Math.sin(t*.57+idx));});
}