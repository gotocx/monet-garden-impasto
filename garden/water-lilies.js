import * as THREE from 'three';
const raw=c=>new THREE.Color().setRGB((c>>16&255)/255,(c>>8&255)/255,(c&255)/255);

export function lilyMeshData(){
  const pos=[],colors=[],indices=[];
  function vertex(x,y,z,tint){colors.push(tint.r,tint.g,tint.b);pos.push(x,y,z);return pos.length/3-1;}
  function geometry(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(indices);return g;
  }
  return {pos,indices,vertex,geometry};
}

const cream=[0xbba5a6,0xe8ddc4,0xf8eac9],pink=[0xab6984,0xe9a6af,0xf9d3cf];
export function bloom(data,rand,x,y,z,r,kind){
  const {pos,indices,vertex}=data,phase=rand()*Math.PI*2,lean=(rand()-.5)*.12;
  const [dark,rose,tip]=kind==='cream'?cream:pink;
  for(let row=0;row<3;row++){
    const n=16-row*4;
    for(let j=0;j<n;j++){
      const a=phase+(j+.35*row+.19*rand())/n*6.283,dx=Math.cos(a),dz=Math.sin(a);
      const len=r*(.94-row*.24)*(.81+.28*rand()),w=r*(.23-row*.035),h=r*(.22+.22*row+.13*rand());
      const start=pos.length/3;
      for(let k=0;k<8;k++){const t=k/7,span=w*Math.sin(Math.PI*t)**.70;
        const c=raw(rose).multiplyScalar(.9+.10*rand()).lerp(raw(tip),t*.92).lerp(raw(dark),(1-t)**2*.82);
        for(const side of [-1,0,1]){
          vertex(x+dx*len*t+dz*side*span+lean*t*r,y+h*t+.07*r*Math.sin(t*3.14)-.08*r*Math.abs(side)*Math.sin(t*3.14),
            z+dz*len*t-dx*side*span,c.clone().multiplyScalar(side===0?1.04:.94));
        }
        if(k){for(let s=0;s<2;s++){const i=start+k*3+s;indices.push(i-3,i,i+1,i-3,i+1,i-2);}}
      }
    }
  }
  for(let j=0;j<24;j++){
    const a=j*2.4,rr=Math.sqrt(j/24)*r*.23,px=x+rr*Math.cos(a),pz=z+rr*Math.sin(a),iy=y+r*(.19+.1*rand());
    const k=vertex(px-r*.021,iy-.03,pz,raw(0xba822d));vertex(px+r*.021,iy-.025,pz,raw(0xe6ac46));vertex(px+.01,iy+.045,pz+.01,raw(0xf4ce67));indices.push(k,k+1,k+2);
  }
}

export function foldedBud(data,rand,r,kind){
  const {indices,vertex}=data,[shadow,mid,light]=kind==='cream'?cream:pink;
  const angle=rand()*Math.PI,tilt=(rand()-.5)*.18;
  for(let coat=0;coat<3;coat++){
    const outer=coat===2,n=outer?4:6;
    const base=raw(outer?0x738570:shadow),body=raw(outer?0x9aa38a:mid),tip=raw(outer?0xadb098:light);
    for(let petal=0;petal<n;petal++){
      const a=angle+petal*2*Math.PI/n+coat*.63,height=r*(outer?.62:1.08-coat*.06)*(.93+rand()*.10);
      const index=data.pos.length/3;
      for(let row=0;row<=8;row++){
        const t=row/8;
        const reach=Math.sin(Math.PI*Math.pow(t,.88))**.72*r*(.33+.061*coat)+r*(.055+(outer?.19:.075)*t);
        const width=r*(outer?.29:.27)*Math.sin(Math.PI*t)**.83,shade=base.clone().lerp(body,Math.min(1,t*2)).lerp(tip,t*.78);
        for(const flank of [-1,0,1]){
          const rib=reach*(flank===0?1.07:.94),dx=rib*Math.cos(a)-width*flank*Math.sin(a),dz=rib*Math.sin(a)+width*flank*Math.cos(a);
          vertex(dx+tilt*height*t,.013+t*height,dz,shade.clone().multiplyScalar(.89+.14*Math.cos(a-.7)+(flank===0?.10:0)));
        }
        if(row)for(let side=0;side<2;side++){const i=index+row*3+side;indices.push(i-3,i,i+1,i-3,i+1,i-2);}
      }
    }
  }
}

const padColors=[0x627f70,0x78977e,0x527567,0x9ca27e,0x738b81,0x9f9b8c,0x5b7a71,0x788696,0x8f968f];
export function leaf(data,rand,x,z,y,r,axis,age,pigment){
  const {pos:parts,indices,vertex}=data;
  const n=33,start=parts.length/3,base=raw(pigment??padColors[Math.floor(rand()*padColors.length)]),w=.64+.32*rand(),gap=.15+.46*rand(),phase=rand()*6.28;
  const cx=Math.cos(axis),sz=Math.sin(axis),curl=.009+r*.10*rand();
  for(let row=0;row<5;row++)for(let j=0;j<=n;j++){
    const t=j/n,theta=gap/2+t*(6.283-gap),frac=[.025,.31,.72,.96,1][row];
    const rib=.5+.5*Math.cos(theta*12+phase),irregular=1+.039*Math.sin(theta*4+phase)+.023*Math.cos(theta*9+phase);
    const a=(Math.cos(theta)-.13)*r*w*frac*irregular,b=Math.sin(theta)*r*frac*irregular;
    const c=base.clone().multiplyScalar(.81+frac*.15+.10*rib+.093*Math.cos(theta-.85));
    if(row===4)c.lerp(age>.68?raw(0xb09b84):raw(0xb6b6a0),.49);
    const h=y+curl*frac*frac*(.25+Math.sin(theta*3+phase)*.54)+.008*rib;
    vertex(x+a*cx-b*sz,h,z+a*sz+b*cx,c);
    if(row&&j){const ix=start+row*(n+1)+j;indices.push(ix,ix-1,ix-n-2,ix,ix-n-2,ix-n-1);}
  }
}
