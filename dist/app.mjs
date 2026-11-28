import {accept,amenities,available,cancel,createAccount,createState,getEvent,getSpace,openVisit,packageProduct,people,reserve,send,user} from './model.mjs';
import {action,ageLabel,cash,e,icon,image,link,opts,tag} from './ui.mjs';
import {allDistricts,cafe,distance,empty,eventPage,eventsPage,friendsPage,home,mapFilterForm,mapPage,partnerPage,partnersPage,passport,spacePage} from './views.mjs';
import {adminForm,adminPage,authForm,digest,editProfile,profilePage,saveAdmin} from './account.mjs';
import {mountMap} from './map.mjs';

const storageKey='dvoristorii-v1';
let storageAvailable=true;
function load(){
 try{
   const raw=localStorage.getItem(storageKey);
   return raw?JSON.parse(raw):createState();
 }catch{storageAvailable=false;return createState();}
}
let state=load();
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(state));}
 catch{storageAvailable=false;}
}
const mapDefaults=()=>({district:'',age:'',amenities:[],today:false,workshop:false,exhibition:false});
const eventDefaults=()=>({age:'',district:'',category:'',date:'',price:''});
const ui={mapMode:'map',mapFilter:mapDefaults(),mapView:{lat:59.954,lng:30.290,zoom:11},marker:'sea',position:null,eventFilter:eventDefaults(),eventTab:'all',passportMode:'all',collection:'',newVisit:'',companyEvent:'e0'};
const nav=[['home','Главная','home'],['map','Карта','map'],['events','События','calendar'],['friends','Друзья','friends'],['passport','Паспорт','passport'],['profile','Профиль','user']];
const shell=document.querySelector('#shell');
const dialog=document.querySelector('#dialog');
const toast=document.querySelector('#toast');
let unmountMap,toastTimer,previousRoute,modalFocus;
const route=()=>location.hash.slice(1).split('/').filter(Boolean);
const navigate=path=>{if(location.hash==='#'+path)render();else location.hash=path;};
const activeNav=page=>({space:'map',event:'events'})[page]||page;
const navLink=([key,label,glyph],current)=>'<a href="#'+key+'" class="nav-link '+(key===current?'active':'')+'" '+(key===current?'aria-current="page"':'')+'>'+icon(glyph,21)+'<span>'+label+'</span></a>';
function layout(page,content){
 const current=activeNav(page);
 const p=user(state)?.profile;
 const title=nav.find(n=>n[0]===current)?.[1]||({admin:'Администрирование',partners:'Партнёры',partner:'Партнёры'})[page]||'Главная';
 const brand='<a class="brand" href="#home" aria-label="ДворИстории, главная"><span class="brand-icon">'+icon('logo',24)+'</span><span><strong>ДворИстории</strong><small>ДВОРЫ ПЕТЕРБУРГА</small></span></a>';
 return '<aside class="sidebar">'+brand+'<nav class="desktop-nav" aria-label="Основное меню">'+nav.map(n=>navLink(n,current)).join('')+'</nav><div class="sidebar-footer">'+navLink(['partners','Партнёры','museum'],page)+navLink(['admin','Демо-админка','admin'],page)+'<div class="sidebar-note">'+icon('sparkle',16)+'<span>Демонстрационная версия</span></div></div></aside>'+
 '<div class="workspace"><header class="topbar"><span class="breadcrumb">'+icon('pin',16)+' Санкт-Петербург <span>/</span> <b>'+e(title)+'</b></span><div class="mobile-brand">'+brand+'</div><div class="header-actions"><span class="demo-label"><i></i> Демо-режим</span><button class="icon-button notifications" data-action="notifications" aria-label="Уведомления">'+icon('bell',19)+'</button><a class="user-chip" href="#profile" aria-label="Открыть профиль"><span class="avatar small">'+e(p?p.name.slice(0,1).toUpperCase():'Г')+'</span><span>'+e(p?.name||'Гость')+'</span>'+icon('down',14)+'</a><button class="icon-button mobile-menu" data-action="more" aria-label="Дополнительное меню">'+icon('menu',21)+'</button></div></header>'+
 '<main id="main" class="content">'+(storageAvailable?'':'<div class="warning">Хранилище браузера недоступно. Изменения сохраняются до закрытия страницы.</div>')+content+'</main><footer class="main-footer">© ДворИстории · Иллюстрации и пространства созданы для демонстрации.</footer></div>'+
 '<nav class="mobile-nav" aria-label="Основное меню">'+nav.filter(n=>n[0]!=='home').map(n=>navLink(n,current)).join('')+'</nav>';
}
function render(){
 unmountMap?.();unmountMap=null;
 const [page='home',id='']=route();
 const currentRoute=page+'/'+id;
 const changed=previousRoute!==currentRoute;
 const space=getSpace(state,id),ev=getEvent(state,id),partner=state.partners.find(p=>p.id===id);
 if(changed&&(page==='space'&&space||page==='event'&&ev)){
   const key=page==='space'?'views':'interest';
   state[key][id]=(state[key][id]||0)+1;save();
 }
 previousRoute=currentRoute;
 let content,mapData,passportData;
 switch(page){
   case 'home': content=home(state);break;
   case 'map': mapData=mapPage(state,ui);content=mapData.html;break;
   case 'space': content=space?spacePage(state,space):empty('Пространство не найдено','',link('На карту','#map','primary'));break;
   case 'events':
     ui.eventTab=['recommended','exhibitions','packs'].includes(id)?id:'all';
     content=eventsPage(state,ui);break;
   case 'event': content=ev?eventPage(state,ev):empty('Событие не найдено','',link('В афишу','#events','primary'));break;
   case 'friends': content=friendsPage(state,ui);break;
   case 'passport': passportData=passport(state,ui);content=passportData.html;break;
   case 'profile': content=profilePage(state);break;
   case 'partners': content=partnersPage(state);break;
   case 'partner': content=partner?partnerPage(state,partner):empty('Предложение не найдено');break;
   case 'admin': content=adminPage(state,['analytics','events','spaces','exhibitions','partners','bookings','reports'].includes(id)?id:'analytics');break;
   default: content=empty('Страница не найдена','',link('На главную','#home','primary'));
 }
 shell.innerHTML=layout(page,content);
 if(changed)window.scrollTo(0,0);
 const mapRoot=document.querySelector('#city-map');
 if(mapRoot) unmountMap=mountMap(mapRoot,mapData.found,{view:ui.mapView,selected:mapData.selected?.id,position:ui.position,locate:locate,choose:key=>{ui.marker=key;render();}});
 const openMap=document.querySelector('#open-map');
 if(openMap)unmountMap=mountMap(openMap,passportData.visited,{view:{lat:59.955,lng:30.286,zoom:10},choose:key=>showPostcard(key)});
 document.title=(shell.querySelector('h1')?.textContent||'Творческие дворы')+' · ДворИстории';
}
function flash(message){
 clearTimeout(toastTimer);
 toast.innerHTML=icon('check',18)+'<span>'+e(message)+'</span>';
 toast.classList.add('visible');
 toastTimer=setTimeout(()=>toast.classList.remove('visible'),3600);
}
function modal(title,html){
 const wasOpen=dialog.open;
 if(!wasOpen)modalFocus=document.activeElement;
 dialog.innerHTML='<div class="dialog-heading"><h2 id="dialog-title">'+e(title)+'</h2><button class="icon-button" data-action="close" aria-label="Закрыть">'+icon('close',20)+'</button></div><div class="dialog-body">'+html+'</div>';
 if(!wasOpen)dialog.showModal();
 dialog.scrollTop=0;
}
function close(){if(dialog.open)dialog.close();}
dialog.addEventListener('close',()=>modalFocus?.isConnected&&modalFocus.focus());
dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
function commit(message){
 save();render();if(message)flash(message);
}
function needsProfile(){
 if(user(state))return false;
 modal('Нужен профиль','<p>Откройте демопрофиль или войдите в локальный аккаунт.</p>'+link('В профиль','#profile','primary'));
 return true;
}
function confirmation(title,message,verb,operation,id){
 modal(title,'<p>'+e(message)+'</p><div class="actions">'+action(verb,operation,{style:'primary',value:id})+action('Назад','close')+'</div>');
}
function locate(){
 if(!navigator.geolocation){flash('Геолокация недоступна.');return;}
 flash('Запрашиваем разрешение на геолокацию…');
 navigator.geolocation.getCurrentPosition(result=>{
   const {latitude,longitude}=result.coords;
   ui.position=[latitude,longitude];
   const nearest=[...state.spaces].sort((a,b)=>distance(ui.position,a)-distance(ui.position,b))[0];
   ui.marker=nearest?.id||'';
   if(nearest)Object.assign(ui.mapView,{lat:nearest.lat,lng:nearest.lng,zoom:12});
   if(route()[0]!=='map')navigate('map');else render();
   flash('Пространства отсортированы по расстоянию.');
 },()=>flash('Местоположение недоступно. Можно выбрать район вручную.'),{enableHighAccuracy:false,timeout:10000,maximumAge:60000});
}
function showPostcard(id){
 const s=getSpace(state,id);if(!s)return;
 const marked=user(state)?.visits[id];
 modal(s.name,image(s.art,s.theme,'dialog-image postcard-full')+'<div class="chips">'+tag(s.district)+tag(s.collection)+'</div><p>'+e(s.description)+'</p><div class="actions">'+(marked?tag(marked.method==='manual'?'Штамп · отмечено вручную':'Штамп · подтверждено QR','mint-tag'):action('Отметить посещение','visit',{value:id,style:'primary',glyph:'passport'}))+link('О пространстве','#space/'+id,'soft')+'</div><p class="hint">QR-подтверждение визитов пока не подключено.</p>');
}
function showPerson(id){
 const person=people.find(p=>p.id===id),account=user(state);
 if(!person||!account||account.blocked.includes(id))return;
 const status=account.requests[id];
 modal(person.name,'<p class="hint">Демонстрационный профиль взрослого</p><p>'+e(person.bio)+'</p><div class="info-lines"><p>'+icon('pin')+e(person.district)+' район</p><p>'+icon('baby')+ageLabel(person.age)+'</p><p>'+icon('sparkle')+e(person.interests)+' · '+e(person.formats)+'</p><p>'+icon('clock')+e(person.time)+'</p></div><div class="actions">'+
 (status==='accepted'?action('Открыть переписку','chat',{value:id,style:'primary'}):status==='incoming'?action('Принять запрос','accept',{value:id,style:'primary'}):status==='sent'?tag('Запрос отправлен'):action('Отправить запрос','send-request',{value:id,style:'primary'}))+
 action('Пожаловаться','report',{value:id,glyph:'flag'})+action('Заблокировать','block',{value:id,style:'outline'})+'</div>');
}
function showChat(id){
 const person=people.find(p=>p.id===id),account=user(state);
 if(!person||account?.requests[id]!=='accepted'||account.blocked.includes(id))return;
 const rows=account.messages[id]||[];
 modal('Переписка · '+person.name,'<p class="hint">Локальный чат демосценария. Сообщения сохраняются в браузере.</p><div class="chat-log">'+(rows.length?rows.map(item=>'<p class="bubble">'+e(item.text)+'</p>').join(''):'<p class="hint">Напишите первое сообщение.</p>')+'</div>'+
 '<form class="form" data-form="message" data-id="'+e(id)+'"><label>Сообщение<input name="message" required maxlength="500" placeholder="Например, во сколько вам удобно?"></label><button class="btn primary">Отправить</button></form><div class="actions chat-actions">'+action('Профиль собеседника','person',{value:id})+'</div>');
}
function showBooking(id){
 if(needsProfile())return;
 const pack=id==='pack',ev=getEvent(state,id);
 if(!pack&&(!ev||ev.exhibition))return;
 const product=pack?packageProduct:ev, max=pack?1:available(state,ev);
 if(max===0){flash('Свободных мест больше нет.');return;}
 modal(pack?'Забронировать пакет':'Записаться на мастер-класс','<h3>'+e(product.name)+'</h3><p>'+(pack?'Три мастер-класса в одном пакете. Даты согласуются на месте.':'Свободных мест · '+max)+'</p><form class="form" data-form="book" data-id="'+e(id)+'">'+
 '<label>'+(pack?'Количество пакетов':'Количество участников')+'<input name="quantity" type="number" min="1" max="'+max+'" required value="1" '+(pack?'readonly':'')+'></label>'+
 '<div class="price-row"><span>Итого</span><strong data-book-total data-price="'+product.price+'">'+cash(product.price)+'</strong></div><p class="hint">Оплата на месте. Онлайн-платёж в прототипе отключён.</p><button class="btn primary">Подтвердить запись</button></form>');
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-action]');
 if(!b)return;
 const type=b.dataset.action,id=b.dataset.id,account=user(state),s=getSpace(state,id);
 switch(type){
   case 'close': close();break;
   case 'more':
     modal('Меню','<div class="form">'+link('Главная','#home','soft','home')+link('Партнёры','#partners','soft','museum')+link('Демо-админка','#admin','soft','admin')+'</div>');break;
   case 'notifications': modal('Уведомления','<p>Новых уведомлений нет. Напоминания и push пока не подключены.</p>'+link('Настройки профиля','#profile','soft'));break;
   case 'district':
     modal('Выберите район','<form class="form" data-form="district"><label>Район Петербурга<select name="district">'+opts(allDistricts(state),account?.profile.district)+'</select></label><button class="btn primary">Выбрать район</button></form>');break;
   case 'map-filters': modal('Фильтры пространств',mapFilterForm(state,ui.mapFilter));break;
   case 'reset-map': close();ui.mapFilter=mapDefaults();render();break;
   case 'map-view': ui.mapMode=id;render();break;
   case 'locate': locate();break;
   case 'favorite':
     if(!s||needsProfile())break;
     if(account.favorites.includes(id)){account.favorites=account.favorites.filter(x=>x!==id);commit('Убрано из избранного.');}
     else{account.favorites.push(id);commit('Пространство в избранном.');}
     break;
   case 'cafe': if(s)modal(s.cafe,cafe(s));break;
   case 'photo':
     if(s)modal(s.name,image(b.dataset.kind==='art'?s.art:b.dataset.kind==='cafe'?'assets/cafe.webp':s.photo,s.name,'dialog-image'));break;
   case 'reset-events': ui.eventFilter=eventDefaults();render();break;
   case 'booking': showBooking(id);break;
   case 'cancel': confirmation('Отменить запись?','Места освободятся, и вы сможете записаться снова.','Да, отменить','cancel-confirm',id);break;
   case 'cancel-confirm': if(cancel(state,id)){close();commit('Запись отменена.');}break;
   case 'passport-mode': ui.passportMode=id;ui.newVisit='';render();break;
   case 'postcard': showPostcard(id);break;
   case 'visit':
     if(needsProfile()||!s)break;
     if(account.visits[id]){showPostcard(id);break;}
     confirmation('Отметить посещение?',s.name+' · ручная отметка откроет открытку и штамп.','Открыть открытку','visit-confirm',id);break;
   case 'visit-confirm':
     if(openVisit(state,id)){close();ui.newVisit=id;ui.passportMode='all';ui.collection='';save();navigate('passport');flash('Новая открытка и штамп в паспорте!');}break;
   case 'company':
     if(needsProfile())break;
     if(!account.looking.includes(id))account.looking.push(id);
     ui.companyEvent=id;save();navigate('friends');break;
   case 'looking':
     if(needsProfile())break;
     if(!account.looking.includes(id))account.looking.push(id);
     else account.looking=account.looking.filter(x=>x!==id);
     commit(account.looking.includes(id)?'Поиск компании включён.':'Поиск компании выключен.');break;
   case 'person':showPerson(id);break;
   case 'send-request':
     if(account&&!account.requests[id]&&!account.blocked.includes(id)){account.requests[id]='sent';close();commit('Запрос на знакомство отправлен в демо.');}break;
   case 'accept':
   case 'simulate-accept':
     if(accept(state,id)){commit('Знакомство принято. Можно начать переписку.');showChat(id);}break;
   case 'reject':
     if(account?.requests[id]==='incoming'){delete account.requests[id];commit('Запрос отклонён.');}break;
   case 'chat':showChat(id);break;
   case 'report':
     modal('Пожаловаться на профиль','<form class="form" data-form="report" data-id="'+e(id)+'"><label>Причина<select name="reason">'+opts(['Нежелательные сообщения','Недостоверная анкета','Нарушение правил общения','Другая причина'])+'</select></label><label>Комментарий<textarea name="comment" maxlength="400"></textarea></label><button class="btn primary">Отправить жалобу</button></form>');break;
   case 'block': confirmation('Заблокировать профиль?','Анкета и переписка будут скрыты.','Заблокировать','block-confirm',id);break;
   case 'block-confirm':
     if(account&&!account.blocked.includes(id)){account.blocked.push(id);close();commit('Профиль заблокирован.');}break;
   case 'unblock':
     if(account){account.blocked=account.blocked.filter(person=>person!==id);close();commit('Профиль разблокирован.');}break;
   case 'edit-profile': if(account)modal('Настройки профиля',editProfile(state));break;
   case 'login':modal('Вход в локальный аккаунт',authForm(false));break;
   case 'register':modal('Регистрация',authForm(true));break;
   case 'demo-login':state.accounts.demo??=createAccount();state.session='demo';commit('Открыт профиль Анны.');break;
   case 'logout':state.session=null;state.admin=false;commit('Вы вышли из локального аккаунта.');break;
   case 'delete':confirmation('Удалить локальный аккаунт?','Записи, настройки и паспорт этого аккаунта будут удалены из браузера.','Удалить аккаунт','delete-confirm',state.session);break;
   case 'delete-confirm':
     if(state.session===id){delete state.accounts[id];state.reports=state.reports.filter(report=>report.actor!==id);state.session=null;state.admin=false;close();commit('Локальный аккаунт удалён.');}break;
   case 'admin-enter':state.admin=true;commit('Включена локальная роль администратора.');break;
   case 'admin-exit':state.admin=false;commit('Вы вышли из демо-админки.');break;
   case 'admin-edit':
     if(state.admin)modal(b.dataset.item?'Редактирование':'Новая запись каталога',adminForm(state,id,b.dataset.item));break;
   case 'admin-cancel': {
     if(!state.admin)break;
     const booking=Object.values(state.accounts).flatMap(acc=>acc.bookings).find(row=>row.id===id);
     if(booking&&['Забронировано','Ожидает оплаты'].includes(booking.status)){booking.status='Отменено';commit('Запись отменена администратором.');}
     break;
   }
   case 'resolve': {
     if(!state.admin)break;
     const report=state.reports.find(item=>item.id===id);
     if(report){report.status='Рассмотрена';commit('Статус жалобы обновлён.');}
     break;
   }
 }
});
document.addEventListener('change',event=>{
 const field=event.target;
 if(field.dataset.control==='company'){ui.companyEvent=field.value;render();}
 if(field.dataset.control==='collection'){ui.collection=field.value;ui.newVisit='';render();}
});
document.addEventListener('input',event=>{
 const total=event.target.form?.querySelector('[data-book-total]');
 if(total)total.textContent=cash(Math.max(0,Number(event.target.value)||0)*Number(total.dataset.price));
});
document.addEventListener('submit',async event=>{
 const form=event.target, type=form.dataset.form;
 if(!type)return;
 event.preventDefault();
 const id=form.dataset.id, data=new FormData(form), account=user(state);
 const value=key=>String(data.get(key)||'').trim();
 switch(type){
   case 'district':
     close();
     if(account){account.profile.district=value('district');commit('Район обновлён.');}
     else{ui.mapFilter.district=value('district');navigate('map');}
     break;
   case 'map-filter':
     ui.mapFilter={district:value('district'),age:value('age'),amenities:Object.keys(amenities).filter(k=>data.has(k)),today:data.has('today'),workshop:data.has('workshop'),exhibition:data.has('exhibition')};
     close();render();break;
   case 'event-filter':
     ui.eventFilter=Object.fromEntries(data);render();break;
   case 'book': {
     const booking=reserve(state,id,Number(data.get('quantity')));
     if(!booking){flash('Запись недоступна. Проверьте места или существующую бронь.');return;}
     commit();
     modal('Запись подтверждена','<div class="confirmation-mark">'+icon('check',29)+'</div><p><strong>'+e(booking.title)+'</strong> · '+cash(booking.price*booking.quantity)+'</p><p>Бронь сохранена. Оплата на месте.</p>'+link('Мои записи','#profile','primary','ticket'));
     break;
   }
   case 'message':
     if(send(state,id,value('message'))){save();showChat(id);dialog.querySelector('input')?.focus();}break;
   case 'report':
     if(account&&people.some(p=>p.id===id)){
       state.reports.push({id:crypto.randomUUID(),actor:state.session,person:id,reason:[value('reason'),value('comment')].filter(Boolean).join(' · '),status:'Новая'});
       close();commit('Жалоба отправлена демо-модератору.');
     }
     break;
   case 'profile':
     if(account&&value('name')){
       Object.assign(account.profile,{name:value('name'),district:value('district'),age:value('age'),interests:value('interests'),bio:value('bio'),meeting:value('meeting'),formats:data.getAll('formats'),visible:data.has('visible'),notifications:data.has('notifications')});
       close();commit('Настройки сохранены.');
     }
     break;
   case 'register':
   case 'login': {
     const login=value('login').toLowerCase();
     const password=data.get('password');
     const key='local:'+login;
     if(!crypto.subtle){flash('Локальный вход доступен по HTTPS или через localhost.');return;}
     if(type==='register'&&(!value('name')||!data.has('adult')||state.accounts[key])){flash('Заполните профиль или выберите свободный логин.');return;}
     if(type==='login'&&!state.accounts[key]){flash('Логин или пароль не совпадает.');return;}
     const submit=form.querySelector('button[type="submit"],button:not([type])');
     if(submit)submit.disabled=true;
     try{
       const salt=type==='register'?crypto.randomUUID():state.accounts[key].auth.salt;
       const hash=await digest(password,salt);
       if(type==='register'){
         const fresh=createAccount(value('name'));
         fresh.auth={salt,hash};
         state.accounts[key]=fresh;
       }else if(hash!==state.accounts[key].auth.hash){flash('Логин или пароль не совпадает.');return;}
       state.session=key;state.admin=false;close();commit(type==='register'?'Локальный аккаунт создан.':'Вход выполнен.');navigate('profile');
     }catch{flash('Не удалось выполнить локальный вход.');}
     finally{if(submit)submit.disabled=false;}
     break;
   }
   case 'admin-save': {
     const result=saveAdmin(state,form.dataset.group,id,data);
     if(result){flash(result);return;}
     close();commit(id?'Изменения сохранены.':'Запись опубликована в демо.');
     break;
   }
   case 'metrics':
     if(state.admin){state.sponsorRevenue=Number(data.get('revenue'));state.sponsorSavings=Number(data.get('savings'));commit('Тестовые суммы сохранены.');}break;
 }
});
document.addEventListener('click',event=>{if(dialog.open&&event.target.closest('a[href^="#"]'))close();});
window.addEventListener('hashchange',()=>{close();ui.newVisit=route()[0]==='passport'?ui.newVisit:'';render();});
window.addEventListener('storage',event=>{if(event.key===storageKey){state=load();render();}});
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
