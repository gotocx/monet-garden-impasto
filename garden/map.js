import {mid,span,riverZ,westLoop,eastLoop,stops} from './layout.js';
export function gardenMap(parent,go){
 const map=document.createElement('canvas');map.width=440;map.height=280;map.className='garden-plan';map.setAttribute('role','img');map.setAttribute('aria-label','园径图。金色箭头标出当前位置与朝向。');map.title='点击地点圆点前往';parent.prepend(map);
 const c=map.getContext('2d'),base=document.createElement('canvas');base.width=440;base.height=280;const g=base.getContext('2d');
 const pixel=([x,z])=>[(x+72)*3.23,(z+53)*3.02];
 function line(ctx,pts,color,width,fill=false){ctx.beginPath();pts.forEach((p,i)=>{const q=pixel(p);if(i)ctx.lineTo(...q);else ctx.moveTo(...q);});if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill();}else{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}}
 g.fillStyle='#536950';g.fillRect(0,0,440,280);
 const bank=[],other=[],river=[];for(let z=-33;z<=25;z+=.5){bank.push([mid(z)-span(z),z]);other.push([mid(z)+span(z),z]);}
 line(g,bank.concat(other.reverse()),'#344f55',1,true);for(let x=-76;x<68;x+=1.5)river.push([x,riverZ(x)]);line(g,river,'#344f55',24);
 for(const route of [westLoop,eastLoop,[[-13,-6.5],[13,-6.5]],[[-7,23],[2,29],[20,21]],[[-13,-6.5],[-17,5],[-18.1,16.8],[-7,23]],[[18,-30],[29,-35],[41,-37]]])line(g,route,'#a5a682',2.4);
 for(const s of stops){const [x,y]=pixel(s.at);g.beginPath();g.arc(x,y,4.3,0,Math.PI*2);g.fillStyle='#dfd7b8';g.fill();}
 map.onclick=e=>{const rect=map.getBoundingClientRect(),x=(e.clientX-rect.left)*440/rect.width,y=(e.clientY-rect.top)*280/rect.height;const spot=stops.map(s=>{const [a,b]=pixel(s.at);return [Math.hypot(a-x,b-y),s];}).sort((a,b)=>a[0]-b[0])[0];if(spot[0]<24)go(spot[1]);};
 return (eye,yaw)=>{c.drawImage(base,0,0);const [x,y]=pixel([eye.x,eye.z]);c.save();c.translate(x,y);c.rotate(-yaw);c.beginPath();c.moveTo(0,-11);c.lineTo(7,7);c.lineTo(0,4);c.lineTo(-7,7);c.closePath();c.fillStyle='#ffe9a1';c.fill();c.lineWidth=1.7;c.strokeStyle='#514a38';c.stroke();c.restore();};
}
