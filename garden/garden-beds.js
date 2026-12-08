import {irisBeds} from './irises.js';
import * as THREE from 'three';
import {rng} from './noise.js';
import {v,ground,bank,roses,pathDistance,bridgeX,bridgeZ,bridgeHalf,deck,riverZ} from './layout.js';
import {surfaceMarks,shapes,pal,pick,mix,tau,pulse} from './paint.js';

export function beds(world,shared,sites){
 const r=rng(7401),s=shapes(shared),paint=surfaceMarks(),petals=surfaceMarks(),C=pal('354d4c 4e6f62 65907c 8eac91 b2bf9b'),iron=pal('4c665b 71937a'),leaf=pal('375e53 4e7967 75956c 96a478 637e56'),lav=pal('625780 786899 9989ac ada0cd cabbd9 e4cfe2'),pink=pal('934e65 b96278 da8b93 f5bbb3 efccc0'),yellow=pal('a17a44 e6b659 f8d78a f2c276');
 const b=(a,d,rad,color)=>s.beam(a,d,rad,color,1,7);
 function vine(x,y,z,rad,tones,hanging){
  for(let j=0;j<125;j++){const a=r()*tau,rr=rad*Math.sqrt(r()),xx=x+rr*Math.cos(a),zz=z+.45*rr*Math.sin(a),yy=y+Math.sin(a)*.16+r()*.28;
   paint.add([xx,yy,zz],[.54,-.24,.4],[0,0,0],.14,.34,pick(leaf,r),r()*8871);
   if(r()<.43){const length=.20+r()*(hanging?.94:.26);for(let k=0;k<8;k++){const t=k/8;
     petals.add([xx+.061*Math.sin(t*5+a),yy-t*length,zz+.055*Math.sin(t*7-a)],[.44-t,-.9,.12],[0,0,0],(.10+.08*r())*(1-.50*t),.13+.07*r(),pick(tones,r),r()*9781);}
   }
  }
 }
 for(let q=0;q<46;q++){
  const x=bridgeX-bridgeHalf+(q+.5)*bridgeHalf*2/46,h=deck(x);
  s.box(v(x,h-.13,bridgeZ),v(2*bridgeHalf/46+.012,.24,2.77),mix(C[1],C[4],.32+.25*r()));
 }
 for(const side of [-1,1]){
  const z=bridgeZ+1.41*side;
  for(let i=0;i<=28;i++){
   const x=bridgeX-bridgeHalf+i*bridgeHalf/14,h=deck(x);
   if(i%4===0){b(v(x,h-.69,z),v(x,h+1.16,z),.087,C[1]);s.ball(v(x,h+1.22,z),v(.134,.13,.134),C[3],1);}
   else b(v(x,h+.08,z),v(x,h+.97,z),.035,C[2]);
   if(i<28){const xx=x+bridgeHalf/14,hh=deck(xx);for(const [dy,sz,tone] of [[1.07,.088,3],[.39,.053,2],[-.32,.147,1]])b(v(x,h+dy,z),v(xx,hh+dy,z),sz,C[tone]);}
  }
 }
 const west=bridgeX-bridgeHalf+.9;
 for(let k=0;k<3;k++){const x=west+1.5*k;
  b(v(x,deck(x)-.15,bridgeZ-1.56),v(x-.17,deck(x)+3.2,bridgeZ-1.65),.105,iron[0]);
  b(v(x-.17,deck(x)+3.2,bridgeZ-1.65),v(x+.22,deck(x)+3.42,bridgeZ+.35),.07,iron[1]);
  vine(x,deck(x)+3.44,bridgeZ-.8,1.57,lav,true);
 }
 sites.push({type:'wisteria',p:v(west+1.3,deck(west+1.3)+3.15,bridgeZ-.9),rad:3.2});
 for(const [x,z] of roses){
  const h=ground(x,z),at=t=>v(x+1.66*Math.cos(t),h+1.82+1.59*Math.sin(t),z);
  for(const sign of [-1,1])b(v(x+sign*1.66,h-.10,z),v(x+sign*1.66,h+1.85,z),.07,iron[0]);
  for(let j=0;j<16;j++)b(at(j*Math.PI/16),at((j+1)*Math.PI/16),.064,iron[1]);
  for(let j=0;j<8;j++){const p=at(j*.41+.07);vine(p.x,p.y,p.z,.47,pink,false);}
  sites.push({type:'rose',p:v(x,h+3.25,z),rad:1.8});
 }
 const irisColors=pal('554a83 7656a3 8866b0 a596d5 c7b4e5 515c98 a683b6'),cream=pal('ae976d d5bf8b f4dcaa f5e4c9');
 const irisStand=irisBeds(world,shared);
 function iris(x,z,hue,scale,az){
  const kind=hue===irisColors?(Math.sin(x*.7+z*.34)>.44?1:0):2;
  irisStand.plant(x,z,kind,scale*(.65+.33*r()),az);
 }
 for(let row=0;row<15;row++){
  const x=20.3+row*1.25;
  for(let j=0;j<75;j++){const z=-8+j*.41+.32*r(),xx=x+.32*Math.sin(z*.28)+.44*(r()-.5);
   if(pathDistance(xx,z)<1.12)continue;
   if(j%13===0&&row%3===0)sites.push({type:'iris',p:v(xx,ground(xx,z)+.82,z),rad:1.03});
   iris(xx,z,row%7===1?cream:irisColors,.86+r()*.35,r()*tau);
  }
 }
 for(let j=0;j<75;j++){
  const z=-30+r()*56,sign=r()<.5?-1:1;
  let x=0;for(let a=0;a<25;a+=.35){if(bank(sign*a,z)>.3){x=sign*a;break;}}
  if(Math.abs(z-bridgeZ)<2.4)continue;
  for(let k=0;k<24;k++){const xx=x+(r()-.5)*1.85,zz=z+(r()-.5)*1.35;if(bank(xx,zz)<-.7||pathDistance(xx,zz)<.92)continue;iris(xx,zz,j%6===0?yellow:irisColors,.72+r()*.47,r()*tau);}
 }
 for(let j=0;j<1600;j++){
  const x=-65+r()*126,z=-39+r()*69;if(bank(x,z)<1.2||pathDistance(x,z)<1.15)continue;
  const hot=(Math.sin(x*.41+z*.38)+Math.cos(z*.49-x*.09))>1.17;
  if(!hot)continue;const shades=x< -35?yellow:r()<.48?pink:cream;
  for(let k=0;k<23;k++){const xx=x+(r()-.5)*2.2,zz=z+(r()-.5)*1.8,y=ground(xx,zz)+.20+r()*.28;
   petals.add([xx,y,zz],[.77,.44,.22],[0,0,0],.079+.039*r(),.13+.07*r(),pick(shades,r),r()*8211);}
 }
 irisStand.finish();world.add(s.finish(),paint.mesh(shared,{movement:pulse}),petals.mesh(shared,{movement:pulse,minPx:[.64,1.15]}));
}
