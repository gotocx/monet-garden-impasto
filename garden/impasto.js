import {sunlight} from './sun.js';
import * as T from 'three';
import {rng} from './noise.js';
export const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// The paint sits on a tapered nine-vertex ridge. Width follows the surface's tangent plane.
const shape=[[-.54,0,.15],[-.28,-.44,0],[-.26,.04,.88],[-.29,.43,.03],[.20,-.47,.02],[.22,.07,1],[.24,.39,.03],[.53,.06,.19],[0,-.01,-.32]];
const facets=[0,1,2,0,2,3,1,4,5,1,5,2,2,5,6,2,6,3,4,7,5,5,7,6,0,8,1,1,8,4,4,8,7,7,8,6,6,8,3,3,8,0];
const lighting=`
uniform float reflected;
 ${sunlight}
vec3 finishPaint(vec3 c,vec3 p){c=sunPaint(c,p);
 return mix(c,vec3(.66,.72,.73),smoothstep(32.,145.,distance(p,cameraPosition))*.43);}
`;
export function bodyMaterial(shared){
 return new T.ShaderMaterial({uniforms:shared,vertexColors:true,side:T.DoubleSide,vertexShader:`
 uniform float reflected,uTime;varying vec3 C,P,N;void main(){C=color;vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;gl_Position.x+=reflected*.0018*gl_Position.w*sin(P.z*2.+P.x*.55+uTime*.85);}`,
 fragmentShader:lighting+`varying vec3 C,P,N;void main(){if(reflected>.5&&P.y<.24)discard;float light=.91+.10*dot(N,vec3(-.46,.75,.42));
 float br=sin(P.y*54.+P.x*11.+4.*sin(P.z*16.+P.y*6.))*.012+sin(P.z*21.+P.x*12.+P.y*7.)*.012;
 gl_FragColor=vec4(finishPaint(C*light+br,P),1.);}`});
}
function brushMaterial(shared,mode){
 return new T.ShaderMaterial({uniforms:shared,side:T.DoubleSide,
 vertexShader:`attribute vec3 origin,along,face,ink,size;varying vec3 C;varying vec2 uvStroke;uniform float uTime;uniform vec4 uBeacons[1];`+lighting+`
 void main(){
 vec3 axis=normalize(along),n=face;float seed=size.z;vec3 p=origin;
 if(length(n)<.4){n=vec3(cos(seed),.46,sin(seed));}
 vec3 lateral=cross(n,axis);if(dot(lateral,lateral)<.001)lateral=cross(abs(axis.y)>.81?vec3(1,0,0):vec3(0,1,0),axis);
 lateral=normalize(lateral);n=normalize(cross(axis,lateral));float bend=.15*sin(seed)*cos(position.x*3.14159);
 ${mode?`float age=uTime-uBeacons[0].w,dist=distance(p.xz,uBeacons[0].xz);
 float gust=exp(-.23*max(0.,age))*exp(-pow((dist-age*5.)/3.3,2.));
 float wind=sin(p.x*.46+p.z*.31-uTime*1.35+p.y*.64);
 p.x+=(.029+.095*gust)*wind*clamp(p.y,.12,3.5);axis.x+=(.07+.31*gust)*wind;`:''}
 float reach=1.+.29*smoothstep(15.,74.,distance(p,cameraPosition));p+=axis*position.x*size.y*reach+lateral*(position.y+bend)*size.x*reach+n*size.x*(position.z*.21+.12*cos(position.x*3.14159));
 vec3 wp=(modelMatrix*vec4(p,1.)).xyz;
 float ridge=position.z*.061-position.y*.058;C=finishPaint(ink*(.977+ridge)+ridge*.31,wp);uvStroke=position.xy;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);gl_Position.x+=reflected*.0020*gl_Position.w*sin(wp.z*2.+wp.x*.55+uTime*.85);
 }`,fragmentShader:`varying vec3 C;varying vec2 uvStroke;void main(){float br=sin(uvStroke.y*37.+sin(uvStroke.x*8.))*cos(uvStroke.x*2.8); gl_FragColor=vec4(C+.012*br,1.);}`});
}
const mats=new WeakMap();
export const tally={marks:0};
export function surfaceMarks(){
 const tiles=new Map();
 function add(p,a,n,w,h,c,seed){
  const key=(Math.floor(p[0]/16)+32)*128+Math.floor(p[2]/16)+32;
  let items=tiles.get(key);if(!items)tiles.set(key,items=[]);
  items.push(...p,...a,...n,w,h,seed,...c);
 }
 function mesh(shared,opt={}){
  const moving=Boolean(opt.movement);let cache=mats.get(shared);if(!cache)mats.set(shared,cache=new Map());
  if(!cache.has(moving))cache.set(moving,brushMaterial(shared,moving));
  const group=new T.Group();for(const items of tiles.values()){
   const random=rng(713+items.length);
   for(let i=items.length/15-1;i>0;i--){const j=Math.floor(random()*(i+1));for(let q=0;q<15;q++){const x=i*15+q,y=j*15+q,tmp=items[x];items[x]=items[y];items[y]=tmp;}}
   const geo=new T.InstancedBufferGeometry(),data=new T.InstancedInterleavedBuffer(new Float32Array(items),15);
   geo.setAttribute('position',new T.Float32BufferAttribute(shape.flat(),3));geo.setIndex(facets);
   for(const [i,k] of ['origin','along','face','size','ink'].entries())geo.setAttribute(k,new T.InterleavedBufferAttribute(data,3,i*3));
   const count=items.length/15;tally.marks+=count;geo.instanceCount=count;
   const bounds=new T.Box3(),v=new T.Vector3();for(let i=0;i<items.length;i+=15)bounds.expandByPoint(v.fromArray(items,i));
   geo.boundingSphere=bounds.expandByScalar(1.6).getBoundingSphere(new T.Sphere());
   const part=new T.Mesh(geo,cache.get(moving)),center=new T.Vector3(),eye=new T.Vector3();
   part.onBeforeRender=(renderer,scene,camera)=>{center.copy(geo.boundingSphere.center).applyMatrix4(part.matrixWorld);eye.setFromMatrixPosition(camera.matrixWorld);
    const near=Math.max(1,eye.distanceTo(center)-geo.boundingSphere.radius*.65);
    const ratio=Math.max(.12,Math.min(1,14/(near+1))) * (shared.reflected.value?.43:1);
    geo.instanceCount=Math.max(1,Math.ceil(count*ratio));
   };group.add(part);
  }tiles.clear();return group;
 }
 return {add,mesh};
}
// Broken colour follows each piece of wood and plaster, including the moving skiff.
export function scumble(g,shared){
 const p=g.attributes.position,c=g.attributes.color,r=rng(916),marks=surfaceMarks(),a=new T.Vector3(),b=a.clone(),d=a.clone(),n=a.clone();
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);d.fromBufferAttribute(p,i+2).sub(a);
  n.crossVectors(b,d);const area=n.length()*.5;if(area<.0001)continue;n.normalize();
  const direction=(b.lengthSq()>d.lengthSq()?b:d).clone().normalize().toArray(),color=[c.getX(i),c.getY(i),c.getZ(i)];
  for(let k=0;k<Math.min(52,Math.floor(area*15+r()));k++){let u=r(),v=r();if(u+v>1){u=1-u;v=1-v;}
   const pos=a.clone().addScaledVector(b,u).addScaledVector(d,v).addScaledVector(n,.012);
   const s=Math.min(.31,Math.sqrt(area)*.45)*(.45+.6*r()),warm=(r()-.45)*.13;
   marks.add(pos.toArray(),direction,n.toArray(),s*.48,s*1.9,color.map((v,j)=>v+warm*(j===2?.60:1)),r()*7000);
  }
 }return marks.mesh(shared);
}