import * as THREE from 'three';
import {rng} from './noise.js';
import {v,ground,riverZ,pathDistance,bank} from './layout.js';
import {rgb,mix,pal,pick,pigments,surfaceMarks,tau,pulse} from './paint.js';

export function thickets(world,shared){
 const r=rng(388),canopy=surfaceMarks(),geometry=[],colors=[],indices=[],tints=pal('3e5856 50655a 657c68 7f8d68 98a66f b1ad79'),
 mist=pal('9caeb6 98abad 819b9b 819891 738d85 748877');
 function vertex(x,y,z,c){geometry.push(x,y,z);colors.push(...c);return geometry.length/3-1;}
 // The horizon has four different ridges. Each runs behind the other bank as the viewer turns.
 for(let layer=0;layer<4;layer++){
  const rr=146-layer*13,base=mist[layer],edge=mix(base,mist[layer+1],.52);
  let prev;
  for(let j=0;j<=420;j++){const a=j*tau/420,dx=Math.cos(a),dz=Math.sin(a),radius=rr+2.1*Math.sin(a*9+layer),
   h=(11-layer*1.58)+(3.6-layer*.50)*Math.sin(a*4+layer*.61)+2.2*Math.sin(a*9+.31*layer)+1.0*Math.sin(16*a+layer)+.5*Math.sin(52*a+layer);
   const bottom=vertex(radius*dx,-9,radius*dz,edge),top=vertex(radius*dx,h,radius*dz,mix(base,edge,.5+.46*Math.cos(a*7)));
   if(prev)indices.push(prev[0],bottom,top,prev[0],top,prev[1]);prev=[bottom,top];
  }
 }
 function bush(x,z,w,h,scheme=tints,rich=true){
  const base=ground(x,z)-.12,a0=r()*tau,warp=.4+r()*.4;let last=[];
  for(let y=0;y<6;y++){const t=y/5,ring=[];
   for(let j=0;j<13;j++){const a=(j%12)/12*tau,flank=.97+.12*Math.sin(3*a+a0)+.08*Math.sin(5*a-a0);
    const rad=(.88*Math.sin(t*Math.PI*.67+.52))*(1-t**4)*flank*(.91+.11*Math.sin(5*a+t*3+a0)+.06*Math.sin(a*8.-t*2));
    const xx=x+Math.cos(a)*w*rad+t*.15*w,zz=z+Math.sin(a)*w*rad*warp;
    const yy=base+h*t*(.98+.08*Math.sin(a*3+a0)*(1-t)),li=THREE.MathUtils.clamp(.14+t*.59+.17*Math.cos(a-2.5)+.09*r(),0,.99);
    ring.push(vertex(xx,yy,zz,scheme[Math.floor(li*scheme.length)]));
    if(j&&y)indices.push(last[j-1],last[j],ring[j],last[j-1],ring[j],ring[j-1]);
   }last=ring;
  }
  for(let k=0;k<(rich?600:310);k++){const a=r()*tau,t=.08+.92*r(),flank=.97+.12*Math.sin(3*a+a0)+.08*Math.sin(5*a-a0),
   rad=(.88*Math.sin(t*Math.PI*.67+.52))*(1-t**4)*flank*(.91+.11*Math.sin(5*a+t*3+a0)+.06*Math.sin(a*8.-t*2))*(1+.14*r());
   const li=THREE.MathUtils.clamp(.11+.54*t+.21*Math.cos(a-2.5)+.21*r(),0,.99);
   canopy.add([x+Math.cos(a)*w*rad+t*.15*w,base+h*t,z+Math.sin(a)*w*rad*warp],[.67*Math.cos(a)+.24,.33+.75*t,.63*Math.sin(a)],[0,0,0],.15+.19*r(),.28+r()*.50,scheme[Math.floor(li*scheme.length)],r()*7765);
  }
 }
 const distanceTints=pal('526d6e 627c76 778b7e 899a83 96a88a aab18e');
 for(let k=0;k<122;k++){const x=-91+k*1.53,z=riverZ(x)-7.9-r()*4.2;
  bush(x,z,2.4+r()*3.1,1.6+3.7*r(),distanceTints,false);}
 for(let k=0;k<80;k++){const x=-77+r()*144,z=34+r()*7;bush(x,z,1.7+r()*3.6,1.2+r()*3.1,tints,false);}
 for(const [x,z,w,h] of [[-12,14,2.4,1.7],[-13,16,3.2,1.4],[-12,9,2.6,1.9],[-17,-2,3.1,2.1],[-17,-13,2.6,2.1],[12,21,2.4,1.75],[11,16,2.8,1.9],[12,13,2.1,1.55],[12,-14,2.8,2.4],[13,-20,2.3,1.7],[-14,-25,2.3,1.9],[20,-24,4.2,2.6],[18,-22,3.5,2.2],[-25,1,2.1,1.0],[22,19,2.8,1.35],[42,-18.9,2.1,1.1],[52,-18.7,2.2,1.3]]){
  bush(x,z,w,h);bush(x+.72*w,z-.45,w*.62,h*.81);
 }
 // Low masses leave sight lines through gates, with taller groups at the turns in the river.
 for(let k=0;k<80;k++){const x=-61+1.48*k,z=riverZ(x)+8.1+.55*Math.sin(x*.31);
  if(Math.abs(x-27)<5||Math.sin(x*.12)>.55)continue;bush(x,z,1.15+1.5*r(),.60+1.12*r());}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(geometry,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();world.add(new THREE.Mesh(g,pigments(shared)),canopy.mesh(shared,{movement:pulse,minPx:[.45,.95]}));
}
