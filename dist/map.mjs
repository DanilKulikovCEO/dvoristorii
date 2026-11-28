import {e,icon} from './ui.mjs';
const tileSize=256;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const pixel=(lat,lng,zoom)=>{
 const size=tileSize*2**zoom;
 const angle=clamp(lat,-85,85)*Math.PI/180;
 return [(lng+180)/360*size,(1-Math.asinh(Math.tan(angle))/Math.PI)/2*size];
};
const geo=(x,y,zoom)=>{
 const size=tileSize*2**zoom;
 return [Math.atan(Math.sinh(Math.PI*(1-2*y/size)))*180/Math.PI,x/size*360-180];
};
export function mountMap(root,spaces,{view,choose,selected='',position=null,locate}) {
 root.innerHTML='<div class="map-world"></div><div class="map-pins"></div><div class="map-controls"><button data-map="plus" aria-label="Приблизить">'+icon('plus')+'</button><button data-map="minus" aria-label="Отдалить">'+icon('minus')+'</button>'+(locate?'<button data-map="locate" aria-label="Найти ближайшее">'+icon('locate')+'</button>':'')+'</div><div class="map-notice" hidden>Подложка недоступна · маркеры остаются на карте</div><a class="attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
 const world=root.querySelector('.map-world');
 const pins=root.querySelector('.map-pins');
 const notice=root.querySelector('.map-notice');
 const tiles=new Map();
 let drag=null, moved=false;
 function draw() {
   const {width,height}=root.getBoundingClientRect();
   const [cx,cy]=pixel(view.lat,view.lng,view.zoom), left=cx-width/2, top=cy-height/2;
   const visible=new Set(), count=2**view.zoom;
   for(let x=Math.floor(left/tileSize);x<Math.ceil((left+width)/tileSize);x++){
     for(let y=Math.floor(top/tileSize);y<Math.ceil((top+height)/tileSize);y++){
       if(y<0||y>=count) continue;
       const key=[view.zoom,x,y].join('/');
       visible.add(key);
       if(!tiles.has(key)){
         const img=new Image();
         img.alt='';
         img.draggable=false;
         img.decoding='async';
         img.onerror=()=>{notice.hidden=false;};
         img.onload=()=>{notice.hidden=!Array.from(tiles.values()).some(t=>t.complete&&!t.naturalWidth);};
         img.src='https://tile.openstreetmap.org/'+view.zoom+'/'+((x+count)%count)+'/'+y+'.png';
         tiles.set(key,img);
         world.append(img);
       }
       tiles.get(key).style.transform='translate('+Math.round(x*tileSize-left)+'px,'+Math.round(y*tileSize-top)+'px)';
     }
   }
   for(const [key,img] of tiles) if(!visible.has(key)){img.remove();tiles.delete(key);}
   pins.innerHTML=spaces.map((s,i)=>{
     const [x,y]=pixel(s.lat,s.lng,view.zoom);
     return '<button class="map-pin '+(selected===s.id?'selected':'')+'" data-space="'+e(s.id)+'" style="left:'+(x-left)+'px;top:'+(y-top)+'px" aria-label="'+e(s.name)+'" aria-pressed="'+(selected===s.id)+'">'+icon(['gallery','sparkle','gallery','museum','compass'][i%5],18)+'</button>';
   }).join('');
   if(position){
     const [x,y]=pixel(position[0],position[1],view.zoom);
     pins.insertAdjacentHTML('beforeend','<span class="position" style="left:'+(x-left)+'px;top:'+(y-top)+'px" title="Вы здесь"></span>');
   }
 }
 function pan(dx,dy){
   const [cx,cy]=pixel(view.lat,view.lng,view.zoom);
   const [lat,lng]=geo(cx-dx,cy-dy,view.zoom);
   Object.assign(view,{lat:clamp(lat,59.4,60.5),lng:clamp(lng,29.5,31)});
 }
 function zoom(delta){view.zoom=clamp(view.zoom+delta,9,17);draw();}
 root.addEventListener('click',event=>{
   if(moved)return;
   const mark=event.target.closest('[data-space]');
   if(mark)choose(mark.dataset.space);
   const control=event.target.closest('[data-map]')?.dataset.map;
   if(control==='plus')zoom(1);
   if(control==='minus')zoom(-1);
   if(control==='locate')locate?.();
 });
 root.addEventListener('pointerdown',event=>{
   moved=false;
   if(event.target.closest('button,a')) return;
   drag=[event.clientX,event.clientY];
   root.setPointerCapture(event.pointerId);
 });
 root.addEventListener('pointermove',event=>{
   if(!drag)return;
   const dx=event.clientX-drag[0],dy=event.clientY-drag[1];
   if(!moved&&Math.hypot(dx,dy)<4)return;
   moved=true;drag=[event.clientX,event.clientY];pan(dx,dy);draw();
 });
 for(const name of ['pointerup','pointercancel']) root.addEventListener(name,()=>{drag=null;});
 root.addEventListener('dblclick',event=>{if(!event.target.closest('button,a'))zoom(1);});
 root.addEventListener('keydown',event=>{
   if(event.target!==root)return;
   const dirs={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]};
   if(dirs[event.key]){event.preventDefault();pan(...dirs[event.key]);draw();}
   if(['+','-'].includes(event.key)){event.preventDefault();zoom(event.key==='+'?1:-1);}
 });
 const resize=new ResizeObserver(draw);
 resize.observe(root);
 return ()=>resize.disconnect();
}
