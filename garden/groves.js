import * as THREE from 'three';
import {rng} from './noise.js';
import {v,ground,poplars,pathDistance,riverZ} from './layout.js';
import {shapes,surfaceMarks,pal,pick,mix,tau,pulse} from './paint.js';

export function groves(world,shared,sites){
 const r=rng(1471),wood=shapes(shared),leaves=surfaceMarks(),bark=surfaceMarks(),C=pal('554f50 69615f 82796f 514f53 7b7561');
 const canopy=pal('314e49 456351 526954 597855 73825b 849568 989b6a a4a977'),apple=pal('b5a5a0 d5c5ba e0d6c4 f3e9d9 f1e6cf a7b0a3');
 function limb(a,b,size,colors){
  wood.beam(a,b,size,pick(colors,r),.65);
  const dir=b.clone().sub(a),length=dir.length(),axis=dir.clone().normalize().toArray();
  for(let k=0;k<Math.ceil(17*length);k++){const t=r(),p=a.clone().addScaledVector(dir,t),phi=r()*tau;
   const w=size*(1-t*.37);p.x+=Math.cos(phi)*w;p.z+=Math.sin(phi)*w;
   bark.add(p.toArray(),axis,[0,0,0],.035+size*.17,.13+size*.50,pick(colors,r),r()*8061);}
 }
 function tuft(cx,cy,cz,sx,sy,sz,palette,count,blossom=0){
  for(let k=0;k<count;k++){
   const y=2*r()-1,a=r()*tau,rr=Math.pow(r(),.37),d=Math.sqrt(1-y*y)*rr,nx=Math.cos(a)*d,nz=Math.sin(a)*d;
   const x=cx+sx*nx,h=cy+sy*y*rr,z=cz+sz*nz,light=THREE.MathUtils.clamp(.36+.35*y-.20*nx+.24*nz+.25*(r()-.5),0,.999);
   const index=Math.floor(light*palette.length),isBloom=blossom&&r()<blossom*(.72+light);
   const color=isBloom?pick(apple,r):palette[index];
   leaves.add([x,h,z],[.40+.65*nx, .25+.8*y,.65*nz],[0,0,0],(isBloom?.089:.094+.082*r())*Math.sqrt(sx),(isBloom?.15+.08*r():.22+.27*r())*Math.sqrt(sx),color,r()*9701);
  }
 }
 // The columnar branching and its violet bark and leaf palette also paint the original poplar study.
 const trunks=poplars.map(([x,z,h],i)=>({x,z,h,y:ground(x,z),r:.255+.034*i,tier:0,type:0,family:0,seed:2301+i*173,column:true,lean:[-.012+.008*i,.01]}));
 const foliage=pal('423f56 494b60 4f5965 566e68 6a826f 859567 a4aa69 b6b770 c6bd79');
 for(const t of trunks){
  const root=v(t.x,t.y,t.z),tip=root.clone().add(v(t.h*t.lean[0],t.h,t.h*t.lean[1]));
  limb(root,tip,t.r,pal('665664 756177 817284 a99898'));
  for(let n=0;n<69;n++){
   const f=n/70,phase=n*2.399+r()*.3,level=.39+.59*f;
   const radius=(.76+.91*Math.sin(Math.PI*f))*(.94+.22*Math.sin(n*.34+t.z))*(1-.64*f**3)*(.74+.40*r());
   const d=v(Math.cos(phase)*radius,t.h*(.072+.05*r()),Math.sin(phase)*radius);
   const fork=root.clone().lerp(tip,level),end=fork.clone().add(d);
   limb(fork,end,.108*(1-.70*f),C);
   tuft(end.x,end.y,end.z,.63+.30*(1-f),.92+.44*(1-f),.70,foliage,99);
  }
 }
 for(const t of trunks)sites.push({type:'poplar',p:v(t.x,t.y+t.h*.72,t.z),rad:3.6});
 function broad(x,z,h,w,flowers=false,distant=false){
  const y=ground(x,z),base=v(x,y,z),fork=v(x+.28,y+h*.39,z+.17);
  limb(base,fork,h*.054,C);
  for(let j=0;j<(distant?5:8);j++){
   const a=j*2.397+r()*.65,reach=w*(.32+.6*r());
   const elbow=fork.clone().add(v(Math.cos(a)*reach*.48,h*(.19+.12*r()),Math.sin(a)*reach*.46));
   const end=v(x+Math.cos(a)*reach,y+h*(.68+.27*r()),z+Math.sin(a)*reach);
   limb(fork,elbow,h*.030,C);limb(elbow,end,h*.020,C);
   for(let k=0;k<(distant?2:4);k++){
    const az=a+k*2.1,rr=w*(.12+.28*r()),sc=w*(.21+.13*r());
    if(flowers){const tip=end.clone().add(v(rr*Math.cos(az)*1.9, .28*h*(.25+r()),rr*Math.sin(az)*1.9));limb(end,tip,.05,C);
      for(let b=0;b<4;b++){const twig=tip.clone().add(v((r()-.5)*1.09,.20+r()*.51,(r()-.5)*.90));limb(tip,twig,.021,C);tuft(twig.x,twig.y,twig.z,.41,.23,.42,canopy,49,.95);}
    }
    tuft(end.x+rr*Math.cos(az),end.y+(.5-r())*.21*h,end.z+rr*Math.sin(az),sc*1.22,sc*.76,sc,canopy,distant?90:173,flowers?.64:0);
   }
  }
  if(flowers)sites.push({type:'apple',p:v(x,y+h*.81,z),rad:w+1});
 }
 const orch=[[-32,5],[-29,-1],[-36,9],[-24,6],[-32,17],[-38,0],[-23,-7],[-42,13],[-34,-7]];
 for(const [x,z] of orch)broad(x,z,4.25+r()*1.35,2.45+r()*.95,true);
 const willows=[[-16,15,8.3,5.0],[11.9,22.3,9.3,5.6],[-16,-22,8.8,5.3],[17,-24,8.0,4.1]];
 for(const [x,z,h,w] of willows)broad(x,z,h,w,false);
 const willow=pal('406154 53795c 6f8968 8b9d72 a7b77e b3ba84');
 for(const [x,z,h,w] of willows){
  for(let j=0;j<135;j++){const a=r()*tau,rr=w*(.50+.48*r()),cx=x+rr*Math.cos(a),cz=z+rr*Math.sin(a),high=h*(.88+.13*r()),len=h*(.26+.30*r());
   const light=THREE.MathUtils.clamp(.4-.18*Math.cos(a)+.19*Math.sin(a)+.24*r(),0,.96);
   const tone=willow[Math.floor(light*willow.length)];for(let k=0;k<28;k++){
    const t=k/28,shift=.27*Math.sin(t*3+a)+.47*t,xx=cx+shift*Math.cos(a),zz=cz+shift*Math.sin(a);
    leaves.add([xx+(r()-.5)*.30,high-len*t,zz+(r()-.5)*.21],[.20*Math.cos(a)+.11*Math.sin(a+t*4),-1,.14*Math.sin(a)],[0,0,0],.069+.044*r(),.22+.15*r(),tone,r()*7771);}
  }
 }
 // Hanging willow boughs follow continuous arcs. The small leaves alternate
 // down each filament; light collects on the outer face facing the pond.
 const willowInk=pal('384f47 4b6959 678269 869967 a6ac6b b8b475');
 function curtains(x,z,h,reach,density){
  const by=ground(x,z),base=v(x,by,z),fork=base.clone().add(v(.22,h*.52,-.11));
  limb(base,fork,.33,C);
  for(let j=0;j<9;j++){const az=j*2.399+r()*.3,dx=Math.cos(az),dz=Math.sin(az);
   const elbow=fork.clone().add(v(dx*reach*.51,h*(.28+.08*r()),dz*reach*.51));
   const end=elbow.clone().add(v(dx*reach*.50,.52+r()*.60,dz*reach*.50));
   limb(fork,elbow,.15,C);limb(elbow,end,.083,C);
   for(let layer=0;layer<6;layer++){
    const q=.20+.13*layer,fan=az+Math.sin(layer*2.4)*1.0,side=.76+.48*r();
    const joint=elbow.clone().lerp(end,q),spray=joint.clone().add(v(Math.cos(fan)*side,.56+.65*r(),Math.sin(fan)*side));
    limb(joint,spray,.064*(1-.47*q),C);
    tuft(spray.x,spray.y,spray.z,1.35,.82,1.1,willowInk,270);
   }
   tuft(end.x,end.y,end.z,1.15,.80,1.08,willowInk,410);
   for(let n=0;n<density;n++){const fan=(r()-.5)*2.6,rad=(.27+.85*r())*reach,high=end.y+.38*Math.cos(fan)+r()*.53;
    const xx=end.x+Math.cos(az+fan)*rad*.51,zz=end.z+Math.sin(az+fan)*rad*.51,len=h*(.27+.49*r()),phase=r()*6.28;
    const twig=v(xx,high,zz);if(n%2===0)limb(end,twig,.028,C);
    for(let h=0;h<8;h++){const f=(h+.5)/8;leaves.add([xx+dx*.61*f+.17*Math.sin(f*4.+phase),high-len*f,zz+dz*.59*f+.13*Math.cos(f*4.+phase)],[dx*.14,-1,dz*.13],[0,0,0],.029,len/7.5,willowInk[2],r()*7777);}
    for(let k=0;k<20;k++){const f=k/19,side=k%2?1:-1;
     const px=xx+dx*.61*f+.17*Math.sin(f*4.+phase),pz=zz+dz*.59*f+.13*Math.cos(f*4.+phase),y=high-len*f;
     const li=Math.min(.99,Math.max(0,.46+.18*dx+.15*dz+.17*Math.cos(phase)+.11*r()));
     leaves.add([px+.06*side,y,pz],[dx*.22+.32*side,-.86,dz*.24],[0,0,0],.059+.035*r(),.17+.10*r(),willowInk[Math.floor(li*willowInk.length)],r()*7000);
    }
   }
  }
 }
 curtains(-11.7,-11.1,8.7,3.8,20);curtains(12.2,-14.7,9.6,4.2,21);
 curtains(21.8,riverZ(21.8)-6.3,5.8,2.2,15);
 for(const [x,z,h,w] of [[20,22,7,4.4],[-19,-10,7,4.1],[35,-28,9,5],[55,-17,7,4.6],[41,14,6,3.7],[22,5,7.6,4.3],[32,-2.5,9,4.4],[23,-5,8.7,4],[35,7.5,8.8,4.3],[20,-12,9,4.4],[-27,-35,8.4,5],[-42,-26,8,4],[54,21,7,4]])broad(x,z,h,w);
 for(let n=0;n<39;n++){
  const x=-93+n*4.8,z=-60-r()*7; broad(x,z,5+r()*5,3+r()*3,false,true);
 }
 for(let n=0;n<13;n++){const x=n<6?-72:64,z=-30+(n%7)*10;broad(x,z,6+r()*3,4+r()*2,false,true);}
 world.add(wood.finish(),leaves.mesh(shared,{movement:pulse,minPx:[.6,1.2],maxPx:[50,95]}),bark.mesh(shared,{minPx:[.45,.85]}));
}
