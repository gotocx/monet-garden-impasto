import * as T from 'three';
import {waterY,bank,riverEdge,mid,span,riverZ} from './layout.js';
import {rng} from './noise.js';
import {airCode} from './atmosphere.js';

// Only the visible water writes 1. The reflected camera then draws directly into the
// same window pixels. Water never sees a captured image or an offscreen framebuffer.
export function poolPass(renderer,world,shared){
 const maskScene=new T.Scene(),paintScene=new T.Scene(),points=[],index=[];
 function strip(zMin,zMax,step,sample){
  let left=-1;for(let t=zMin;t<=zMax+.00001;t+=step){
   const a=points.length/3;points.push(...sample(t));if(left>=0)index.push(left,left+1,a,a,left+1,a+1);left=a;
  }
 }
 strip(-33,25,.25,z=>[mid(z)-span(z),waterY,z,mid(z)+span(z),waterY,z]);
 strip(-95,95,.5,x=>[x,waterY,riverZ(x)-5.7,x,waterY,riverZ(x)+5.7]);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(index);
 const mask=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ReplaceStencilOp});
 maskScene.add(new T.Mesh(geo,mask));
 const opts={stencilWrite:true,stencilRef:1,stencilFunc:T.EqualStencilFunc,stencilWriteMask:0,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide};
 const waterCode=`uniform float uTime;uniform vec3 waterDark,waterLight;uniform vec4 rings[8];
 float wave(vec2 p){float s=0.;for(int i=0;i<8;i++){vec4 ring=rings[i];if(ring.z<0.)continue;float d=length(p-ring.xy)-ring.z*1.35;s+=cos(d*18.)*exp(-d*d*7.-ring.z*.37);}return s;}
 float wavelet(vec2 p){return sin(p.y*5.4+p.x*.71-uTime*.82+1.2*sin(p.x*.58+p.y*1.6))+ .62*sin(p.y*9.1-p.x*.91-uTime*.62);}
 `;
 const wash=new T.ShaderMaterial({...opts,uniforms:shared,vertexShader:'varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:waterCode+`varying vec3 P;void main(){vec3 dir=normalize(P-cameraPosition);float near=pow(abs(dir.y),.52);float w=wavelet(P.xz),ring=wave(P.xz);
 vec3 c=mix(mix(waterDark,vec3(.19,.32,.38),.59),mix(waterLight,vec3(.56,.64,.77),.5),.27+.23*w+.24*ring);
 gl_FragColor=vec4(c,.29+near*.47+.10*w+.12*ring);}`});const glaze=new T.Mesh(geo,wash);glaze.renderOrder=1;paintScene.add(glaze);
 const r=rng(331),a=[],seed=[],tri=[];for(let i=0;i<52000;i++){
  const river=i>32400,x=river?r()*154-77:mid(0)+(r()-.5)*33,z=river?riverZ(x)+(r()-.5)*11.4:-32+r()*56;if(!river&&bank(x,z)>-.06)continue;
  const k=a.length/3,len=.12+r()**2*.85,w=.012+r()*.039,s=r();
  for(const [u,v,h] of [[-.54,-.08,0],[-.13,-.42,0],[.55,.08,0],[.10,.41,0],[0,0,1]]){a.push(x+u*len,waterY+.011+.006*s+h*.015,z+v*w+.08*u*len);seed.push(s,h);}
  tri.push(k,k+1,k+4,k+1,k+2,k+4,k+2,k+3,k+4,k+3,k,k+4);
 }
 const ink=new T.BufferGeometry();ink.setAttribute('position',new T.Float32BufferAttribute(a,3));ink.setAttribute('seed',new T.Float32BufferAttribute(seed,2));ink.setIndex(tri);
 const mark=new T.Mesh(ink,new T.ShaderMaterial({...opts,uniforms:shared,
 vertexShader:waterCode+`attribute vec2 seed;varying vec4 C;void main(){vec3 p=position;float phase=uTime*.72+p.z*3.2+p.x*.8+seed.x*9.;p.x+=.045*sin(phase);
 float w=wavelet(p.xz),ring=wave(p.xz),shine=.5+.5*sin(phase+w);
 vec3 tint=mix(vec3(.24,.43,.39),vec3(.54,.56,.73),seed.x);
 if(seed.x>.73)tint=mix(vec3(.65,.72,.73),vec3(.83,.76,.65),shine);
 C=vec4(tint+seed.y*.046,clamp(.09+.17*shine+.18*ring+.23*smoothstep(.73,.93,seed.x)*shine,0.,.76));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:'varying vec4 C;void main(){gl_FragColor=C;}'}));mark.renderOrder=2;paintScene.add(mark);
 const mirror=new T.PerspectiveCamera(),reflection=new T.Matrix4().makeScale(1,-1,1);reflection.elements[13]=2*waterY;
 mirror.matrixAutoUpdate=false;mirror.matrixWorldAutoUpdate=false;
 let lastCalls=0,lastTris=0;
 const materials=new Set();function collect(){world.traverse(o=>{if(o.material)materials.add(o.material);});}
 const irisTiles=world.children.filter(mesh=>mesh.userData.irisLod),camPos=new T.Vector3();
 const gl=renderer.getContext();let pending=null,previous=null;
 function flowerDetail(cam,limit){
  camPos.setFromMatrixPosition(cam.matrixWorld);
  for(const mesh of irisTiles){const s=mesh.boundingSphere;
   mesh.geometry=mesh.userData.irisLod[+(s.center.distanceTo(camPos)-s.radius*.55>limit)];}
 }
 function sameView(a,b){return a&&a.matrixWorld.equals(b.matrixWorld)&&a.projectionMatrix.equals(b.projectionMatrix);}
 function render(cam){
  if(pending&&gl.getQueryParameter(pending.id,gl.QUERY_RESULT_AVAILABLE)){
   previous={cam:pending.cam,wet:!!gl.getQueryParameter(pending.id,gl.QUERY_RESULT)};gl.deleteQuery(pending.id);pending=null;
  }
  flowerDetail(cam,13);renderer.clear(true,true,true);renderer.render(world,cam);
  let query;
  if(!pending){query=gl.createQuery();gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE,query);}
  renderer.render(maskScene,cam);
  if(query){gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE);pending={id:query,cam:cam.clone()};}
  if(previous&&!previous.wet&&sameView(previous.cam,cam)){lastCalls=renderer.info.render.calls;lastTris=renderer.info.render.triangles;return;}
  renderer.clearDepth();flowerDetail(cam,6);
  mirror.matrixWorld.multiplyMatrices(reflection,cam.matrixWorld);mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
  mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  collect();for(const m of materials){m.stencilWrite=true;m.stencilFunc=T.EqualStencilFunc;m.stencilRef=1;m.stencilWriteMask=0;}
  shared.reflected.value=1;renderer.render(world,mirror);shared.reflected.value=0;
  for(const m of materials){m.stencilWrite=false;}
  renderer.render(paintScene,cam);lastCalls=renderer.info.render.calls;lastTris=renderer.info.render.triangles;
 }return {render,stats:()=>({calls:lastCalls,triangles:lastTris,waterMarks:seed.length/10})};
}