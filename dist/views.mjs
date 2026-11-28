import {ages,amenities,categories,getEvent,getSpace,matchEvent,matchesSpace,participants,people,recommendations,today,user,available,packageProduct} from './model.mjs';
import {action,ageLabel,cash,e,icon,image,link,opts,routeFor,tag,when} from './ui.mjs';

export const allDistricts = state => [...new Set(state.spaces.map(s=>s.district))];
export const amenitiesIcons={changing:'baby',mother:'heart',feeding:'heart',coffee:'coffee',stroller:'stroller',stepfree:'stroller'};
const heading=(title,details='',glyph='')=>'<div class="page-heading">'+(glyph?'<span class="section-mark">'+icon(glyph,22)+'</span>':'')+'<h1>'+e(title)+'</h1>'+(details?'<p>'+e(details)+'</p>':'')+'</div>';
const section=(title,subtitle,href,label,html)=>'<section class="section"><div class="section-heading"><div><h2>'+e(title)+'</h2>'+(subtitle?'<p>'+e(subtitle)+'</p>':'')+'</div>'+(href?link(label,href,'text'):'')+'</div>'+html+'</section>';
const grid=html=>'<div class="card-grid">'+html+'</div>';
export const empty=(title,details='',cta='')=>'<div class="empty"><span>'+icon('compass',25)+'</span><h3>'+e(title)+'</h3><p>'+e(details)+'</p>'+cta+'</div>';
const districtName=d=>d+' район';
const favorite=(state,id)=>'<button class="favorite '+(user(state)?.favorites.includes(id)?'is-fav':'')+'" type="button" aria-label="'+(user(state)?.favorites.includes(id)?'Убрать из избранного':'В избранное')+'" data-action="favorite" data-id="'+e(id)+'">'+icon('heart',19)+'</button>';

export function spaceCard(state,s) {
 const items=['changing','coffee','stroller'].filter(k=>s.amenities.includes(k));
 return '<article class="card space-card"><div class="card-media" style="background:'+e(s.color)+'"><a href="#space/'+e(s.id)+'" aria-label="'+e(s.name)+'">'+image(s.photo,s.name)+'</a>'+tag(districtName(s.district),'overlay')+favorite(state,s.id)+'</div><div class="card-body"><a class="card-title" href="#space/'+e(s.id)+'">'+e(s.name)+'</a><p class="location">'+icon('pin',15)+e(s.address)+'</p><p class="card-theme">'+e(s.theme)+'</p><div class="amenity-line">'+items.map(k=>'<span title="'+e(amenities[k])+'">'+icon(amenitiesIcons[k],15)+e(k==='stroller'?'Для колясок':amenities[k])+'</span>').join('')+'</div><a class="card-open" href="#space/'+e(s.id)+'">О пространстве '+icon('right',17)+'</a></div></article>';
}
export function eventCard(state,event) {
 const s=getSpace(state,event.space);
 return '<article class="card event-card"><a class="card-media" href="#event/'+e(event.id)+'">'+image(event.photo,event.name)+tag(event.exhibition?'Выставка':ageLabel(event.age),'overlay')+'</a><div class="card-body"><p class="event-time">'+icon('calendar',16)+e(when(event.date))+'</p><a class="card-title" href="#event/'+e(event.id)+'">'+e(event.name)+'</a><p class="location">'+icon('pin',15)+e(s?.name)+'</p><div class="event-foot"><strong>'+(event.price?cash(event.price):'Бесплатно')+'</strong>'+(event.exhibition?'<span>Свободный вход</span>':'<span>'+available(state,event)+' мест</span>')+'</div></div></article>';
}
export function home(state){
 const profile=user(state)?.profile;
 const namedSpaces=[...state.spaces].sort((a,b)=>Number(b.district===profile?.district)-Number(a.district===profile?.district));
 const recs=recommendations(state);
 const showScore=event=>Number(event.space==='time')+Number(getSpace(state,event.space)?.district===profile?.district)
  +2*Number(user(state)?.favorites.includes(event.space)||false);
 const shows=[...state.exhibitions].sort((a,b)=>showScore(b)-showScore(a)||a.date.localeCompare(b.date));
 const unopened=namedSpaces.find(space=>!user(state)?.visits[space.id]);
 const social=recs.find(event=>participants(event).some(id=>!user(state)?.blocked.includes(id)));
 return '<div class="welcome"><div><h1>'+(profile?'Добрый день, '+e(profile.name)+'!':'Добро пожаловать!')+'</h1><p>Куда пойдём сегодня?</p></div><button class="btn location-button" data-action="district">'+icon('pin',18)+'<span>'+e(profile?districtName(profile.district):'Санкт-Петербург')+'</span>'+icon('down',15)+'</button></div>'+
 '<section class="hero"><div class="hero-copy"><div class="hero-kicker">'+icon('sparkle',17)+' ТВОРЧЕСКИЕ ДВОРЫ ПЕТЕРБУРГА</div><h2>Большие открытия<br> в маленьких дворах</h2><p>Мастерские, детские выставки и кофе для родителей. Всё рядом с домом.</p>'+link('Найти пространство','#map','primary','map')+'</div><div class="hero-photo">'+image('assets/hero.webp','Светлая петербургская мастерская с мольбертами')+'<span class="hero-caption">'+icon('pin',15)+' Санкт-Петербург</span></div></section>'+
 section('Пространства рядом','Творческие мастерские, куда удобно прийти с малышом.','#map','Все пространства',grid(namedSpaces.slice(0,3).map(s=>spaceCard(state,s)).join('')))+
 section('Подходит вашему малышу','Рекомендуем вам по возрасту, району и интересам.','#events/recommended','Рекомендуем вам',recs.length?grid(recs.slice(0,3).map(ev=>eventCard(state,ev)).join('')):empty('Пока нет подходящих занятий','Измените возрастную группу в профиле.'))+
 section('Ближайшие мастер-классы','','#events','Вся афиша',grid([...state.events].filter(ev=>ev.date.slice(0,10)>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3).map(ev=>eventCard(state,ev)).join('')))+
 section('Новые выставки','','#events/exhibitions','Все выставки',grid(shows.slice(0,3).map(ev=>eventCard(state,ev)).join('')))+
 '<section class="home-bottom"><div class="feature lavender"><span class="section-mark">'+icon('friends',23)+'</span><h2>С кем пойти?</h2><p>'+e(social?'Можно найти компанию на «'+social.name+'».':'Найдите компанию на выставку или мастер-класс.')+'</p>'+(social?link('Подробнее о событии','#event/'+social.id,'soft'):link('Найти компанию','#friends','soft'))+'</div><div class="feature mint"><span class="section-mark">'+icon('passport',23)+'</span><h2>Продолжить исследовать Петербург</h2><p>Открыто '+Object.keys(user(state)?.visits||{}).length+' из '+state.spaces.length+' дворов.'+(unopened?' Следующая открытка · '+e(unopened.name)+'.':'')+'</p>'+link('Открыть паспорт','#passport','soft')+'</div></section>';
}
export function mapFilterForm(state,f) {
 const toggles=[...Object.entries(amenities),['today','Мероприятия сегодня'],['workshop','Подходящие мастер-классы'],['exhibition','Есть выставки']];
 return '<form data-form="map-filter" class="form"><div class="field-row"><label>Район<select name="district">'+opts([['','Все районы'],...allDistricts(state)],f.district)+'</select></label><label>Возраст ребёнка<select name="age">'+opts([['','Любой возраст'],...ages],f.age)+'</select></label></div><fieldset><legend>Удобства и программа</legend><div class="check-grid">'+toggles.map(([id,label])=>'<label class="checkbox"><input type="checkbox" name="'+e(id)+'" '+((f.amenities.includes(id)||f[id])?'checked':'')+'>'+e(label)+'</label>').join('')+'</div></fieldset><div class="actions"><button class="btn primary">Показать пространства</button>'+action('Сбросить','reset-map')+'</div></form>';
}
export function mapPage(state,ui){
 const found=state.spaces.filter(s=>matchesSpace(s,{...ui.mapFilter,profileAge:ui.mapFilter.age||user(state)?.profile.age},state.events,state.exhibitions));
 if(ui.position) found.sort((a,b)=>distance(ui.position,a)-distance(ui.position,b));
 const selected=found.find(s=>s.id===ui.marker)||found[0];
 const f=ui.mapFilter;
 const filters=Number(!!f.district)+Number(!!f.age)+f.amenities.length+Number(f.today)+Number(f.workshop)+Number(f.exhibition);
 return {found,selected,html:heading('Карта дворов','Санкт-Петербург · вымышленные пространства на реальной карте','map')+
 '<div class="toolbar"><div class="segmented" aria-label="Вид каталога">'+action('Карта','map-view',{value:'map',style:ui.mapMode==='map'?'chosen':'',glyph:'map',extra:'aria-pressed="'+(ui.mapMode==='map')+'"'})+action('Список','map-view',{value:'list',style:ui.mapMode==='list'?'chosen':'',glyph:'list',extra:'aria-pressed="'+(ui.mapMode==='list')+'"'})+'</div><div class="actions">'+action('Рядом со мной','locate',{glyph:'locate'})+action(filters?'Фильтры · '+filters:'Фильтры','map-filters',{glyph:'filter',style:'primary'})+'</div></div>'+
 (filters?'<div class="chips">'+[f.district,f.age&&ageLabel(f.age),...f.amenities.map(k=>amenities[k]),f.today&&'Сегодня',f.workshop&&'Подходящие занятия',f.exhibition&&'Выставки'].filter(Boolean).map(x=>tag(x)).join('')+action('Сбросить','reset-map',{style:'text'})+'</div>':'')+
 '<p class="result-count">Пространств найдено · '+found.length+'</p>'+
 (ui.mapMode==='map'?'<div class="map-layout"><div class="map-panel" id="city-map" tabindex="0" aria-label="Карта пространств Петербурга"></div><div class="map-summary">'+(selected?spaceCard(state,selected):empty('Ничего не найдено','Попробуйте изменить фильтры.'))+(ui.position&&selected?'<p class="hint">По прямой · '+distance(ui.position,selected).toFixed(1).replace('.',',')+' км</p>':'')+'</div></div>':found.length?grid(found.map(s=>spaceCard(state,s)).join('')):empty('Ничего не найдено','Попробуйте изменить фильтры.'))};
}
export function distance(pos,s){
 const rad=Math.PI/180, a=Math.sin((s.lat-pos[0])*rad/2)**2+Math.cos(pos[0]*rad)*Math.cos(s.lat*rad)*Math.sin((s.lng-pos[1])*rad/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,a)));
}
const amenitiesList=s=>'<div class="amenities-detail">'+s.amenities.map(k=>'<div>'+icon(amenitiesIcons[k],19)+e(amenities[k])+'</div>').join('')+'<div>'+icon('coffee',19)+'Зона отдыха</div></div>';
const archiveSource='https://commons.wikimedia.org/wiki/File:Karl_Bulla_Nevsky_Prospekt_St-Petersburg_1900s.jpg';
const archivePhoto=()=>'<figure class="archive-photo">'+image('assets/nevsky-archive.webp','Фасады домов 2–8 по Невскому проспекту, 1900-е')+'<figcaption>Невский проспект, 1900-е. Карл Булла · общественное достояние. <a class="inline-link" href="'+archiveSource+'" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>';
const historySource='https://www.spbmuseum.ru/themuseum/documents/otchet-finansovaya-deyatelnost/REPORT%202023.pdf';
export function spacePage(state,s){
 const related=state.events.filter(ev=>ev.space===s.id);
 const shows=state.exhibitions.filter(ev=>ev.space===s.id);
 const partners=state.partners.filter(item=>item.space===s.id);
 const visit=user(state)?.visits[s.id];
 return link('Все пространства','#map','text','left')+
 '<div class="detail-hero" style="background:'+e(s.color)+'">'+image(s.photo,s.name)+'<div>'+tag('Вымышленное пространство','overlay')+'<h1>'+e(s.name)+'</h1><p>'+icon('pin',18)+e(s.address)+' · '+e(districtName(s.district))+'</p></div></div>'+
 '<div class="detail-actions"><a class="btn primary" href="'+e(routeFor(s))+'" target="_blank" rel="noopener">'+icon('pin',18)+'Построить маршрут</a>'+action(user(state)?.favorites.includes(s.id)?'В избранном':'В избранное','favorite',{value:s.id,glyph:'heart'})+action(visit?'В паспорте':'Добавить в паспорт','visit',{value:s.id,glyph:'passport'})+'</div>'+
 '<div class="detail-layout"><section class="panel"><span class="eyebrow">'+e(s.theme)+'</span><h2>О пространстве</h2><p>'+e(s.description)+'</p><p class="location">'+icon('clock',18)+'Ежедневно '+e(s.hours)+'</p><div class="chips">'+[...new Set(related.map(ev=>ev.age))].map(a=>tag(ageLabel(a))).join('')+'</div><h3>Удобства для семьи</h3>'+amenitiesList(s)+'</section>'+
 '<section class="panel cafe-preview"><div class="section-heading"><div><span class="eyebrow">КОФЕЙНЯ</span><h2>'+e(s.cafe)+'</h2></div>'+icon('coffee',23)+'</div>'+image('assets/cafe.webp','Концепт интерьера кофейни','inline-photo')+'<p>Кофе, выпечка и место отдохнуть после занятия.</p>'+action('Посмотреть кафе и меню','cafe',{value:s.id,glyph:'coffee'})+'</section></div>'+
 section('Фотогалерея','','','', '<div class="gallery-band"><button class="gallery-item" data-action="photo" data-id="'+e(s.id)+'" data-kind="studio">'+image(s.photo,'Мастерская')+'<span>Мастерская</span></button><button class="gallery-item" data-action="photo" data-id="'+e(s.id)+'" data-kind="art">'+image(s.art,'Авторская открытка')+'<span>Авторская открытка</span></button><button class="gallery-item" data-action="photo" data-id="'+e(s.id)+'" data-kind="cafe">'+image('assets/cafe.webp','Кофейня')+'<span>Кофейня</span></button></div>')+
 section('Ближайшие мастер-классы','','#events','Вся афиша',grid(related.map(ev=>eventCard(state,ev)).join('')))+
 section('Мой первый музей','Галерея демонстрационных работ.','#events/exhibitions','Все выставки',shows.length?grid(shows.map(ev=>eventCard(state,ev)).join('')):empty('Выставки готовятся'))+
 '<div class="detail-layout section"><section class="panel"><span class="eyebrow">ИСТОРИЯ ДВОРА</span><h2>'+e(s.theme)+'</h2>'+image(s.art,'Авторская иллюстрация','inline-photo')+'<p>27 мая 1703 года на Заячьем острове заложили Петропавловскую крепость. Эта дата считается днём основания Петербурга.</p><a class="inline-link" href="'+historySource+'" target="_blank" rel="noopener">Источник · Музей истории Санкт-Петербурга</a><p class="hint">Иллюстрация создана для прототипа.</p>'+(s.id==='time'?archivePhoto():'')+'</section><section class="panel"><h2>Музеи и художники</h2><p>Художник пространства · '+e(s.artist)+' (демо)</p>'+partners.map(p=>'<a class="partner-row" href="#partner/'+e(p.id)+'">'+icon(p.type==='Музей'?'museum':'sparkle')+'<span>'+e(p.name)+'<small>Потенциальный партнёр</small></span>'+icon('right',17)+'</a>').join('')+link('Все партнёры','#partners','text')+'</section></div>';
}
export function cafe(s){
 return image('assets/cafe.webp','Кофейня','dialog-image')+'<p class="location">'+icon('clock',17)+'Ежедневно '+e(s.hours)+'</p><div class="menu-lines"><div><span>Капучино</span><strong>240 ₽</strong></div><div><span>Какао</span><strong>210 ₽</strong></div><div><span>Слоёная булочка</span><strong>180 ₽</strong></div><div><span>Овсяная каша с бананом</span><strong>230 ₽</strong></div></div><p>Есть детский стульчик и зона отдыха. '+(s.amenities.includes('stroller')?'Можно оставить коляску рядом.':'Место для коляски уточняйте на входе.')+'</p><p class="hint">Оператор · '+e(s.operator)+'</p>';
}
export function eventsPage(state,view){
 const {eventFilter:f}=view;
 const tab=view.eventTab;
 const items=tab==='recommended'?recommendations(state):tab==='exhibitions'?state.exhibitions:[...state.events,...state.exhibitions];
 const found=items.filter(ev=>matchEvent(ev,f,state));
 if(tab==='all')found.sort((a,b)=>a.date.localeCompare(b.date));
 const tabs=[['all','Все события'],['recommended','Рекомендуем вам'],['exhibitions','Выставки'],['packs','Пакеты занятий']];
 return heading('Афиша','Мастер-классы и выставки в творческих дворах','calendar')+
 '<div class="segmented event-tabs">'+tabs.map(([key,label])=>link(label,key==='all'?'#events':'#events/'+key,key===tab?'chosen':'')).join('')+'</div>'+
 (tab==='packs'?'<div class="feature lavender pack"><span class="section-mark">'+icon('ticket',25)+'</span><h2>'+e(packageProduct.name)+'</h2><p>Пакет на три занятия. Выбрать даты и оплатить пакет можно на месте.</p><strong>'+cash(packageProduct.price)+'</strong>'+action('Забронировать пакет','booking',{value:'pack',style:'primary'})+'</div>':
 '<form class="filter-row" data-form="event-filter"><label>Возраст<select name="age">'+opts([['','Любой возраст'],...ages],f.age)+'</select></label><label>Дата<input type="date" name="date" value="'+e(f.date)+'"></label><label>До, ₽<input type="number" name="price" value="'+e(f.price)+'" min="0" placeholder="Любая цена"></label><label>Район<select name="district">'+opts([['','Все районы'],...allDistricts(state)],f.district)+'</select></label><label>Тематика<select name="category">'+opts([['','Все темы'],...categories],f.category)+'</select></label><button class="btn primary">Применить</button>'+action('Сбросить','reset-events',{style:'text'})+'</form>'+
 (tab==='recommended'?'<p class="hint">Подбор по возрасту, району, интересам, избранному и вашим записям.</p>':'')+
 '<p class="result-count">Событий найдено · '+found.length+'</p>'+
 (found.length?grid(found.map(ev=>eventCard(state,ev)).join('')):empty('Нет событий с такими параметрами','Попробуйте изменить фильтры.')));
}
export function eventPage(state,event){
 const s=getSpace(state,event.space);
 const account=user(state);
 const active=account?.bookings.find(b=>b.event===event.id&&!['Отменено','Завершено'].includes(b.status));
 const spots=available(state,event);
 const sponsor=state.partners.find(p=>p.id===event.sponsor);
 return link('Вся афиша','#events','text','left')+
 '<div class="detail-hero artwork">'+image(event.photo,event.name)+'<div>'+tag(event.category,'overlay')+'<h1>'+e(event.name)+'</h1><p>'+icon('calendar',18)+e(when(event.date))+' · '+e(s?.name)+'</p></div></div>'+
 '<div class="detail-layout section"><section class="panel"><h2>О событии</h2><p>'+e(event.description)+'</p><div class="chips">'+tag(ageLabel(event.age))+tag(event.duration+' мин')+tag(event.parent?'Вместе с родителем':'Самостоятельно')+'</div><div class="info-lines"><p>'+icon('pin')+'<a class="inline-link" href="#space/'+e(s?.id)+'">'+e(s?.name)+' · '+e(s?.address)+'</a></p><p>'+icon('user')+'Ведущий · '+e(event.teacher)+'</p></div>'+
 (event.exhibition?'<h3>Работы выставки</h3><div class="gallery-band compact">'+[event.photo,s?.art,'assets/color-art.webp'].map((path,i)=>'<div class="gallery-item">'+image(path,'Демонстрационная работа '+(i+1))+'</div>').join('')+'</div><p class="hint">Работы иллюстрируют концепцию «Мой первый музей».</p>':'')+
 (event.id==='x3'?archivePhoto():'')+(sponsor?'<a class="partner-row" href="#partner/'+e(sponsor.id)+'">'+icon('sparkle')+'<span>'+e(sponsor.name)+'<small>Потенциальный спонсор</small></span>'+icon('right',17)+'</a>':'')+'</section>'+
 '<section class="panel book-panel"><h2>'+(event.exhibition?'Посещение':'Запись')+'</h2><strong class="price">'+(event.price?cash(event.price):'Бесплатно')+'</strong><p>'+(event.exhibition?'Свободный вход':'Свободных мест · '+spots)+'</p>'+
 (event.exhibition?'':active?link('Посмотреть запись','#profile','primary','ticket'):action(spots?'Записаться':'Мест нет','booking',{value:event.id,glyph:'ticket',style:'primary',extra:spots?'':'disabled'}))+
 (event.exhibition?'':'<p class="hint">Демонстрационная запись · оплата на месте.</p>')+
 action(account?.looking.includes(event.id)?'Смотреть компанию':'Ищу компанию','company',{value:event.id,glyph:'friends',style:'soft'})+'</section></div>';
}
export function passport(state,ui){
 const visits=user(state)?.visits||{};
 const visited=state.spaces.filter(s=>visits[s.id]), pending=state.spaces.filter(s=>!visits[s.id]);
 const progress=Math.round(visited.length/Math.max(1,state.spaces.length)*100);
 const tabs=[['all','Все дворы'],['open','Открытые'],['closed','Не посещены'],['map','Карта открытий']];
 const target=ui.passportMode==='open'?visited:ui.passportMode==='closed'?pending:state.spaces;
 const collections=[...new Set(state.spaces.map(s=>s.collection))];
 const found=target.filter(s=>!ui.collection||s.collection===ui.collection);
 return {visited,html:heading('Мой Петербург','Паспорт исследователя','passport')+
 '<section class="passport-hero"><div><span class="eyebrow">МОЯ КОЛЛЕКЦИЯ</span><h2>Город в открытках</h2><p>Заглядывайте в творческие дворы и собирайте штампы.</p><div class="progress-meta"><strong>'+visited.length+' из '+state.spaces.length+' открыто</strong><span>'+progress+'%</span></div><progress value="'+progress+'" max="100">'+progress+'%</progress></div><div class="passport-illustration">'+image('assets/time-art.webp','Петербург на авторской открытке')+'<div class="postmark">'+icon('compass',33)+'</div></div></section>'+
 '<div class="toolbar passport-tools"><div class="segmented">'+tabs.map(([key,label])=>action(label,'passport-mode',{value:key,style:ui.passportMode===key?'chosen':''})).join('')+'</div>'+ (ui.passportMode==='map'?'':'<label class="select-only"><span class="sr-only">Коллекция</span><select data-control="collection">'+opts([['','Все коллекции'],...collections],ui.collection)+'</select></label>')+'</div>'+
 (ui.passportMode==='map'?visited.length?'<div class="map-panel" id="open-map" tabindex="0" aria-label="Карта открытых пространств"></div>':empty('Карта пока пуста','Отметьте первый двор, чтобы увидеть его на карте.',link('К карте','#map','soft')):
 found.length?grid(found.map(s=>'<button class="postcard '+(visits[s.id]?'opened':'locked')+(ui.newVisit===s.id?' reveal':'')+'" data-action="postcard" data-id="'+e(s.id)+'"><div class="postcard-photo">'+image(s.art,s.theme)+'<span class="stamp">'+icon(visits[s.id]?'check':'lock',23)+'</span></div><div class="postcard-caption"><span class="eyebrow">'+e(districtName(s.district))+'</span><h3>'+e(s.name)+'</h3><p>'+e(s.theme)+'</p><small>'+e(visits[s.id]?(visits[s.id].method==='manual'?'Отмечено вручную':'Подтверждено QR'):'Ещё не посещён')+'</small></div></button>').join('')):empty('Здесь пока пусто','Выберите другую коллекцию или откройте новый двор.'))+
 section('Достижения','','','', '<div class="achievements">'+[['Первое открытие',visited.length>=1],['Три двора',visited.length>=3],['Знакомство с искусством',visited.some(s=>s.id==='color'||s.id==='fairy')],['Исследователь Петербурга',!pending.length&&visited.length>0],['Путешествие по музеям',visited.some(s=>s.id==='time')]].map(([name,on])=>'<div class="achievement '+(on?'earned':'')+'">'+icon(on?'trophy':'lock',22)+'<strong>'+e(name)+'</strong><span>'+ (on?'Получено':'Ещё впереди')+'</span></div>').join('')+'</div>')};
}
export function personCard(person,account){
 const status=account?.requests[person.id];
 return '<article class="panel parent-card"><div class="parent-heading"><div class="avatar" style="background:'+person.color+'">'+person.initials+'</div><div><h3>'+person.name+'</h3><p>'+person.district+' · '+ageLabel(person.age)+'</p></div></div><p>'+e(person.bio)+'</p><div class="chips">'+tag(person.formats)+'</div>'+action(status==='accepted'?'Открыть переписку':'Посмотреть профиль',status==='accepted'?'chat':'person',{value:person.id,style:'soft'})+'</article>';
}
export function friendsPage(state,ui){
 const account=user(state);
 if(!account)return heading('С кем пойти?','Локальный сценарий знакомства для совершеннолетних родителей','friends')+empty('Войдите для знакомства','В профиле можно создать локальный аккаунт или открыть демопрофиль.',link('Перейти в профиль','#profile','primary'));
 const companyEvent=getEvent(state,ui.companyEvent||'e0');
 const listed=people.filter(p=>participants(companyEvent).includes(p.id)&&!account.blocked.includes(p.id));
 const incoming=people.filter(p=>account.requests[p.id]==='incoming'&&!account.blocked.includes(p.id));
 const other=people.filter(p=>['accepted','sent'].includes(account.requests[p.id])&&!account.blocked.includes(p.id));
 return heading('С кем пойти?','Демонстрационные анкеты взрослых. Профили детей не публикуются.','friends')+
 '<div class="panel friend-select"><label>Выберите событие<select data-control="company">'+opts([...state.events,...state.exhibitions].map(ev=>[ev.id,ev.name]),companyEvent?.id)+'</select></label>'+action(account.looking.includes(companyEvent?.id)?'Перестать искать':'Ищу компанию','looking',{value:companyEvent?.id,style:'primary',glyph:'friends'})+'</div>'+
 section('Ищут компанию на это событие','','','',listed.length?grid(listed.map(p=>personCard(p,account)).join('')):empty('Пока нет анкет'))+
 section('Входящие запросы','','','',incoming.length?grid(incoming.map(p=>'<article class="panel parent-card"><h3>'+p.name+'</h3><p>Приглашает познакомиться в локальном демосценарии.</p><div class="actions">'+action('Принять запрос','accept',{value:p.id,style:'primary'})+action('Отклонить','reject',{value:p.id})+'</div></article>').join('')):empty('Новых запросов нет'))+
 section('Мои знакомства','','','',other.length?grid(other.map(p=>'<article class="panel parent-card"><h3>'+p.name+'</h3><p>'+(account.requests[p.id]==='accepted'?'Знакомство принято':'Запрос отправлен')+'</p>'+(account.requests[p.id]==='accepted'?action('Открыть переписку','chat',{value:p.id,glyph:'chat'}):action('Демо · принять на другой стороне','simulate-accept',{value:p.id}))+'</article>').join('')):empty('Знакомства появятся после согласия'));
}
export function partnersPage(state){
 return heading('Партнёры и предложения','Примеры возможных сотрудничеств для демонстрации проекта','museum')+
 grid(state.partners.map(p=>'<article class="panel partner-card"><span class="section-mark">'+icon(p.type==='Музей'?'museum':'sparkle',22)+'</span>'+tag('Потенциальный партнёр')+'<h3>'+e(p.name)+'</h3><p>'+e(p.type)+'</p>'+link('Смотреть предложение','#partner/'+p.id,'soft')+'</article>').join(''));
}
export function partnerPage(state,p){
 const s=getSpace(state,p.space), ev=getEvent(state,p.event);
 return link('Все партнёры','#partners','text','left')+heading(p.name,p.type,'museum')+
 '<section class="panel">'+tag('Потенциальный партнёр')+'<h2>Предложение</h2><p>'+e(p.description)+'</p><p>Договор о сотрудничестве отсутствует. Предложение иллюстрирует возможности прототипа.</p>'+
 (s?'<p>Пространство · <a class="inline-link" href="#space/'+e(s.id)+'">'+e(s.name)+'</a></p>':'')+
 (ev?'<p>Событие · <a class="inline-link" href="#event/'+e(ev.id)+'">'+e(ev.name)+'</a></p>':'')+
 (p.promo?'<p>Тестовый промокод · <strong>'+e(p.promo)+'</strong></p>':'<p class="hint">Промокоды отсутствуют.</p>')+'</section>';
}
