import {mid,span,bridgeX,bridgeZ} from './layout.js';

export const works=[
 {id:'mirror',name:'四棵树',date:'1891',museum:'纽约大都会艺术博物馆',at:[bridgeX+.4,bridgeZ-1.11],look:[.2,6.3,-31],fov:53},
 {id:'pond',name:'睡莲',date:'1919',museum:'纽约大都会艺术博物馆',at:[mid(9)-span(9)-1.12,9],look:[mid(8)-span(8)*.52,.16,8.4],fov:42},
 {id:'bridge',name:'睡莲池上的桥',date:'1899',museum:'纽约大都会艺术博物馆',at:[-5.15,18.15],look:[bridgeX,1.74,bridgeZ],fov:47},
 {id:'iris',name:'吉维尼的艺术家花园',date:'1900',museum:'巴黎奥赛博物馆',at:[27.6,16.4],look:[24.1,2.25,-4.5],fov:48},
 {id:'orchard',name:'花开的果园',date:'1879',museum:'布拉格国家美术馆',at:[-27,14],look:[-34,3.8,2.2],fov:47},
 {id:'hay',name:'麦垛（夏末）',date:'1890–1891',museum:'芝加哥艺术博物馆',at:[-55,13],look:[-47,4,-4],fov:43},
 {id:'river',name:'阿让特伊附近的塞纳河岸',date:'1874',museum:'私人收藏',at:[29,-34],look:[16.0,2.0,-48],fov:48}
];
export function hanging(visit){
 const buttons=document.createElement('nav');buttons.className='painting-pager';buttons.setAttribute('aria-label','名画观赏点');
 const control=(sign,label)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>visit((index+sign+works.length)%works.length);return b;};
 const count=document.createElement('span');count.setAttribute('aria-live','polite');buttons.append(control(-1,'‹ 上一幅'),count,control(1,'下一幅 ›'));document.body.append(buttons);
 let index=-1;
 function show(i){if(i===index)return;index=i;count.textContent=works[i].name+'　'+(i+1)+' / '+works.length;}
 return {show,get index(){return index;}};
}
