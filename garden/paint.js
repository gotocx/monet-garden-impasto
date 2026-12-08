import * as THREE from 'three';
import {rgb,mix,surfaceMarks,bodyMaterial} from './impasto.js';
import {paintedShapes} from './forms.js';
import {rng} from './noise.js';
import {v,bank,ground,walkY,pathDistance,riverEdge,riverZ,bridgeX,bridgeZ,bridgeHalf,deck,onBridge} from './layout.js';
export {rgb,mix,surfaceMarks};
export const tau=Math.PI*2,pal=s=>s.split(' ').map(h=>rgb(parseInt(h,16)));
export const pick=(a,r)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
export const pulse=true;
export const pigments=bodyMaterial;
export function shapes(shared){return paintedShapes(shared,pigments(shared));}
export function scenery(world,shared){
 const random=rng(4147),base=[],colors=[],idx=[],step=.8,cols=245,rows=175;
 const field=rgb(0xaca16e),shade=rgb(0x536b53),path=rgb(0xc7b59c),bankGreen=rgb(0x617651);
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const x=-99+i*step,z=-87+j*step,h=ground(x,z);
  const p=pathDistance(x,z),s=Math.sin(x*.39+z*.16)*.5+Math.sin(x*.13-z*.34)*.32;
  const wheat=THREE.MathUtils.smoothstep(-x,32,46)*THREE.MathUtils.smoothstep(z,-27,-14);
  let c=mix(mix(shade,bankGreen,.61+s*.31),field,wheat*.90);
  c=mix(c,path,(1-THREE.MathUtils.smoothstep(p,.64,1.7))*(.78+.09*s));
  const stain=.36*Math.sin(x*.21-z*.14+.75*Math.sin(z*.32))+.32*Math.cos(z*.55+x*.18)+.26*Math.sin(x*.54+z*.35);
  c=mix(c,isWheatTint(wheat,stain),Math.min(.34,Math.abs(stain)*.38)*Math.min(1,p*.7));
  c=c.map((a,k)=>a+.028*s+(.012+.012*k)*Math.sin(x*.55+z*.49));
  const orchard=Math.exp(-(((x+32)/12)**2+((z-5)/14)**2));
  const irisPath=Math.exp(-(((x-29)/8)**2+((z-5)/16)**2));
  const rays=Math.sin(x*.60+z*.82+1.6*Math.sin(z*.67))*.16+Math.cos(x*2.53-z*.84)*.06;
  c=mix(c,mix(rgb(0x816b67),rgb(0xc9ae9a),.55+rays),orchard*.87);
  c=mix(c,mix(rgb(0x856e71),rgb(0xceab9b),.62+rays),irisPath*(.27+.61*(1-THREE.MathUtils.smoothstep(p,1.3,2.6))));
  colors.push(...c);base.push(x,h,z);if(i&&j){const k=j*(cols+1)+i;idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(base,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
 world.add(new THREE.Mesh(geo,pigments(shared)));
 const grass=surfaceMarks(),greens=pal('577344 627e54 829655 a29f63 537765 425f52 717653 9b9d69'),straw=pal('b59a56 cab571 d3b982 a18458 c7a068');
 for(let i=0;i<36000;i++){
  const x=-69+random()*133,z=-49+random()*85;if(bank(x,z)<.12||riverEdge(x,z)<.2||onBridge(x,z))continue;
  const p=pathDistance(x,z),isWheat=x< -34&&z> -20;
  const h=ground(x,z),ph=random()*tau;
  if(p<1.05){
    grass.add([x,h+.012,z],[.9,0,.37],[0,1,0],.07+random()*.12,.17+random()*.32,pick(palPath,random),random()*9700);
    continue;
  }
  const region=.55*Math.sin(x*.44+z*.19)+.36*Math.cos(x*.16-z*.61);const c=mix(pick(isWheat?straw:greens,random),isWheat?(region>.15?rgb(0xc4a057):rgb(0x93815a)):(region>.15?rgb(0xb1ac65):rgb(0x456b59)),.31),len=(.10+random()*.20)*(isWheat?2.15:1);
  for(let q=0;q<4;q++){const dx=(random()-.5)*.28,dz=(random()-.5)*.28;
   grass.add([x+dx,h+len*.43,z+dz],[.36*Math.sin(ph+q)+.30,1,.45*Math.cos(ph+q)],[0,0,0],.025+random()*.036,len,c,random()*9973);}
 }
 // Scumbled ground follows flower rows, pockets of leaf litter and the worn garden paths.
 const litter=pal('96817e a08c82 c2a498 cfbdac c5b8a3 d9cdba 84796e'),dust=pal('947f82 cba395 d8bba0 bab39c ab908a');
 for(let i=0;i<45000;i++){const x=-66+random()*123,z=-36+random()*68,d=pathDistance(x,z);
  if(bank(x,z)<.35||riverEdge(x,z)<.4||onBridge(x,z))continue;
  const orchard=((x+32)/13)**2+((z-5)/17)**2<1,flowerRow=x>18&&x<42&&z>-10&&z<23;
  if(!orchard&&!flowerRow&&d>1.9&&random()<.86)continue;
  const h=ground(x,z),l=.11+random()*.23,dir=[.75+.15*Math.sin(z),0,.28+.32*Math.sin(x*.24)];
  const tone=orchard?pick(litter,random):d<1.9?pick(dust,random):pick(greens,random);
  grass.add([x,h+.021,z],dir,[0,1,0],l*.45,l*1.57,tone,random()*8001);
 }
 world.add(grass.mesh(shared,{movement:pulse,minPx:[.35,.85],maxPx:[18,70]}));

}
const palPath=pal('aeab92 d0c2a3 baad9a ab9890 9e9c84');

function isWheatTint(wheat,h){return wheat>.5?(h>0?rgb(0xd5af68):rgb(0x9a8569)):(h>0?rgb(0xabb465):rgb(0x476b69));}

