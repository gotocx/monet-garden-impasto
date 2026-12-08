import * as THREE from 'three';
import {rng} from './noise.js';
import {lilyMeshData,leaf,bloom} from './water-lilies.js';
import {pondGarden} from './pond-garden.js';
import {v,waterY,bank,riverEdge,ground,mid,span,bridgeZ} from './layout.js';
import {riverSails} from './river-sails.js';
import {pollinators} from './bees.js';
import {tau,pal,pick} from './paint.js';

export function livingWater(world,shared,haven,harvest,report){
 const sail=riverSails(world,shared),bees=pollinators(world,shared),r=rng(306);
 const marks=shared.rings,shader=shared,garden=pondGarden(shared,world);
 const beds=[],data=lilyMeshData(),points=[];
 for(const [z,side,factor,reach] of [[18,-1,.52,2.1],[15,1,.55,2.45],[12,-1,.61,2.4],[7,1,.68,3.25],[6,-1,.55,2.1],[1,1,.78,2.6],[-2,-1,.57,1.8],[-10,1,.61,1.8],[-12,-1,.65,2.25],[-16,1,.68,3.0],[-20,-1,.49,3.0],[-25,1,.61,2.45],[-28,-1,.44,1.75],[9,.1,.24,1.2]]){
  const x=mid(z)+side*span(z)*factor,taken=[];beds.push(v(x,waterY+.05,z));
  for(let i=0;i<77;i++){const theta=r()*tau,d=Math.sqrt(r()),xx=x+reach*d*Math.cos(theta),zz=z+reach*.71*d*Math.sin(theta),rad=.16+.32*r();
   if(bank(xx,zz)>-.45||taken.some(([a,b,s])=>Math.hypot(a-xx,b-zz)<(s+rad)*.67))continue;
   taken.push([xx,zz,rad]);leaf(data,r,xx,zz,waterY+.034+r()*.023,rad,r()*tau,r());
   if(i<8&&r()<.66)bloom(data,r,xx+.1,waterY+.094,zz,rad*(.48+.35*r())+.050,r()<.28?'cream':'pink');
  }
 }
 const pads=new THREE.Mesh(data.geometry(),new THREE.ShaderMaterial({uniforms:shader,side:THREE.DoubleSide,vertexShader:`attribute vec3 color;varying vec3 C,P;uniform vec4 rings[8];uniform float uTime;
 void main(){C=color;P=position;float w=.008*sin(P.x*.9+P.z*2.3-uTime*.70);for(int i=0;i<8;i++){vec4 h=rings[i];if(h.z<0.)continue;float d=length(P.xz-h.xy)-h.z*1.35;w+=.074*exp(-d*d*6.-h.z*.52)*sin(d*15.);}P.y+=w;gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}`,
 fragmentShader:'varying vec3 C,P;void main(){float g=(.54+.22*sin(dot(P.xz,vec2(6.7,13.1))+1.6*sin(P.x*7.2+.7*P.z))+ .10*cos(P.z*24.+P.x*13.6));gl_FragColor=vec4(C*(.93+.18*g),1.);}'}));world.add(pads);
 const drops=[],events=[],batches=[];let cursor=0,flowers=0,wind=0,launches=0;
 const names={apple:'苹果花落进树下的草丛',rose:'玫瑰花瓣沿花廊飘落',poplar:'风从杨树梢掠向池面',wisteria:'紫藤花落向桥下',iris:'蜜蜂正飞来采粉，点另一丛鸢尾可以引它们过去',wheat:'风正向下一排麦穗推进',boat:'木舟离岸，船尾泛起水纹'};
 const petalGeo=new THREE.SphereGeometry(.085,5,3),petalMat=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
 const floaters=new THREE.InstancedMesh(petalGeo,petalMat,384),obj=new THREE.Object3D();floaters.count=0;floaters.frustumCulled=false;world.add(floaters);
 function flower(point,now){
  garden.add(point.clone().setY(waterY+.048),1.65+.48*r(),r()*tau,Math.floor(r()*3),now,2);flowers++;
 }
 function ring(point,now,touch=false){
  const index=cursor++%8;points[index]={p:point.clone(),time:now};
  if(!touch)return;
  const drop={birth:now,duration:0,onWater:true,end:point.clone().setY(waterY+.045),size:1.8,turn:r()*tau,variant:Math.floor(r()*3)};
  while(drops.length&&now-drops[0].birth>3.45)drops.shift();
  garden.meet(drop,drops,p=>bank(p.x,p.z)<-.15);drops.push(drop);if(drops.length===1)report('趁水纹还在，点旁边的水面');
 }
 function touch(site,now){
  shared.uBeacons.value[0].set(site.p.x,site.p.y,site.p.z,now);wind++;
  report(names[site.type]);
  if(site.type==='boat'){
   haven.push(now);launches++;for(let n=0;n<5;n++)events.push({time:now+n*.38,p:haven.rest.clone().add(v(-n*.32,0,.2)),flower:false});return;
  }
  if(site.type==='iris'){bees.visit(site.p,now);return;}
  if(site.type==='wheat'){harvest.flush(now);return;}
  const aquatic=site.type==='poplar'||site.type==='wisteria',end=aquatic?beds.reduce((a,b)=>a.distanceToSquared(site.p)<b.distanceToSquared(site.p)?a:b).clone():site.p.clone().add(v(1.2,0,.9));
  if(aquatic&&site.type==='wisteria')end.set(site.p.x+3.5,waterY+.045,bridgeZ-5.7);
  if(!aquatic)end.y=ground(end.x,end.z)+.08;
  const colors=pal(site.type==='wisteria'?'cfb6e0 a69ac5 dacbe4':site.type==='poplar'?'afaf62 d0ba70 b7ad69':site.type==='iris'?'9280ce b4a3e6 d5cfdf':'df9fa6 f4c6be ecb8c1');
  if(batches.length>=5)batches.shift();
  batches.push({start:site.p.clone(),end:end.clone(),time:now,duration:aquatic?2.65:2.2,
   seeds:Array.from({length:61},()=>[r(),r(),r(),r(),new THREE.Color().setRGB(...pick(colors,r))])});
  if(aquatic)events.push({time:now+2.69,p:end.clone(),flower:true});
 }
 function step(now){sail(now);
  for(let i=events.length-1;i>=0;i--)if(now>=events[i].time){const e=events.splice(i,1)[0];ring(e.p,now);if(e.flower){flower(e.p,now);report('落瓣拨开倒影，一朵睡莲舒展开来');}}
  for(let i=0;i<8;i++){const hit=points[i],u=marks.value[i];if(hit&&now-hit.time<3.45)u.set(hit.p.x,hit.p.z,now-hit.time,1.2);else u.z=-1;}
  garden.advance(now,m=>{flower(m.point,now);report('两道水纹相遇，水面添了一朵睡莲');});
  let count=0;
  for(let i=batches.length-1;i>=0;i--){const b=batches[i],age=now-b.time;if(age>b.duration+1.18){batches.splice(i,1);continue;}
   for(const [a,c,d,e,color] of b.seeds){const t=(age-a*.62)/(b.duration+.43*c);
    if(t<0||t>=1)continue;const arc=Math.sin(t*Math.PI),phase=t*7+a*tau;
    obj.position.lerpVectors(b.start,b.end,t);obj.position.x+=(a-.5)*1.8+arc*(.7+c+Math.sin(phase)*.46);obj.position.y+=(c-.5)*.36*(1-t)+arc*(.38+d*.65);obj.position.z+=(d-.5)*1.55+arc*Math.cos(phase)*.73;
    obj.rotation.set(phase*1.5,e*tau+t*3.,phase);obj.scale.set(1.22,.35,1.03);obj.updateMatrix();floaters.setMatrixAt(count,obj.matrix);floaters.setColorAt(count++,color);}
  }
  floaters.count=count;floaters.instanceMatrix.needsUpdate=true;if(floaters.instanceColor)floaters.instanceColor.needsUpdate=true;haven.step(now);harvest.step(now);bees.step(now);
 }
 return {touch,ring,step,stats:()=>({flowers,wind,launches,beeVisits:bees.count(),rings:cursor,beds:beds.length})};
}
