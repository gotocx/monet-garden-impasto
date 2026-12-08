import * as THREE from 'three';
import {mergeGeometries} from '../vendor/engine.js';
import {scumble} from './impasto.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const unit=V(1,1,1),up=V(0,1,0),base=V(0,0,0);
export function paintedShapes(shared,material){
 const parts=[];
 function add(geometry,at,scale,color,rotation){
  geometry.applyMatrix4(new THREE.Matrix4().compose(at,rotation??new THREE.Quaternion(),scale));
  const g=geometry.index?geometry.toNonIndexed():geometry;if(g!==geometry)geometry.dispose();
  g.deleteAttribute('uv');if(!g.attributes.normal)g.computeVertexNormals();
  const colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)colors.set(color,i);
  g.setAttribute('color',new THREE.BufferAttribute(colors,3));parts.push(g);
 }
 const box=(p,s,c,yaw=0)=>add(new THREE.BoxGeometry(1,1,1),p,s,c,new THREE.Quaternion().setFromAxisAngle(up,yaw));
 const ball=(p,s,c,detail=1)=>add(new THREE.IcosahedronGeometry(1,detail),p,s,c);
 function beam(a,b,r,c,top=.82,sides=7){
   const dir=b.clone().sub(a);
   add(new THREE.CylinderGeometry(r*top,r,dir.length(),sides),a.clone().lerp(b,.5),unit,c,
    new THREE.Quaternion().setFromUnitVectors(up,dir.normalize()));
 }
 function polygon(pts,tone){
   const g=new THREE.BufferGeometry(),p=[];
   for(let k=1;k<pts.length-1;k++)p.push(...pts[0],...pts[k],...pts[k+1]);
   g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();add(g,base,unit,tone);
 }
 function finish(recipe){const g=mergeGeometries(parts);parts.forEach(g=>g.dispose());const mesh=new THREE.Mesh(g,material);
   mesh.add(scumble(g,shared));return mesh;
 }
 return {add,box,ball,beam,polygon,finish};
}
