import {ages,amenities,available,bookingStatuses,categories,getEvent,getSpace,people,user} from './model.mjs';
import {action,cash,e,icon,link,opts,tag,when} from './ui.mjs';
import {allDistricts,empty,spaceCard} from './views.mjs';

export function profilePage(state){
 const account=user(state);
 if(!account) return '<div class="page-heading"><h1>Профиль</h1><p>Локальный аккаунт хранится в этом браузере.</p></div><div class="panel auth-panel"><h2>Войти</h2><p>Откройте готовый демопрофиль или создайте собственный.</p><div class="actions">'+action('Войти как Анна','demo-login',{style:'primary'})+action('Войти в локальный аккаунт','login')+action('Регистрация','register')+'</div></div>';
 const p=account.profile;
 return '<div class="page-heading"><span class="section-mark">'+icon('user')+'</span><h1>Профиль</h1><p>Записи, избранное и настройки</p></div>'+
 '<section class="panel profile-banner"><div class="avatar large">'+e(p.name.slice(0,2).toUpperCase())+'</div><div><h2>'+e(p.name)+'</h2><p>'+e(p.district)+' район · '+e(p.age==='До года'?p.age:p.age+' года')+'</p></div>'+action('Настройки профиля','edit-profile',{style:'soft',glyph:'user'})+'</section>'+
 '<section class="section"><div class="section-heading"><h2>Мои записи</h2>'+link('Вся афиша','#events','text')+'</div>'+
 (account.bookings.length?'<div class="booking-list">'+[...account.bookings].reverse().map(b=>{
   const ev=getEvent(state,b.event);
   return '<article class="panel booking-row"><div class="section-mark">'+icon('ticket',21)+'</div><div><h3>'+e(b.title)+'</h3><p>'+e(ev?when(ev.date)+' · '+getSpace(state,ev.space)?.name:'Пакет мастер-классов')+'</p><p>'+e(b.payment)+' · '+b.quantity+' × '+cash(b.price)+'</p></div>'+tag(b.status,b.status==='Отменено'?'muted':'mint-tag')+
   (['Забронировано','Ожидает оплаты'].includes(b.status)?action('Отменить запись','cancel',{value:b.id,style:'outline'}):'')+'</article>';
 }).join('')+'</div>':empty('Записей пока нет','Запланируйте первое творческое занятие.',link('Выбрать событие','#events','soft')))+
 '</section><section class="section"><div class="section-heading"><h2>Избранные пространства</h2></div>'+
 (account.favorites.length?'<div class="card-grid">'+state.spaces.filter(s=>account.favorites.includes(s.id)).map(s=>spaceCard(state,s)).join('')+'</div>':empty('Избранное пока пусто'))+
 '</section><section class="panel section"><h2>Аккаунт</h2><p class="hint">Демонстрационные данные хранятся в этом браузере. Настройки уведомлений сохранены локально.</p>'+
 '<div class="actions">'+action('Выйти','logout')+action('Создать локальный аккаунт','register')+action('Удалить аккаунт','delete',{style:'danger'})+'</div></section>';
}
export function editProfile(state){
 const p=user(state).profile;
 return '<form class="form" data-form="profile"><div class="field-row"><label>Имя или псевдоним<input name="name" required maxlength="28" value="'+e(p.name)+'"></label><label>Район<select name="district">'+opts(allDistricts(state),p.district)+'</select></label></div>'+
 '<label>Возрастная группа ребёнка<select name="age">'+opts(ages,p.age)+'</select></label><label>Коротко о себе<textarea name="bio" maxlength="220">'+e(p.bio)+'</textarea></label><label>Интересы<input name="interests" maxlength="120" value="'+e(p.interests)+'"></label><label>Удобное время встреч<input name="meeting" maxlength="80" value="'+e(p.meeting)+'"></label>'+
 '<fieldset><legend>Любимые форматы</legend><div class="check-grid">'+categories.map(c=>'<label class="checkbox"><input type="checkbox" name="formats" value="'+e(c)+'" '+(p.formats.includes(c)?'checked':'')+'>'+e(c)+'</label>').join('')+'</div></fieldset>'+
 '<label class="checkbox"><input type="checkbox" name="visible" '+(p.visible?'checked':'')+'>Показывать мой профиль в поиске компании</label><label class="checkbox"><input type="checkbox" name="notifications" '+(p.notifications?'checked':'')+'>Разрешить напоминания (локальная настройка)</label>'+
 (user(state).blocked.length?'<fieldset><legend>Заблокированные анкеты</legend>'+people.filter(person=>user(state).blocked.includes(person.id)).map(person=>'<div class="partner-row">'+e(person.name)+action('Разблокировать','unblock',{value:person.id})+'</div>').join('')+'</fieldset>':'')+
 '<button class="btn primary">Сохранить настройки</button></form>';
}
export function authForm(register){
 return '<p class="hint">Используйте вымышленные данные и отдельный демонстрационный пароль.</p><form class="form" data-form="'+(register?'register':'login')+'">'+
 (register?'<label>Имя или псевдоним<input name="name" required maxlength="28" autocomplete="nickname"></label>':'')+
 '<label>Логин<input name="login" required minlength="3" maxlength="32" pattern="[a-zA-Z0-9_\-]+" autocomplete="username" placeholder="family_demo"></label><label>Демо-пароль<input type="password" name="password" required minlength="8" maxlength="80" autocomplete="'+(register?'new-password':'current-password')+'"></label>'+
 (register?'<label class="checkbox"><input type="checkbox" name="adult" required>Мне исполнилось 18 лет</label>':'')+'<button class="btn primary">'+(register?'Создать аккаунт':'Войти')+'</button></form>';
}
export async function digest(password,salt){
 const enc=new TextEncoder();
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 const buffer=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:120000,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(buffer),byte=>byte.toString(16).padStart(2,'0')).join('');
}
const adminSections=[['analytics','Аналитика'],['events','Мастер-классы'],['spaces','Пространства'],['exhibitions','Выставки'],['partners','Партнёры'],['bookings','Записи'],['reports','Жалобы']];
const dataLabels={events:['мастер-класс','Мастер-классы'],spaces:['пространство','Пространства'],exhibitions:['выставку','Выставки'],partners:['партнёра','Партнёры']};
const metric=(label,value,note='')=>'<article class="panel metric"><p>'+e(label)+'</p><strong>'+e(value)+'</strong>'+(note?'<small>'+e(note)+'</small>':'')+'</article>';
export function adminPage(state,tab){
 const title='<div class="page-heading"><span class="section-mark">'+icon('admin')+'</span><h1>Панель администратора</h1><p>Тестовая роль · данные этого браузера</p></div>';
 if(!state.admin)return title+empty('Демо-администратор','Вход открывает локальные инструменты управления каталогом.',action('Войти в демо-админку','admin-enter',{style:'primary'}));
 const tabs='<div class="toolbar"><div class="segmented admin-tabs">'+adminSections.map(([id,label])=>link(label,'#admin/'+id,tab===id?'chosen':'')).join('')+'</div>'+action('Выйти из админки','admin-exit')+'</div>';
 const bookings=Object.values(state.accounts).flatMap(a=>a.bookings);
 if(tab==='analytics'){
   const active=bookings.filter(b=>!['Отменено'].includes(b.status));
   const paid=active.filter(b=>['Оплачено','Завершено'].includes(b.status)&&b.payment==='Подтверждено сервером');
   const sales=paid.reduce((sum,b)=>sum+b.price*b.quantity,0);
   const capacity=state.events.reduce((sum,ev)=>sum+ev.seats,0);
   const used=state.events.reduce((sum,ev)=>sum+ev.seats-available(state,ev),0);
   const total=obj=>Object.values(obj).reduce((sum,n)=>sum+n,0);
   const repeat=Object.values(state.accounts).reduce((sum,a)=>sum+Math.max(0,a.bookings.filter(b=>b.status!=='Отменено').length-1),0);
   return title+tabs+'<p class="hint">Тестовые показатели. Реальные финансовые данные отсутствуют.</p><div class="card-grid metrics">'+metric('Количество записей',bookings.length)+metric('Продажи мастер-классов',cash(sales),'Подтверждённые оплаты')+metric('Средний чек',paid.length?cash(Math.round(sales/paid.length)):'—')+metric('Заполняемость',capacity?Math.round(used/capacity*100)+'%':'—')+metric('Повторные записи',repeat)+metric('Посещения карточек',total(state.views))+metric('Интерес к событиям',total(state.interest),'Открытия страниц событий')+metric('Доход от кафе','—','Фактические данные недоступны')+metric('Доход от спонсорства',cash(state.sponsorRevenue),'Тестовая сумма')+metric('Сэкономлено на материалах',cash(state.sponsorSavings),'Тестовая сумма')+'</div>'+
   '<section class="panel section"><h2>Тестовые суммы спонсорства</h2><form class="form" data-form="metrics"><div class="field-row"><label>Выручка, ₽<input name="revenue" type="number" required min="0" step="1" value="'+state.sponsorRevenue+'"></label><label>Экономия, ₽<input name="savings" type="number" required min="0" step="1" value="'+state.sponsorSavings+'"></label></div><button class="btn primary">Сохранить</button></form></section>';
 }
 if(tab==='bookings')return title+tabs+(bookings.length?'<div class="booking-list">'+bookings.map(b=>'<article class="panel booking-row"><div><h3>'+e(b.title)+'</h3><p>'+b.quantity+' × '+cash(b.price)+' · '+e(b.payment)+'</p></div>'+tag(b.status)+(['Забронировано','Ожидает оплаты'].includes(b.status)?action('Отменить','admin-cancel',{value:b.id}):'')+'</article>').join('')+'</div>':empty('Записей пока нет'));
 if(tab==='reports')return title+tabs+(state.reports.length?'<div class="booking-list">'+state.reports.map(r=>'<article class="panel booking-row"><div><h3>'+e(people.find(p=>p.id===r.person)?.name||'Анкета')+'</h3><p>'+e(r.reason)+'</p></div>'+tag(r.status)+(r.status==='Новая'?action('Отметить рассмотренной','resolve',{value:r.id}):'')+'</article>').join('')+'</div>':empty('Жалоб пока нет'));
 const list=state[tab];
 return title+tabs+'<div class="section-heading"><h2>'+e(dataLabels[tab][1])+'</h2>'+action('Добавить '+dataLabels[tab][0],'admin-edit',{value:tab,glyph:'plus',style:'primary'})+'</div>'+
 '<div class="booking-list">'+list.map(item=>'<article class="panel booking-row"><div><h3>'+e(item.name)+'</h3><p>'+e(item.date?when(item.date)+' · '+getSpace(state,item.space)?.name:item.district||item.type)+(tab==='events'?' · '+cash(item.price)+' · '+available(state,item)+' / '+item.seats+' мест':'')+'</p></div>'+action('Редактировать','admin-edit',{value:tab,extra:'data-item="'+e(item.id)+'"'})+'</article>').join('')+'</div>';
}

const input=(label,name,value='',extra='')=>'<label>'+e(label)+'<input name="'+name+'" value="'+e(value)+'" '+extra+'></label>';
const select=(label,name,values,value)=>'<label>'+e(label)+'<select name="'+name+'">'+opts(values,value)+'</select></label>';
const area=(value='')=>'<label>Описание<textarea name="description" required maxlength="700">'+e(value)+'</textarea></label>';
const media=(label,name,value)=>input(label,name,value,'maxlength="250" placeholder="assets/sea.webp или https://…"');
export function adminForm(state,group,id){
 const item=state[group].find(row=>row.id===id)||{};
 const locations=state.spaces.map(s=>[s.id,s.name]);
 let body=input('Название','name',item.name,'required maxlength="100"')+area(item.description);
 if(group==='events'||group==='exhibitions'){
   body+=select('Пространство','space',locations,item.space)+input('Дата и время (Москва)','date',item.date,'required type="datetime-local"')+
   input('Ведущий','teacher',item.teacher,'required maxlength="80"')+media('Изображение','photo',item.photo)+
   select('Спонсор · потенциальный','sponsor',[['','Нет'],...state.partners.map(p=>[p.id,p.name])],item.sponsor||'')+
   '<div class="field-row">'+input('Длительность, мин','duration',item.duration||40,'required type="number" min="5" max="360"')+
   (group==='events'?input('Цена, ₽','price',item.price??950,'required type="number" min="0" max="100000"')+input('Мест всего','seats',item.seats??8,'required type="number" min="1" max="1000"'):'')+'</div>'+
   (group==='events'?select('Возраст','age',ages,item.age||'1–3')+select('Тематика','category',categories.slice(0,-1),item.category)+
   '<label class="checkbox"><input type="checkbox" name="parent" '+(item.parent!==false?'checked':'')+'>Требуется присутствие родителя</label>':'');
 }
 if(group==='spaces'){
   body+=input('Район','district',item.district,'required maxlength="60"')+input('Адрес','address',item.address,'required maxlength="120"')+
   '<div class="field-row">'+input('Широта','lat',item.lat??59.94,'type="number" step="any" min="59.4" max="60.5" required')+input('Долгота','lng',item.lng??30.30,'type="number" step="any" min="29.5" max="31" required')+'</div>'+
   input('Часы работы','hours',item.hours||'10:00–19:00','required maxlength="40"')+input('Художественная тема','theme',item.theme,'required maxlength="90"')+
   input('Художник','artist',item.artist,'maxlength="90"')+media('Фото пространства','photo',item.photo)+media('Иллюстрация паспорта','art',item.art)+
   input('Коллекция паспорта','collection',item.collection||'Дворы и мастерские','required maxlength="90"')+
   '<fieldset><legend>Удобства</legend><div class="check-grid">'+Object.entries(amenities).map(([k,v])=>'<label class="checkbox"><input type="checkbox" name="amenities" value="'+k+'" '+(item.amenities?.includes(k)?'checked':'')+'>'+e(v)+'</label>').join('')+'</div></fieldset>'+
   input('Кафе','cafe',item.cafe,'required maxlength="60"')+input('Оператор кафе','operator',item.operator,'maxlength="100"')+
   input('Модель сотрудничества','model',item.model,'maxlength="100"')+'<div class="field-row">'+input('Аренда, ₽','rent',item.rent??0,'type="number" min="0" required')+input('Доля оборота, %','share',item.share??0,'type="number" min="0" max="100" step="0.1" required')+'</div>';
 }
 if(group==='partners'){
   body+=input('Тип партнёрства','type',item.type,'required maxlength="80"')+select('Пространство','space',locations,item.space)+
   select('Связанное событие','event',[['','Нет'],...[...state.events,...state.exhibitions].map(ev=>[ev.id,ev.name])],item.event)+input('Тестовый промокод','promo',item.promo,'maxlength="40"');
 }
 return '<form class="form" data-form="admin-save" data-group="'+e(group)+'" data-id="'+e(id||'')+'">'+body+'<button class="btn primary">'+(id?'Сохранить изменения':'Опубликовать в демо')+'</button></form>';
}
export function saveAdmin(state,group,id,data){
 if(!state.admin || !Object.hasOwn(dataLabels,group)) return 'Требуется роль администратора.';
 const list=state[group], prior=list.find(row=>row.id===id);
 const row={...prior,id:prior?.id||crypto.randomUUID(),name:data.get('name').trim(),description:data.get('description').trim()};
 if(!row.name || !row.description) return 'Заполните название и описание.';
 const validMedia=(value,fallback)=>!value?fallback:/^(assets\/[a-z0-9_.-]+|https:\/\/[^\s]+)$/i.test(value)?value:null;
 if(group==='events'||group==='exhibitions'){
   const workshop=group==='events', space=getSpace(state,data.get('space'));
   const occupied=prior?prior.seats-available(state,prior):0;
   const seats=workshop?Number(data.get('seats')):0;
   if(!space||seats<occupied) return 'Проверьте пространство или количество уже занятых мест.';
   const photo=validMedia(data.get('photo'),space.art);
   if(!photo) return 'Укажите адрес изображения https:// или путь assets/.';
   Object.assign(row,{space:space.id,date:data.get('date'),teacher:data.get('teacher').trim(),photo,seats,price:workshop?Number(data.get('price')):0,
    age:workshop?data.get('age'):'Любой возраст',category:workshop?data.get('category'):categories[7],exhibition:!workshop,
    duration:Number(data.get('duration')),parent:workshop?data.has('parent'):true,sponsor:data.get('sponsor')||null});
 }
 if(group==='spaces'){
   const photo=validMedia(data.get('photo'),'assets/hero.webp');
   const art=validMedia(data.get('art'),'assets/time-art.webp');
   if(!photo||!art) return 'Укажите адрес изображения https:// или путь assets/.';
   for(const key of ['district','address','hours','theme','artist','collection','cafe','operator','model'])row[key]=data.get(key).trim();
   for(const key of ['lat','lng','rent','share'])row[key]=Number(data.get(key));
   Object.assign(row,{photo,art,color:prior?.color||'#e8dff7',amenities:data.getAll('amenities')});
 }
 if(group==='partners'){
   for(const key of ['type','space','event','promo'])row[key]=data.get(key).trim();
 }
 if(prior)list[list.indexOf(prior)]=row;
 else list.push(row);
 return '';
}
