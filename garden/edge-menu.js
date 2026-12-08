
export function edgeMenu(nav,coarse,touchOnRelease=false){
 const dock=document.createElement('aside');dock.id='field-dock';
 const tab=document.createElement('button');tab.id='field-menu-tab';tab.type='button';
 tab.setAttribute('aria-label','场景菜单');tab.setAttribute('aria-controls',nav.id);
 tab.innerHTML='<span aria-hidden="true">‹</span>';
 dock.append(tab,nav);document.body.append(dock);
 let open=false;
 function setOpen(value){
   open=value;dock.classList.toggle('is-open',value);
   tab.setAttribute('aria-expanded',String(value));
   nav.inert=!value;
 }
 let lastTouch=-Infinity;
 if(touchOnRelease)tab.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch')return;
   lastTouch=performance.now();setOpen(!open);
 });
 tab.addEventListener('click',e=>{
   if(e.detail&&performance.now()-lastTouch<550)return;
   setOpen(coarse?!open:true);
 });
 tab.addEventListener('focus',()=>{if(!coarse)setOpen(true);});
 dock.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!coarse)setOpen(true);});
 dock.addEventListener('pointerleave',()=>{if(!coarse&&!dock.contains(document.activeElement))setOpen(false);});
 dock.addEventListener('focusout',e=>{if(!coarse&&!dock.contains(e.relatedTarget)&&!dock.matches(':hover'))setOpen(false);});
 addEventListener('pointerdown',e=>{if(open&&!dock.contains(e.target))setOpen(false);},true);
 dock.addEventListener('keydown',e=>{
   if(e.code!=='Escape'||!open)return;
   setOpen(false);e.stopPropagation();tab.blur();
 });
 setOpen(false);
 return {close(){setOpen(false);},get open(){return open;}};
}
