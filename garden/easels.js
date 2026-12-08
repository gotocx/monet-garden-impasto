import * as T from 'three';
import {v,walkable,walkY,ground} from './layout.js';
import {works} from './hanging.js';
import {surfaceMarks,shapes,pal,pick,mix} from './paint.js';
import {rng} from './noise.js';

// These are little painted reliefs on wooden easels. All coordinates below are
// in metres on the support, including the raised petals, trunks and bridge rail.
export function easels(world,shared){
 const ray=new T.Raycaster(),records=[];
 works.forEach((w,i)=>{
  const root=new T.Group(),wood=shapes(shared),ink=surfaceMarks(),r=rng(680+i*99);
  const timber=pal('835e46 a47b51 c6a270 664c43'),sky=pal('9cb9ca b5d0da e3d9c4 bec2ce'),olive=pal('3f6358 64815d 90a472 b0b581'),water=pal('668e97 92a8b2 718c85 b1a8be'),bright=pal('d892ac eab4be f6d5c7 f6deb2'),purple=pal('676594 8e79a5 afa2d0 c4b0d9');
  for(const [a,b] of [[[-.47,0,.26],[-.25,1.86,-.09]],[[.47,0,.26],[.25,1.86,-.09]],[[0,0,-.57],[0,1.79,-.08]],[[-.65,.85,.03],[.65,.85,.03]]])wood.beam(v(...a),v(...b),.037,pick(timber,r),.8);
  wood.box(v(0,1.34,0),v(1.27,.92,.07),timber[2]);
  const dot=(x,y,z,dx,dy,width,len,col)=>ink.add([x,y+1.34,.048+z],[dx,dy,.012],[0,0,1],width,len,col,r()*7661);
  for(let j=0;j<1300;j++){const x=(r()-.5)*1.19,y=(r()-.5)*.84;
   const paint=y>.055?sky:(['orchard','iris','hay'].includes(w.id)?olive:water);
   dot(x,y,0,1,.12*Math.sin(x*15.),.028+r()*.033,.068+r()*.064,pick(paint,r));}
  function tree(x,base,h,wide,col){dot(x,base+h*.44,.027,.05,1,.017,h*.93,timber[0]);
   for(let k=0;k<100;k++){const t=r(),a=r()*6.283,reach=wide*Math.sqrt(r())*(.12+.88*Math.sin(t*3.14)**.65);
    dot(x+reach*Math.cos(a),base+h*(.24+.76*t),.045+.025*r(),Math.cos(a)*.56,1,.018,.040,pick(col,r));}}
  if(w.id==='mirror'){[-.43,-.16,.13,.41].forEach((x,j)=>{tree(x,.025,.33+.04*(j%2),.069,olive);for(let k=0;k<40;k++)dot(x+(r()-.5)*.10,-r()*.34,.013,1,.07,.009,.045,pick(olive,r));});}
  else if(w.id==='bridge'||w.id==='pond'){
   for(let k=0;k<6;k++)tree(-.5+k*.20,.07,.23+r()*.08,.11,olive);
   if(w.id==='bridge')for(let k=0;k<72;k++){const x=-.54+k*.015,h=.09-.39*x*x;dot(x,h,.072,1,-.78*x,.027,.033,olive[0]);dot(x,h+.064,.076,1,-.78*x,.014,.032,olive[2]);if(k%5===0)dot(x,h+.03,.075,0,1,.012,.08,olive[1]);}
   for(let k=0;k<75;k++){const x=(r()-.5)*1.12,y=-.09-r()*.29;dot(x,y,.035,1,.08,.021,.054,pick(olive,r));if(k%3===0)dot(x,y+.018,.054,.41,.88,.017,.032,pick(bright,r));}
  }else if(w.id==='hay'){
   for(const x of [-.34,.15])for(let k=0;k<220;k++){const t=r(),a=r()*6.28,rad=.18*(1.-.91*t**2);dot(x+rad*Math.cos(a),-.20+t*.36,.04+.03*Math.sin(a),Math.cos(a)*.28,-1,.021,.049,pick(pal('bd9761 d4ad63 d8bd84 a08473'),r));}
  }else if(w.id==='river'){
   for(let j=0;j<9;j++)tree(-.52+j*.13,.03,.11+.11*r(),.068,olive);
   for(let k=0;k<32;k++)dot(-.22+k*.009,-.16+.14*((k-16)/32)**2,.050,1,.06,.018,.034,timber[3]);
   for(let k=0;k<68;k++){const h=r()*.21;dot(-.08+r()*(.13-h*.55),-.146+h,.043,0,1,.018,.034,bright[3]);}
  }else{
   for(let j=0;j<6;j++)tree(-.53+j*.22,.005,.26+.08*r(),.12,w.id==='orchard'?[...olive.slice(1),...bright]:olive);
   for(let k=0;k<330;k++){const t=r(),x=(r()-.5)*1.12;dot(x,-.39+t*.37,.035+.02*r(),.31,.89,.016,.05,pick(w.id==='iris'?purple:bright,r));}
  }
  root.add(wood.finish(),ink.mesh(shared));const face=new T.Mesh(new T.BoxGeometry(1.23,.91,.085),new T.MeshBasicMaterial({visible:false}));face.position.set(0,1.34,.04);root.add(face);
  const f=v(w.look[0]-w.at[0],0,w.look[2]-w.at[1]).normalize(),right=v(-f.z,0,f.x);
  let loc;for(const off of [4,5,6,3,7,8]){for(const sign of [1,-1]){const x=w.at[0]+right.x*off*sign+f.x*1.2,z=w.at[1]+right.z*off*sign+f.z*1.2;if(walkable(x,z)&&Math.abs(z+6.5)>2.){loc=[x,z];break;}}if(loc)break;}
  if(w.id==="pond")loc=[-14.6,10.4];if(w.id==="bridge")loc=[-8.0,22.9];if(w.id==="mirror")loc=[-11.8,-8.45];
  loc??=[w.at[0]-right.x*1.3,w.at[1]-right.z*1.3];
  root.position.set(loc[0],walkY(...loc),loc[1]);root.rotation.y=Math.atan2(w.at[0]-loc[0],w.at[1]-loc[1]);world.add(root);records.push({i,w,root,face});
 });
 return {records,hit(x,y,cam,rect){ray.setFromCamera(new T.Vector2((x-rect.left)/rect.width*2-1,1-2*(y-rect.top)/rect.height),cam);const hit=ray.intersectObjects(records.map(o=>o.face),false)[0];return hit&&hit.distance<7?records.find(o=>o.face===hit.object):null;}};
}