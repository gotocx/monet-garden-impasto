import * as THREE from 'three';
import {ground,v} from './layout.js';
import {shapes,pal} from './paint.js';
export function pollinators(world,shared){
 const s=shapes(shared),c=pal('524638 c79d4c e3bb5d e6dda4');
 s.ball(v(0,0,0),v(.098,.072,.165),c[0]);s.ball(v(0,0,.052),v(.104,.080,.052),c[2]);s.ball(v(0,0,-.075),v(.087,.071,.038),c[1]);s.ball(v(0,.026,.135),v(.064,.060,.069),c[0]);
 const body=s.finish(),wingGeo=new THREE.SphereGeometry(1,8,5),wingMat=new THREE.MeshBasicMaterial({color:new THREE.Color(.87,.84,.72)}),bees=[];
 const home=v(28,ground(28,9)+1.01,9);let target=home.clone(),depart=-100,visits=0;
 for(let i=0;i<5;i++){
  const root=new THREE.Group(),wings=[];root.add(body.clone());
  for(const side of [-1,1]){const wing=new THREE.Mesh(wingGeo,wingMat);wing.position.set(side*.069,.054,-.025);wing.scale.set(.12,.013,.074);root.add(wing);wings.push(wing);}
  const p=home.clone().add(v(i*.31,0,i*.21));root.position.copy(p);world.add(root);bees.push({root,wings,start:p.clone()});
 }
 function visit(next,now){for(const b of bees)b.start.copy(b.root.position);target.copy(next);depart=now;visits++;}
 function step(now){const age=now-depart;
  for(let i=0;i<bees.length;i++){const b=bees[i],t=THREE.MathUtils.clamp((age-i*.13)/1.67,0,1),f=t*t*(3-2*t),a=i*2.41+now*(.81+i*.035);
   const radius=visits?.36+i*.052:1.2+i*.29,xx=target.x+Math.cos(a)*radius,zz=target.z+Math.sin(a*1.27)*radius;
   b.root.position.set(THREE.MathUtils.lerp(b.start.x,xx,f),THREE.MathUtils.lerp(b.start.y,target.y+.22+.21*Math.sin(a*2.12),f)+.79*Math.sin(t*Math.PI),THREE.MathUtils.lerp(b.start.z,zz,f));
   b.root.rotation.y=age<1.8?Math.atan2(xx-b.start.x,zz-b.start.z):Math.atan2(-Math.sin(a),Math.cos(a*1.27));
   const flap=.38+Math.sin(now*37+i)*.68;b.wings[0].rotation.z=-flap;b.wings[1].rotation.z=flap;
  }
 }
 return {visit,step,count:()=>visits};
}
