import * as THREE from 'three';
import {rng} from './noise.js';
import {v,ground,riverZ,waterY} from './layout.js';
import {pal,pick,rgb,mix,shapes,surfaceMarks,tau,pulse} from './paint.js';

export function landmarks(world,shared,sites){
 const r=rng(723),s=shapes(shared),marks=surfaceMarks(),straw=pal('725b63 99745f b18f60 d2aa6e e1bb77 d3ac73 e8c687'),roof=pal('686777 827982 928993 a19aa0 746c76'),green=pal('466c5f 638570 7d9c7e a3af8a'),stucco=pal('ba8f81 d3a396 e1b9a7 e8c6ad'),wood=pal('5e5b55 746b5d 8b8270 a2987d');
 const add=(p,a,normal,w,l,c)=>marks.add(p,a,normal,w,l,c,r()*7688);
 const beam=(a,b,w,c)=>s.beam(a,b,w,c,1,7);
 for(const [x,z,R,H] of [[-45,-3,3.5,5.65],[-54,-6.2,3.05,4.77],[-58,7,2.3,3.82],[-66,-14,2.61,4.15]]){
  const g=ground(x,z)-.16,ring=[[0,.79],[.20,.91],[.52,1],[.57,1.09],[.71,.74],[.88,.34],[1,.035]];
  function point(j,a){const [t,w]=ring[j],k=1+.043*Math.sin(a*5+.8)+.027*Math.cos(a*3);return v(x+t*t*.37+R*w*k*Math.cos(a),g+H*t,z+R*w*k*Math.sin(a)*.85);}
  for(let j=0;j<ring.length-1;j++)for(let k=0;k<36;k++){
   const a=k*tau/36,b=(k+1)*tau/36;
   const tint=mix(straw[j<3?0:1],straw[j<3?3:6],.30+.39*Math.cos(a-2.24)+.12*r());
   s.polygon([point(j,a),point(j,b),point(j+1,b),point(j+1,a)],tint);
   for(let m=0;m<18;m++){
    const ang=a+r()*(b-a),p=point(j,ang).lerp(point(j+1,ang),r());p.x+=.03*Math.cos(ang);p.z+=.03*Math.sin(ang);
    add(p.toArray(),[.20*Math.sin(ang)+Math.cos(ang)*(j<3?.14:-.75),1,.24*Math.cos(ang)+Math.sin(ang)*(j<3?.14:-.75)],[0,0,0],.046+r()*.06,.21+r()*.40,mix(tint,pick(straw,r),.28));
   }
  }
  sites.push({type:'wheat',p:v(x,g+H*.54,z),rad:R+.65});
 }
 const x=47,z=-25,y=ground(x,z)-.19,w=15.7,h=4.25,d=5.6;
 const front=z+d/2,back=z-d/2,eave=y+h,ridge=eave+2.13;
 s.box(v(x,y+h*.5,z),v(w,h,d),stucco[2]);
 s.polygon([v(x-w/2,eave,front),v(x+w/2,eave,front),v(x+w/2,ridge,z),v(x-w/2,ridge,z)],roof[0]);
 s.polygon([v(x-w/2,ridge,z),v(x+w/2,ridge,z),v(x+w/2,eave,back),v(x-w/2,eave,back)],roof[1]);
 for(const sign of [-1,1]){const ex=x+sign*w/2;s.polygon([v(ex,eave,front),v(ex,ridge,z),v(ex,eave,back)],stucco[1]);}
 for(let j=0;j<1500;j++){const xx=x+(r()-.5)*w,t=r();
  add([xx,eave+t*(ridge-eave)+.025,front-t*d*.5+.05],[.9,.15,-.19],[0,.81,.59],.081+.06*r(),.18+.18*r(),pick(roof,r));}
 s.box(v(x,eave-.085,front+.08),v(w+.28,.18,.21),green[1]);s.box(v(x+4.5,ridge+.32,z-.3),v(.66,1.48,.74),stucco[0]);
 const glass=pal('697b83 8d9ba2 576d76 a4aba6');
 for(let i=0;i<7;i++){
  const xx=x+(i-3)*2.07,door=i===3,wh=door?2.70:1.72,base=y+(door?.04:1.02),cy=base+wh*.5;
  s.box(v(xx,cy,front+.09),v(1.08,wh+.17,.15),green[0]);
  s.box(v(xx,cy,front+.19),v(.84,wh,.07),door?green[2]:glass[i%4]);
  for(const side of [-1,1]){
   s.box(v(xx+side*.74,cy,front+.13),v(.40,wh+.12,.14),green[(i+1)%3]);
   for(let k=0;k<9;k++)s.box(v(xx+side*.74,base+.13+k*wh/10,front+.207),v(.32,.029,.015),green[3]);
  }
  if(!door){s.box(v(xx,cy,front+.241),v(.052,wh,.035),green[3]);s.box(v(xx,cy+.15,front+.24),v(.84,.055,.036),green[3]);}
 }
 // Green-painted trellis and climbing roses break the wall into warm plaster and cool shadow.
 const climbing=pal('526c53 687958 829263 a5a16a b66574 d3878d e7ad9e');
 for(const off of [-7.22,-3.08,3.20,7.20]){
  const xx=x+off;for(const side of [-1,1])beam(v(xx+side*.32,y+.08,front+.24),v(xx+side*.32,y+3.58,front+.24),.035,green[1]);
  for(let j=0;j<8;j++)beam(v(xx-.32,y+.36+j*.43,front+.25),v(xx+.32,y+.36+j*.43,front+.25),.025,green[1]);
  for(let j=0;j<285;j++){const t=r(),a=r()*6.28,dy=3.36*t,rad=(.19+.43*Math.sin(t*2.5))*Math.sqrt(r()),px=xx+.30*Math.sin(t*7+off)+rad*Math.cos(a);
   const tone=climbing[r()<.23&&t>.37?4+Math.floor(r()*3):Math.floor(r()*4)];
   add([px,y+.15+dy,front+.28+r()*.25],[.66*Math.cos(a),.40,.32],[0,0,0],.076+r()*.061,.16+r()*.10,tone);}
 }
 for(let k=0;k<8;k++){const xx=x-7.2+k*2.09;if(Math.abs(xx-x)<1.2)continue;
  const gy=ground(xx,front+1.08);s.add(new THREE.CylinderGeometry(.25,.18,.35,10),v(xx,gy+.17,front+1.08),v(1,1,1),stucco[0]);
  for(let j=0;j<62;j++){const a=r()*tau,rr=.26*Math.sqrt(r());add([xx+rr*Math.cos(a),gy+.37+.29*r(),front+1.08+rr*Math.sin(a)],[Math.cos(a),.8,Math.sin(a)],[0,0,0],.065,.13,pick(climbing,r));}
 }
 for(let i=0;i<22;i++){
  const xx=33.5+i*1.18;if(Math.abs(xx-47)<2.6)continue;const zz=-18.7,g=ground(xx,zz);
  beam(v(xx,g-.2,zz),v(xx,g+.86,zz),.055,green[1]);if(i<21&&Math.abs(xx+1.18-47)>2.6)s.box(v(xx+.59,g+.50,zz),v(1.18,.086,.084),green[2]);
 }
 function bench(x,z){const g=ground(x,z);s.box(v(x,g+.55,z),v(2.5,.13,.57),green[1]);s.box(v(x,g+.97,z-.33),v(2.5,.32,.084),green[2]);
  for(const side of [-1,1]){s.box(v(x+side*.92,g+.25,z),v(.13,.54,.46),green[0]);beam(v(x+side*.92,g+.16,z-.33),v(x+side*.92,g+1.13,z-.33),.05,green[0]);}}
 bench(39,-15);bench(-18,18);
 const dx=27,dz=riverZ(dx)+5.95;
 for(let q=0;q<11;q++){s.box(v(dx,waterY+.50,dz-q*.32),v(2.57,.14,.31),pick(wood,r));}
 for(const t of [0,1,2])for(const k of [-1,1])beam(v(dx+k*1.20,-.5,dz-t*1.58),v(dx+k*1.20,waterY+.90,dz-t*1.58),.11,wood[0]);
 const boat=shapes(shared),outer=pal('645a58 8c7862 b09a75 807563');
 function hull(t,flank,top){return v(t*2.2,top?.33+.21*t*t:.06+.14*t*t,flank*(top?.70:.42)*Math.max(.022,1-t*t));}
 for(let i=0;i<14;i++){
  const a=i/7-1,b=(i+1)/7-1;
  for(const k of [-1,1])boat.polygon([hull(a,k,0),hull(b,k,0),hull(b,k,1),hull(a,k,1)],outer[k>0?2:1]);
  boat.polygon([hull(a,-1,0),hull(b,-1,0),hull(b,1,0),hull(a,1,0)],outer[0]);}
 for(const a of [-.44,.19,.56])boat.box(v(a*2.2,.31,.0),v(.22,.065,1.27*(1-a*a)),outer[2]);
 const skiff=boat.finish();skiff.rotation.y=-.39;skiff.position.set(dx-2.56,waterY,dz-2.98);world.add(skiff);
 const rest=skiff.position.clone();sites.push({type:'boat',p:rest.clone().add(v(0,.4,0)),rad:2.4});
 world.add(s.finish(),marks.mesh(shared,{minPx:[.4,.85]}));
 let launch=-100;return {push(now){launch=now;},step(now){const age=now-launch,slide=age>12?0:Math.sin(Math.PI*age/12)**2;
  skiff.position.x=rest.x-2.9*slide;skiff.position.z=rest.z-.46*slide;skiff.rotation.y=-.39+.22*slide;skiff.rotation.z=.015*Math.sin(now*.83)+slide*.044*Math.sin(age*2.8);},rest};
}
