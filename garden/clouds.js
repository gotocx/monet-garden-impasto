import * as T from 'three';
import {rng} from './noise.js';

// Small banks of paint pile up into a cloud. Each lobe has a flatter, cooler
// underside and broken semicircular strokes along its sunward upper contour.
export function cloudBanks(shared){
 const r=rng(3491),pos=[],ink=[],idx=[];
 const banks=[[-1.94,.20,.21,.047],[-1.17,.14,.18,.040],[-1.54,.46,.22,.064],[-.48,.29,.29,.052],[.30,.17,.18,.037],[1.08,.39,.26,.067],[1.72,.13,.22,.043],[2.5,.34,.23,.064],[-2.85,.16,.19,.046]];
 for(const [az,e,span,h] of banks){
  const n=new T.Vector3(Math.cos(az)*Math.cos(e),Math.sin(e),Math.sin(az)*Math.cos(e));
  const side=new T.Vector3(-Math.sin(az),0,Math.cos(az)),up=new T.Vector3().crossVectors(side,n).normalize();
  for(let l=0;l<9;l++){
   const x=(l/8-.5)*span*2,tip=Math.sin((l+.5)/9*Math.PI),radius=.025+span*.29*tip*(.66+.56*r()),height=h*(.43+.96*tip)*(.69+.43*r()),baseline=.009*Math.sin(l*.8);
   for(let k=0;k<300;k++){
    const phi=r()*6.283,rr=Math.sqrt(r()),u=Math.cos(phi)*rr,v=Math.sin(phi)*rr;
    const depth=169+1.3*l/9+1.9*v-2.4*Math.sqrt(1-rr*rr);
    const c=n.clone().multiplyScalar(depth).addScaledVector(side,(x+radius*u)*168).addScaledVector(up,(baseline+height*(v<0?v*.39:v))*168);
    const axis=side.clone().addScaledVector(up,(.075-.24*u)*tip).normalize();
    const len=(1.05+2.9*r())*(.72+.65*(1-rr)),w=.42+1.03*r(),id=pos.length/3;
    const pigment=.39+.38*v-.12*u+.14*(r()-.5)+.08*tip;
    for(const [dx,dy,d] of [[-.50,0,0],[-.27,-.43,0],[.25,-.39,0],[.51,.08,0],[.14,.43,0],[-.31,.37,0],[0,0,-.32]]){
     const p=c.clone().addScaledVector(axis,dx*len).addScaledVector(up,dy*w).addScaledVector(n,d*w);
     pos.push(...p.toArray());ink.push(pigment+.068*dy-.055*d);}
    for(let j=0;j<6;j++)idx.push(id+j,id+6,id+(j+1)%6);
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('pigment',new T.Float32BufferAttribute(ink,1));g.setIndex(idx);
 const mat=new T.ShaderMaterial({uniforms:shared,side:T.DoubleSide,depthWrite:false,
 vertexShader:`attribute float pigment;uniform vec3 cloudDark,cloudLight;uniform float uTime;varying vec3 C;void main(){float a=uTime*.00074;
 vec3 p=position;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
 C=mix(mix(cloudDark,vec3(.63,.69,.77),.32),mix(cloudLight,vec3(.97,.94,.83),.54),smoothstep(-.19,.77,pigment));
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);}`,fragmentShader:'varying vec3 C;void main(){gl_FragColor=vec4(C,1.);}'});const mesh=new T.Mesh(g,mat);mesh.renderOrder=-18;mesh.frustumCulled=false;return mesh;
}