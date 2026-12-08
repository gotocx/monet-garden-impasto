import {cloudBanks} from './clouds.js';
import * as T from 'three';
import {rng} from './noise.js';
import {skies} from './sky.js';
import {rgb} from './impasto.js';
export const airCode=`uniform vec3 highSky,lowSky,cloudDark,cloudLight;
float swells(vec3 p){return .50*sin(p.x+sin(p.z*.86))+.26*cos(p.z*1.78+p.y)+.15*sin(p.x*3.4-p.z*2.8)+.09*sin(p.z*5.7+p.x*.8);}
vec3 air(vec3 ray,float time){vec3 q=ray*vec3(6.,12.,8.);q.x+=time*.024;
 float masses=swells(q)+.28*sin(q.x*.48-q.z*.83+q.y);
 vec3 blue=mix(lowSky,highSky,smoothstep(-.13,.48,ray.y));
 vec3 lilac=mix(cloudDark,cloudLight,smoothstep(-.30,.72,masses+.16*ray.y));
 return mix(blue,lilac,smoothstep(-.19,.39,masses)*(.36+.57*smoothstep(-.07,.28,ray.y)));}`;
export function gardenSky(world,shared){
 const uniforms=shared;
 for(const k of ['highSky','lowSky','cloudDark','cloudLight','waterDark','waterLight'])uniforms[k]={value:new T.Vector3()};
 const r=rng(756);const group=new T.Group();
 const base=new T.SphereGeometry(195,60,32);const dome=new T.Mesh(base,new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 R;void main(){R=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}',
 fragmentShader:airCode+'varying vec3 R;uniform float uTime;void main(){gl_FragColor=vec4(air(normalize(R),uTime),1.);}'}));
 dome.frustumCulled=false;dome.renderOrder=-20;group.add(dome);
 const pos=[],dims=[],uv=[],idx=[];const widths=[[-.50,-.06],[-.26,-.45],[.26,-.40],[.51,.06],[.20,.40],[-.28,.32],[0,.04]];
 for(let i=0;i<23500;i++){
  const y=-.05+1.05*r(),a=r()*Math.PI*2,h=Math.sqrt(1-y*y),n=new T.Vector3(h*Math.cos(a),y,h*Math.sin(a)),
  axis=new T.Vector3(-Math.sin(a),0,Math.cos(a)),across=new T.Vector3().crossVectors(n,axis).normalize();
  const slope=.20*Math.sin(3*a+y*8)+.14*Math.sin(12*a-y*7)+.14*(r()-.5),len=2.9+5.2*r(),w=.76+1.1*r(),id=pos.length/3,seed=r();
  for(let j=0;j<widths.length;j++){const [u,v]=widths[j];const p=n.clone().multiplyScalar(186+2*seed-(j===6?.26:0)).addScaledVector(axis,u*len).addScaledVector(across,v*w+u*slope*len);
   pos.push(...p.toArray());dims.push(seed);uv.push(u,v);}
  for(let j=0;j<6;j++)idx.push(id+j,id+6,id+(j+1)%6);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('seed',new T.Float32BufferAttribute(dims,1));g.setAttribute('local',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const veil=new T.Mesh(g,new T.ShaderMaterial({uniforms,side:T.DoubleSide,depthWrite:false,vertexShader:airCode+`
 attribute vec2 local;attribute float seed;uniform float uTime;varying vec3 C;varying vec2 V;
 void main(){vec3 p=position;float a=uTime*.00043; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;vec3 n=normalize(p);
 float relief=(seed-.44)*.36+.06*(1.-length(local))+local.y*.08;
 C=air(n+.016*vec3(cos(seed*29.),sin(seed*83.),0.),uTime)+relief*vec3(.21,.22,.235);V=local;
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);}`,
 fragmentShader:'varying vec3 C;varying vec2 V;void main(){gl_FragColor=vec4(C+.007*sin(V.y*25.+V.x*3.),1.);}'}));veil.frustumCulled=false;veil.renderOrder=-19;group.add(veil,cloudBanks(shared));world.add(group);
 return index=>{const row=skies[index];const hues=[['879fd1','e2d6dc'],['88afc4','dfd4c1'],['6d9fbe','c4d2d1'],['96acbf','dfd0c4'],['82accb','e9dcbd'],['92b2c5','f0d9b0'],['84afc7','e1d4b5']][index];
 ['highSky','lowSky','cloudDark','cloudLight','waterDark','waterLight'].forEach((k,i)=>uniforms[k].value.fromArray(rgb(parseInt(i<2?hues[i]:row[i],16))));};
}