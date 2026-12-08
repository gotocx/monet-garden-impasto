import * as THREE from 'three';
import {rng} from './noise.js';
import {bloom,foldedBud,leaf,lilyMeshData} from './water-lilies.js';
import {plantedMesh} from './planted-mesh.js';

export const waveSpeed=1.35;
function waterPlant(key){
  const mature=key>=3,variant=key%3,rand=rng(893+key*125),data=lilyMeshData();
  // The leaves spread across the surface; the folded flower has its own upright stem.
  leaf(data,rand,-.14,-.01,.022,mature?.34:.26,-.42+variant*.52,.4,[0x748879,0x718c78,0x7d9381][variant]);
  if(mature)leaf(data,rand,.22,.11,.024,.22,1.52+variant*.32,.71);
  const leaves=data.pos.length/3;
  const pigment=variant===1?'cream':'pink';
  if(mature)bloom(data,rand,0,.049,0,.31,pigment);
  else foldedBud(data,rand,.235,pigment);
  const geo=data.geometry(),part=new Float32Array(data.pos.length/3);
  part.fill(mature?2:1,leaves);geo.setAttribute('part',new THREE.BufferAttribute(part,1));return geo;
}
export function pondGarden(shared,parent){
  const paint=new THREE.ShaderMaterial({uniforms:shared,side:THREE.DoubleSide,
    vertexShader:`attribute vec3 color;attribute float born,part;uniform float uTime;varying vec3 C,P;
    void main(){float age=uTime-born;float leafOpen=smoothstep(0.,.84,age);
      vec3 p=position;C=color;
      if(part<.5){
        p.xz*=leafOpen;p.y=p.y*leafOpen+.17*length(position.xz)*sin(leafOpen*3.14159);
      }else{
        float rise=smoothstep(.05,.67,age),unfold=smoothstep(.28,1.74,age);
        float spread=part>1.5?mix(.12,1.,unfold):mix(.53,1.,unfold);
        float wave=sin(uTime*.68+instanceMatrix[3].z);
        p.xz*=spread*rise;
        p.y=rise*(position.y+(part>1.5?(1.-spread)*length(position.xz)*.91:0.))+.006*wave*rise;
        p.x+=.012*wave*p.y;C*=.83+.17*spread;
      }
      vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);
      world.y+=.006*sin(world.x*.9+world.z*2.4+uTime*.69)*leafOpen;P=world.xyz;
      gl_Position=projectionMatrix*viewMatrix*world;}`,
    fragmentShader:`varying vec3 C,P;void main(){float q=(.5+.5*sin(P.x*152.+sin(P.z*91.)+P.z*36.));
      gl_FragColor=vec4(C*(.89+.21*q),1.);}`});
  const plant=plantedMesh(parent,key=>[[waterPlant(key),paint]]),meetings=[];
  function add(p,size,turn,variant,born,kind){plant(variant+(kind===2?3:0),p,size,turn,born);}
  function meet(drop,previous,allowed){
    const second=drop.birth+drop.duration;
    for(let i=previous.length-1;i>=0;i--){
      const other=previous[i];if(!other.onWater)continue;
      const first=other.birth+other.duration,elapsed=second-first;
      const distance=other.end.distanceTo(drop.end);
      // At first contact the two radii add up to the separation of the drops.
      const wait=(distance/waveSpeed-elapsed)*.5;
      if(distance<.46||wait<.065||elapsed+wait>2.9)continue;
      const point=drop.end.clone().lerp(other.end,wait*waveSpeed/distance);
      if(!allowed(point,true)||meetings.some(m=>m.point.distanceToSquared(point)<.05))continue;
      meetings.push({point,size:(drop.size+other.size)*.5,turn:(drop.turn+other.turn)*.5,variant:drop.variant,at:second+wait});
      break;
    }
  }
  function advance(now,open){
    for(let i=meetings.length-1;i>=0;i--)if(now>=meetings[i].at){
      open(meetings[i]);meetings.splice(i,1);
    }
  }
  function summary(buds,flowers,trees){
    return [buds&&('花苞 '+buds+' 枚'),flowers&&('合开的睡莲 '+flowers+' 朵'),trees&&('岸树 '+trees+' 棵')].filter(Boolean).join(' · ');
  }
  return {add,meet,advance,summary,firstTouch:'趁水纹还在，再点旁边的水面',contact:'两圈水纹相遇，开了一朵睡莲'};
}
