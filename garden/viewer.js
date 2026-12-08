import * as THREE from 'three';
import {gardenMap} from './map.js';
import {edgeMenu} from './edge-menu.js';
import {stops,ground,walkY,walkable,bank,mid,span,riverEdge,v,waterY,onBridge,onPier,bridgeX,bridgeZ,westLoop,eastLoop} from './layout.js';
import {gardenSky} from './atmosphere.js';
import {scenery} from './paint.js';
import {poolPass} from './water-pass.js';
import {tally} from './impasto.js';
import {thickets} from './thickets.js';
import {groves} from './groves.js';
import {beds} from './garden-beds.js';
import {harvest} from './wheat.js';
import {landmarks} from './landmarks.js';
import {livingWater} from './pond.js';
import {easels} from './easels.js';

import {hanging,works} from './hanging.js';


const $=s=>document.querySelector(s),view=$('#view'),nav=$('#tools');
document.title='莫奈 · 风过花园｜立体笔触版';document.body.classList.add('water-garden');$('#hint')?.remove();
function element(tag,parent,cls,txt=''){const o=document.createElement(tag);o.className=cls;o.textContent=txt;parent.append(o);return o;}
function button(parent,label,fn){const b=element('button',parent,'',label);b.type='button';b.onclick=fn;return b;}
const coarse=matchMedia('(pointer:coarse)').matches,manual=new URLSearchParams(location.search).has('capture');
const head=element('header',document.body,'garden-caption');element('h1',head,'','风过花园');element('p',head,'','莫奈的池塘与河谷');
const label=element('output',document.body,'garden-message');
const first=element('p',document.body,'garden-help',coarse?'左侧滑动走路，右侧拖动环顾，轻点花枝或水面':'WASD 走路　拖动环顾　点击花枝或水面');
const travels=element('div',nav,'garden-stops');for(const s of stops)button(travels,s.name,()=>{place(s);dock.close();});
const touring=button(nav,'沿园径漫步',()=>{startTour();dock.close();});
const full=button(nav,'全屏游园',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();dock.close();}catch{say('当前浏览器未提供全屏');}});
document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'退出全屏':'全屏游园';});
element('small',nav,'garden-controls',coarse?'左下滑动走路，右侧拖动环顾。轻点水面、花枝或小舟。':'WASD 行走，拖动环顾，Q / R 转身。轻点景物或按 E 触碰正前方。');
const dock=edgeMenu(nav,coarse);const drawMap=gardenMap(nav,s=>{place(s);dock.close();});
const gallery=hanging(goWork);let framed=null;
function matchWork(s){let i=works.findIndex(w=>w.id===s.id);if(i<0)i=works.findIndex(w=>w.id==='iris');return i;}
function goWork(index){const w=works[index];place(w);framed=w;inspecting=-1;gallery.show(index);setSky(index);atStop=nearest();camera.fov=w.fov+(innerWidth/innerHeight<.8?14:0);camera.updateProjectionMatrix();shared.uPixel.value=2*Math.tan(camera.fov*Math.PI/360)/canvas.height;pose();paint();}
const renderer=new THREE.WebGLRenderer({antialias:true,stencil:true,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.autoClear=false;renderer.info.autoReset=false;
const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','可自由步行的莫奈花园');view.append(canvas);
const world=new THREE.Scene(),camera=new THREE.PerspectiveCamera(53,1,.07,235);camera.rotation.order='YXZ';
const shared={uTime:{value:0},uPixel:{value:0},reflected:{value:0},uBeacons:{value:[new THREE.Vector4(0,0,0,-1000)]},rings:{value:Array.from({length:8},()=>new THREE.Vector4(0,0,-1,0))}};
const setSky=gardenSky(world,shared);const sites=[];thickets(world,shared);scenery(world,shared);groves(world,shared,sites);beds(world,shared,sites);const haven=landmarks(world,shared,sites);
const stands=easels(world,shared);let inspecting=-1;
const living=livingWater(world,shared,haven,harvest(world,shared),say);
const frame=poolPass(renderer,world,shared);
const keys=new Set(),pointers=new Map(),joy=new THREE.Vector2(),eye=v(0,0,0),ray=new THREE.Raycaster(),scratch=v(0,0,0),sphere=new THREE.Sphere();
let yaw=0,pitch=0,now=0,last=0,until=0,lastAction=-100,walkPhase=0,bob=0,tour=false,routeIndex=0,atStop=0,travelled=0;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),limit=THREE.MathUtils.clamp;
const route=[...westLoop,[bridgeX+.55,bridgeZ],[-12,bridgeZ],[-16.8,3],[-18.1,16.8],[-7,23],[1,29],[14,25],[20,21],...eastLoop.slice(0,-1).reverse(),[20.5,-24.9],[28,-35],[36,-37],[28,-35],[18,-30],[20,-20],[13,bridgeZ],[bridgeX,bridgeZ],[-13,bridgeZ],[-17,7],[-18.1,16.8],[-7,23]];
function nearest(){let k=0,d=Infinity;stops.forEach((s,i)=>{const n=Math.hypot(s.at[0]-eye.x,s.at[1]-eye.z);if(n<d){d=n;k=i;}});return k;}
function say(msg){label.textContent=msg;label.classList.add('visible');until=now+3.3;}
function stopTour(){tour=false;touring.textContent='沿园径漫步';}
function startTour(){
 if(tour){stopTour();return;}let m=Infinity;
 for(let i=0;i<route.length;i++){const d=Math.hypot(route[i][0]-eye.x,route[i][1]-eye.z);if(d<m){routeIndex=i;m=d;}}
 const p=route[routeIndex];eye.set(p[0],walkY(...p)+1.76,p[1]);routeIndex=(routeIndex+1)%route.length;tour=true;touring.textContent='停下漫步';say('沿园径漫步 · 拖动画面或按方向键可接手');
}
function place(s){inspecting=-1;framed=null;gallery.show(matchWork(s));setSky(matchWork(s));camera.fov=innerWidth/innerHeight<.8?67:53;camera.updateProjectionMatrix();shared.uPixel.value=2*Math.tan(camera.fov*Math.PI/360)/canvas.height;stopTour();const [x,z]=s.at;eye.set(x,walkY(x,z)+1.78,z);const [a,b,c]=s.look;
 yaw=Math.atan2(x-a,z-c);pitch=Math.atan2(b-eye.y,Math.hypot(a-x,c-z));atStop=stops.indexOf(s);say(s.name);pose();}
function pose(){camera.position.copy(eye);camera.position.y+=bob;camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();if(dock.open)drawMap(eye,yaw);}
function move(dx,dz){const ox=eye.x,oz=eye.z;
 if(walkable(ox+dx,oz+dz)){eye.x+=dx;eye.z+=dz;}else if(walkable(ox+dx,oz))eye.x+=dx;else if(walkable(ox,oz+dz))eye.z+=dz;
 const length=Math.hypot(eye.x-ox,eye.z-oz);travelled+=length;return length;}
function advance(dt){now+=dt;let length=0;
 if(keys.has('KeyQ'))yaw+=dt*1.45;if(keys.has('KeyR'))yaw-=dt*1.45;
 if(tour){const target=route[routeIndex],dx=target[0]-eye.x,dz=target[1]-eye.z,d=Math.hypot(dx,dz);
  if(d<.36){routeIndex=(routeIndex+1)%route.length;}else{
   const step=Math.min(d,2.65*dt);length=move(dx/d*step,dz/d*step);
   yaw+=wrap(Math.atan2(-dx,-dz)-yaw)*(1-Math.exp(-dt*1.65));pitch+=(-.105-pitch)*(1-Math.exp(-dt*.87));
  }
 }else{
  const f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-joy.y;
  const l=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x;
  const norm=Math.max(1,Math.hypot(l,f)),speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?6.15:3.75)*dt/norm;
  length=move((l*Math.cos(yaw)-f*Math.sin(yaw))*speed,(-l*Math.sin(yaw)-f*Math.cos(yaw))*speed);
 }
 if(length>.001)inspecting=-1;if(inspecting<0)eye.y+=(walkY(eye.x,eye.z)+1.78-eye.y)*(1-Math.exp(-dt*15));walkPhase+=length*2.8;bob=length>.001?.022*Math.sin(walkPhase):bob*Math.exp(-dt*15);
 shared.uTime.value=now;living.step(now);pose();
 const near=nearest();if(near!==atStop&&Math.hypot(stops[near].at[0]-eye.x,stops[near].at[1]-eye.z)<5){atStop=near;if(!framed||Math.hypot(eye.x-framed.at[0],eye.z-framed.at[1])>5){framed=null;gallery.show(matchWork(stops[near]));setSky(matchWork(stops[near]));say(stops[near].name);}}
 if(now>until)label.classList.remove('visible');if(now>9){head.classList.add('quiet');first.classList.add('quiet');}
}
function paint(){pose();renderer.info.reset();frame.render(camera);}
function resize(){const {width:w,height:h}=view.getBoundingClientRect();renderer.setPixelRatio(Math.min(devicePixelRatio,1.45,(coarse?1100:1800)/w,(coarse?1450:1200)/h));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=(framed?.fov??53)+(w/h<.8?14:0);camera.updateProjectionMatrix();shared.uPixel.value=2*Math.tan(camera.fov*Math.PI/360)/canvas.height;paint();}
function aim(px,py){
 if(now-lastAction<.13)return false;
 const rect=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((px-rect.left)/rect.width*2-1,1-2*(py-rect.top)/rect.height),camera);
 const easel=stands.hit(px,py,camera,rect);
 if(easel){
  if(inspecting===easel.i){goWork(easel.i);return 'easel';}
  goWork(easel.i);framed=null;inspecting=easel.i;
  const target=easel.face.getWorldPosition(v(0,0,0)),direction=v(0,0,1).applyQuaternion(easel.root.quaternion);
  eye.copy(target).addScaledVector(direction,1.58);eye.y=target.y+.11;const sight=target.clone().sub(eye);
  yaw=Math.atan2(-sight.x,-sight.z);pitch=Math.atan2(sight.y,Math.hypot(sight.x,sight.z));pose();paint();say(easel.w.name+' · '+easel.w.date);return 'easel';
 }
 const rr=ray.ray;let surface=null,hit=Infinity;
 for(let d=.16;d<100;d+=.20){rr.at(d,scratch);const x=scratch.x,z=scratch.z,h=Math.max(waterY,walkY(x,z));if(scratch.y<=h){surface=scratch.clone().setY(h);hit=d;break;}}
 let chosen=null,best=hit;
 for(const site of sites){sphere.center.copy(site.p);sphere.radius=site.rad;
  const p=rr.intersectSphere(sphere,scratch);if(!p)continue;const d=rr.origin.distanceTo(p);if(d<best&&d<53){best=d;chosen=site;}}
 if(chosen){living.touch(chosen,now);lastAction=now;return chosen.type;}
 if(surface){const {x,z}=surface;
  if((bank(x,z)<-.10&&!onBridge(x,z))||(riverEdge(x,z)<-.2&&!onPier(x,z))){living.ring(surface,now,bank(x,z)<-.10);lastAction=now;return 'water';}
  if(x< -34&&z> -20){living.touch({p:surface,type:'wheat'},now);lastAction=now;return 'wheat';}
  if(x>19&&x<40&&z> -10&&z<21){living.touch({p:surface.clone().add(v(0,.9,0)),type:'iris'},now);lastAction=now;return 'iris';}
 }return false;
}
canvas.addEventListener('pointerdown',e=>{canvas.focus();canvas.setPointerCapture(e.pointerId);const stick=e.pointerType==='touch'&&e.clientX<innerWidth*.37&&e.clientY>innerHeight*.5;
 pointers.set(e.pointerId,{sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,drag:false,stick});});
canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p)return;
 if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>5)p.drag=true;
 if(p.drag){stopTour();if(p.stick){joy.set(limit((e.clientX-p.sx)/53,-1,1),limit((e.clientY-p.sy)/53,-1,1));}else{yaw-=(e.clientX-p.x)*.0035;pitch=limit(pitch-(e.clientY-p.y)*.0035,-1.25,1.22);}}
 p.x=e.clientX;p.y=e.clientY;});
function release(e){const p=pointers.get(e.pointerId);if(!p)return;if(!p.drag&&e.type==='pointerup')aim(e.clientX,e.clientY);if(p.stick)joy.set(0,0);pointers.delete(e.pointerId);}
for(const x of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(x,release);
addEventListener('keydown',e=>{
 if(e.target.tagName==='SELECT')return;
 if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyA','KeyD','KeyS','KeyQ','KeyR','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();stopTour();keys.add(e.code);}
 if(e.code==='KeyE'){const rect=canvas.getBoundingClientRect();aim(rect.left+rect.width*.5,rect.top+rect.height*.5);}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();pointers.clear();joy.set(0,0);});
function tick(ms){const dt=last?Math.min(.12,(ms-last)/1000):.016;last=ms;if(!document.hidden){advance(dt);paint();}requestAnimationFrame(tick);}
resize();goWork(2);addEventListener('resize',resize);$('#loading')?.remove();if(!manual)requestAnimationFrame(tick);
if(manual)window.lab={ready:true,advance,paint,go:id=>{place(stops.find(s=>s.id===id));paint();},route,stops,sites,
 step:(dt,n=1)=>{for(let k=0;k<n;k++)advance(dt);paint();},aim,project:p=>{const q=v(...p).project(camera);const r=canvas.getBoundingClientRect();return [r.left+(1+q.x)*r.width/2,r.top+(1-q.y)*r.height/2];},
 stats:()=>({...living.stats(),time:now,pos:eye.toArray(),travelled,tour,routeIndex,yaw,pitch}),orient:(a,b)=>{yaw=a;pitch=b;pose();},goWork,works,stands,startTour,
 inspection:()=>({...frame.stats(),brushes:tally.marks,meshes:world.children.length,textures:renderer.info.memory.textures,activeSamplers:renderer.info.programs.flatMap(p=>p.getUniforms().seq.filter(u=>[35678,35680,35679,36289].includes(u.type)).map(u=>u.id))})};
