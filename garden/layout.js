import {MathUtils,Vector3} from 'three';

export const v=(x,y,z)=>new Vector3(x,y,z);
export const waterY=.20, bridgeZ=-6.5;
export const mid=z=>.8+2.3*Math.sin(z*.102)-.70*Math.cos(z*.187);
export function span(z){
  const oval=Math.sqrt(Math.max(0,1-((z+4)/29)**2));
  return oval*(6.0+6.2*Math.exp(-(((z-8)/9)**2))+7.3*Math.exp(-(((z+21)/9)**2)));
}
export function bank(x,z){
  if(z>25||z< -33)return Math.hypot(x-mid(MathUtils.clamp(z,-33,25)),Math.max(z-25,-33-z));
  return Math.abs(x-mid(z))-span(z);
}
export const bridgeX=mid(bridgeZ), bridgeHalf=span(bridgeZ)+2;
export function onBridge(x,z,margin=0){return Math.abs(x-bridgeX)<bridgeHalf+margin&&Math.abs(z-bridgeZ)<1.38+margin;}
export function deck(x){const q=Math.min(1,Math.abs((x-bridgeX)/bridgeHalf));return .93+1.48*(1-q*q);}
export const riverZ=x=>-48+3.1*Math.sin(x*.072);
export const pierZ=riverZ(27)+5.95;
export const onPier=(x,z)=>Math.abs(x-27)<1.17&&z>pierZ-3.32&&z<pierZ+.25;
export const riverEdge=(x,z)=>Math.abs(z-riverZ(x))-5.7;
export function ground(x,z){
  const d=bank(x,z),h=MathUtils.smoothstep(d,-1.1,2.4);
  const hill=MathUtils.smoothstep(d,5,22)*(.92+.60*Math.sin(x*.14+z*.075)+.34*Math.cos(z*.19));
  const nearRiver=MathUtils.smoothstep(riverEdge(x,z),-1.25,2.4);
  return -.62+(1.56*h+hill+.15*h*Math.sin(x*.38+z*.18))*nearRiver;
}
export const walkY=(x,z)=>onBridge(x,z,.08)?Math.max(deck(x),ground(x,z)):onPier(x,z)?waterY+.57:ground(x,z);
export const westLoop=[[-7,23],[-17,21],[-26,17],[-35,14],[-48,22],[-61,16],[-64,0],[-57,-13],[-40,-18],[-31,-27],[-21,-36],[-8,-37],[7,-36],[18,-30],[19,-17],[13,-7]];
export const eastLoop=[[13,-7],[22,-9],[31,-13],[43,-19],[52,-14],[52,5],[47,18],[38,23],[29,25],[20,21],[16,17],[16,6],[13,-7]];
const spurs=[[[18,-30],[28,-35],[41,-37],[54,-40]], [[22,-9],[24,3],[27,13],[30,24]], [[-25,18],[-25,2],[-22,-8],[-15,-10]], [[-9,24],[2,29],[16,25],[20,21]]];
const segments=[westLoop,eastLoop,...spurs].flatMap(nodes=>nodes.slice(1).map(([x,z],i)=>{
 const [a,b]=nodes[i],dx=x-a,dz=z-b;return [a,b,dx,dz,1/(dx*dx+dz*dz)];
}));
function outerPath(x,z){
 let best=Infinity;
 for(const [a,b,dx,dz,inv] of segments){
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)*inv));
  best=Math.min(best,(x-a-t*dx)**2+(z-b-t*dz)**2);
 }return Math.sqrt(best);
}
export function pathDistance(x,z){
  const lane=bank(x,z)-3.35-.57*Math.sin(z*.31+x*.14);
  const roseLane=Math.hypot((x-17)*.85,(z-8)*.38)-3.2;
  return Math.min(outerPath(x,z),Math.abs(lane),Math.abs(roseLane),Math.hypot(Math.max(0,Math.abs(x-bridgeX)-bridgeHalf-5),z-bridgeZ));
}
export const poplars=[[-10.8,-27.7,16.8],[-4.2,-32.5,19.1],[3.8,-33.2,18.0],[11.3,-28,19.8]];
export const roses=[[15.7,5.6],[16.1,9.4],[15.9,13.2]];
export const stops=[
 {id:'pond',name:'睡莲湾',at:[-5.15,18.15],look:[-1.65,1.60,-9.2]},
 {id:'bridge',name:'紫藤桥',at:[bridgeX+1.5,bridgeZ],look:[-6.8,1.2,7.7]},
 {id:'mirror',name:'杨影汀',at:[-10.5,-13.5],look:[.4,5.6,-32]},
 {id:'hay',name:'草垛田',at:[-55,13],look:[-44,4,-4]},
 {id:'orchard',name:'苹果园',at:[-27,14],look:[-32,3.0,2]},
 {id:'house',name:'园丁小院',at:[46,-11],look:[45,4,-22]},
 {id:'iris',name:'鸢尾花径',at:[29,19],look:[28,1.7,1]},
 {id:'river',name:'河湾渡口',at:[29,-34],look:[19,1.3,-48]},
 {id:'roses',name:'玫瑰廊',at:[16.15,15.8],look:[15.9,2.05,4.6]}
];
const solid=[
 ...poplars.map(([x,z])=>[x,z,.44]),[-16,15,.66],[11.9,22.3,.66],[-16,-22,.66],[17,-24,.65],
 ...[[-32,5],[-29,-1],[-36,9],[-24,6],[-32,17],[-38,0],[-23,-7],[-42,13],[-34,-7]].map(([x,z])=>[x,z,.42]),
 [-45,-3,3.10],[-54,-6.2,2.75],[-58,7,2.09],[-66,-14,2.28]
];
export function walkable(x,z){
 if(onBridge(x,z,-.12)||onPier(x,z))return true;
 if(solid.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r))return false;
 return bank(x,z)>.40&&riverEdge(x,z)>.6&&z>riverZ(x)&&z<33&&x> -67&&x<58
   &&!(x>38.7&&x<55.3&&z> -28.5&&z< -21.7);
}
