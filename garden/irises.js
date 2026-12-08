import {sunlight} from './sun.js';
import * as T from 'three';
import {rng} from './noise.js';
import {ground} from './layout.js';
import {rgb,mix} from './impasto.js';

function flowerGeometry(kind,variant,far=false){
 const pos=[],col=[],stroke=[],idx=[],r=rng(852+variant*47+kind);
 const swatches=[[0x494570,0x866baa,0xb5a1cc,0xd4bedc],[0x4b507d,0x786b9d,0xac9cc9,0xd5c6dd],[0x947a55,0xc5ac82,0xedcf9d,0xf4e0b6]];
 const tones=swatches[kind].map(rgb),olive=rgb(0x406650),silver=rgb(0x94a278);
 function ribbon(rows,widthSteps,emit){
  if(far){rows=Math.min(3,rows);widthSteps=2;}
  const start=pos.length/3;
  for(let j=0;j<=rows;j++)for(let k=0;k<=widthSteps;k++){const t=j/rows,s=2*k/widthSteps-1;const [x,y,z,c]=emit(t,s);
   pos.push(x,y,z);col.push(...c);stroke.push(t,s);if(j&&k){const i=start+j*(widthSteps+1)+k;idx.push(i-widthSteps-2,i-1,i,i-widthSteps-2,i,i-widthSteps-1);}}
 }
 const at=(a,reach,side,h)=>[Math.cos(a)*reach-Math.sin(a)*side,h,Math.sin(a)*reach+Math.cos(a)*side];
 for(let k=0;k<5;k++){const a=k*1.99+r()*.5,h=.45+r()*.45,reach=.11+r()*.27;
  ribbon(6,2,(t,s)=>{const w=.033*Math.sin(t*3.14159)**.66;return [...at(a,reach*t**1.65+(1-Math.abs(s))*.011,s*w,.014+h*(t-.085*t**4)),mix(olive,silver,.24+t*.2+(s===0?.30:0))];});}
 // A central folded stroke carries the corolla. Its three ridges are visible edge-on.
 for(let j=0;j<3;j++){const a=j*2.094; ribbon(4,2,(t,s)=>[...at(a,.053*t*t+.012,s*.012,t*.92),mix(olive,silver,.19+.28*t+.13*s)]);}
 for(let j=0;j<3;j++){
  const a=j*2.094+variant*.41,twist=(r()-.4)*.23;
  // Drooping falls open sideways at the shoulder and curl back at their lower lip.
  ribbon(8,4,(t,s)=>{const w=(.008+.083*Math.sin(t*Math.PI)**.76)*(1+.09*Math.sin(t*17.+j));
   const rr=.037+.20*Math.sin(t*2.0)+.014*t+.012*Math.abs(s)*Math.sin(t*5.2);
   const h=.927+.116*Math.sin(t*3.66)-.097*t*t+.013*Math.cos(s*5.+t*12.)*Math.abs(s)*t;
   let c=mix(tones[0],tones[2],.24+.30*t+.23*Math.abs(s)+.14*Math.sin(s*12+t*5));
   if(Math.abs(s)<.12&&t<.69)c=mix(rgb(0xc6a54f),rgb(0xeecb73),t);
   return [...at(a+twist*t,rr,s*w,h),c];});
  // Upright standards cup towards one another and have a pale, wavy crest.
  ribbon(9,4,(t,s)=>{const w=.085*Math.sin(t*Math.PI)**.72+.003,rr=.024+.071*Math.sin(t*Math.PI)+.026*t+.024*(1-Math.abs(s))*Math.sin(t*3.14);
   return [...at(a+1.05+.17*t,rr,s*w,.924+.245*t+.018*Math.sin(t*9.+s*6.)*s*s*t),mix(tones[1],tones[3],.13+.45*t+.25*Math.abs(s)+.09*Math.sin(t*5+s*9))];});
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('stroke',new T.Float32BufferAttribute(stroke,2));g.setIndex(idx);return g;
}
export function irisBeds(world,shared){
 const groups=new Map(),o=new T.Object3D(),r=rng(4771);
 const mat=new T.ShaderMaterial({uniforms:shared,side:T.DoubleSide,vertexColors:true,vertexShader:sunlight+`attribute vec2 stroke;varying vec2 B;varying vec3 C;uniform float uTime,reflected;uniform vec4 uBeacons[1];void main(){vec3 p=position;vec3 root=instanceMatrix[3].xyz;
 float w=sin(root.x*.63+root.z*.4-uTime*1.22),dt=uTime-uBeacons[0].w;float gust=exp(-max(dt,0.)*.32)*exp(-pow((length(root.xz-uBeacons[0].xz)-dt*5.)/2.8,2.));
 p.x+=p.y*p.y*(.024+.14*gust)*w;vec4 wp=instanceMatrix*vec4(p,1.);B=stroke;float sun=.5+.5*sin(root.x*.61+root.z*.89+.6*sin(root.z));
 C=sunPaint(color*(.83+.19*sun)+vec3(.035,.004,.033)*cos(root.x*.71-root.z*.86),wp.xyz);
 gl_Position=projectionMatrix*viewMatrix*wp;gl_Position.x+=reflected*.002*gl_Position.w*sin(wp.z*2.+wp.x*.55+uTime*.85);}`,
 fragmentShader:'varying vec3 C;varying vec2 B;void main(){float flank=sin(B.y*21.+2.5*sin(B.x*5.+B.y*3.));float veins=smoothstep(.59,.98,flank)*(1.-B.x*.66);float rim=pow(abs(B.y),4.)*smoothstep(.09,.65,B.x);gl_FragColor=vec4(C*(.969+.033*sin(B.y*39.+B.x*7.))-vec3(.055,.055,.025)*veins+vec3(.078,.047,.061)*rim,1.);}'});const templates=new Map();
 function plant(x,z,kind,scale,angle){const variant=Math.floor(r()*3);const id=kind*3+variant;const k=id+":"+Math.floor(x/14)+":"+Math.floor(z/14);
  let g=groups.get(k);if(!g)groups.set(k,g={id,kind,variant,items:[]});g.items.push([x,ground(x,z),z,scale,angle]);}
 function finish(){for(const {id,kind,variant,items} of groups.values()){
   if(!templates.has(id))templates.set(id,[flowerGeometry(kind,variant),flowerGeometry(kind,variant,true)]);const lod=templates.get(id),mesh=new T.InstancedMesh(lod[0],mat,items.length);mesh.userData.irisLod=lod;
   items.forEach(([x,y,z,s,a],i)=>{o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.setScalar(s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});mesh.computeBoundingSphere();world.add(mesh);}
 }return {plant,finish};
}