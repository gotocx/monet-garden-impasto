import * as THREE from 'three';
import {rng} from './noise.js';
import {v,ground,pathDistance} from './layout.js';
import {surfaceMarks,pal,pick,tau,pulse} from './paint.js';

export function harvest(world,shared){
 const r=rng(4562),ears=surfaceMarks(),color=pal('a99056 c29e55 d9b970 dec787 b69968 ecce84 998563'),poppy=pal('b4564b cb6957 d87e65 6e6488 8e81ab');
 for(let i=0;i<18500;i++){
  const x=-68+r()*33,z=-19+r()*48;if(pathDistance(x,z)<1.08)continue;
  const patch=Math.sin(x*.34+z*.29+Math.cos(x*.21))+.6*Math.cos(z*.45-x*.10);
  const h=.42+.22*patch+r()*.40,y=ground(x,z),a=r()*tau,dx=.15+.16*Math.sin(a),dz=.22*Math.cos(a),q=r();
  ears.add([x+dx*.52,y+h*.50,z+dz*.5],[dx,h,dz],[0,0,0],.021,h,pick(color,r),r()*7331);
  const xx=x+dx,zz=z+dz;
  if(patch>.98&&q<.062){for(let j=0;j<4;j++){const aa=a+j*1.57;ears.add([xx+.055*Math.cos(aa),y+h,zz+.055*Math.sin(aa)],[Math.cos(aa),.42,Math.sin(aa)],[0,0,0],.09,.13,poppy[q<.042?j%3:3+(j%2)],r()*7991);}}
  else{for(let j=0;j<4;j++){const side=j%2?1:-1;
   ears.add([xx+dx*j*.10+.025*side,y+h+j*.034,zz+dz*j*.10],[side*.48+dx,.85,.18],[0,0,0],.041+.01*r(),.116,pick(color,r),r()*8401);}
   ears.add([xx+dx*.41,y+h+.18,zz+dz*.41],[dx,.58,dz],[0,0,0],.018,.17,color[3],r()*7741);}
 }
 world.add(ears.mesh(shared,{movement:pulse,minPx:[.27,.72],maxPx:[18,65]}));
 const n=11,pos=new Float32Array(n*18),geo=new THREE.BufferGeometry(),col=new Float32Array(n*18),spots=[];
 for(let i=0;i<n;i++){const x=-51+r()*12,z=-7+r()*10;spots.push([x,ground(x,z)+.25,z,r(),r()]);for(let k=0;k<6;k++)col.set(k%3===1?[.39,.39,.44]:[.25,.28,.32],i*18+k*3);}
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('color',new THREE.BufferAttribute(col,3));const flock=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));flock.frustumCulled=false;world.add(flock);
 let birth=-200;
 return {flush(now){if(now-birth<3.5)return;birth=now;},step(now){
  const age=now-birth;flock.visible=age>=0&&age<10;if(!flock.visible)return;
  for(let i=0;i<n;i++){const [ox,oy,oz,a,b]=spots[i],t=THREE.MathUtils.clamp((age-a*.89)/8.2,0,1),arc=Math.sin(Math.PI*t),
   x=ox+Math.sin(t*tau*.85+a)*arc*3.2+t*6,z=oz-7*arc+2*b*t,
   y=oy+arc*(4.4+1.9*b),wing=.36*Math.sin(age*(8+b*2)+i*1.88);
   pos.set([x,y,z+.14,x-.48,y+wing,z+.07,x,y+.024,z-.20,x,y,z+.14,x+.47,y+wing*.95,z+.08,x,y+.024,z-.20],i*18);}
  geo.attributes.position.needsUpdate=true;
 }};
}
