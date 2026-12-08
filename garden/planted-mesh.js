import * as THREE from 'three';

// All marks for a planting share one transform and growth clock, including its
// petals or its contact shadow. Fill another batch when the current one is full.
export function plantedMesh(parent,makeTemplate){
  const templates=new Map(),pages=new Map(),capacity=64,transform=new THREE.Object3D();
  return function plant(key,point,size,angle,birth){
    let page=pages.get(key);
    if(!page||page.count===capacity){
      if(!templates.has(key))templates.set(key,makeTemplate(key));
      const born=new THREE.InstancedBufferAttribute(new Float32Array(capacity),1);
      const meshes=templates.get(key).map(([shape,material])=>{
        // The static vertex buffers can be shared across batches. Only born is per batch.
        const g=new THREE.BufferGeometry();g.setIndex(shape.index);
        for(const [name,attribute] of Object.entries(shape.attributes))g.setAttribute(name,attribute);
        g.setAttribute('born',born);const mesh=new THREE.InstancedMesh(g,material,capacity);
        mesh.count=0;mesh.frustumCulled=false;parent.add(mesh);return mesh;
      });
      page={meshes,born,count:0};pages.set(key,page);
    }
    transform.position.copy(point);transform.rotation.y=angle;transform.scale.setScalar(size);transform.updateMatrix();
    const i=page.count++;
    for(const mesh of page.meshes){mesh.setMatrixAt(i,transform.matrix);mesh.instanceMatrix.needsUpdate=true;mesh.count=page.count;}
    page.born.setX(i,birth);page.born.needsUpdate=true;
  };
}
