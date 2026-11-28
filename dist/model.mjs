export const amenities = {changing:'Пеленальная',mother:'Комната матери и ребёнка',feeding:'Место для кормления',coffee:'Кофейня',stroller:'Парковка колясок',stepfree:'Вход с коляской'};
export const ages = ['До года','1–3','3–5'];
export const categories = ['Сенсорное творчество','Рисование','Лепка','Игры с цветом и фактурами','Совместные картины','Творческие истории','Музейные мероприятия','Тематические выставки'];
export const spaces = [
 ['sea','Морские истории','Василеостровский','Кожевенная линия, 34',59.9274,30.2388,'Море и путешествия','В мастерской у залива малыши знакомятся с цветами воды, делают бумажные парусники и рисуют собственные карты путешествий.','Латте у причала','#d5e9e7','Белые паруса','10:00–20:00','sea|changing,mother,feeding,coffee,stroller,stepfree','Анна Миронова'],
 ['fairy','Сказочный Петербург','Петроградский','Большая Пушкарская, 21',59.9591,30.3013,'Городские сказки','Под крышами живут бумажные птицы, а по ночам лунный фонарщик зажигает окна. Здесь придумывают свои сказки и делают персонажей из бумаги.','Лунный фонарь','#eadffc','Крыши в сумерках','10:00–19:00','fairy|changing,coffee,stroller,stepfree','Вера Белова'],
 ['color','Город цвета','Московский','Московский проспект, 73',59.9099,30.3189,'Современная живопись','Мастерская для первого знакомства с современной живописью. Здесь можно смешивать краски, строить коллажи и создавать общие картины.','Тёплый оттенок','#fce1d4','Цвет без границ','09:30–19:30','color|coffee,stroller,stepfree,feeding','Лида Орлова'],
 ['time','Петербург во времени','Центральный','Караванная улица, 12',59.9348,30.3408,'История Петербурга','Узнаваемые силуэты мостов, набережных и дворов помогают детям и взрослым увидеть знакомые улицы по-новому.','Кофе на Караванной','#f2e2cb','Петербург тогда и сейчас','11:00–20:00','time|changing,mother,coffee,feeding','Марк Соколов'],
 ['forest','Лес фантазий','Приморский','Мебельная улица, 19',59.9913,30.2278,'Природа и фактуры','Шишки, мягкий мох и следы лесных зверей становятся поводом для сенсорных игр и маленьких скульптур.','Под сосной','#dce9cd','Лесные следы','09:00–18:00','forest|changing,mother,feeding,coffee,stroller,stepfree','Соня Лескова']
].map(([id,name,district,address,lat,lng,theme,description,cafe,color,exhibit,hours,keys,artist])=>({id,name,district,address,lat,lng,theme,description,cafe,color,exhibit,hours,amenities:keys.split('|')[1].split(','),artist,photo:'assets/'+id+'.webp',art:'assets/'+id+'-art.webp',operator:'ООО «'+cafe+'» · демо',model:'Фиксированная аренда',rent:0,share:0,collection:id==='sea'||id==='time'?'У воды':'Дворы и мастерские'}));
const dateFormat = new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'});
export const today = (offset=0) => dateFormat.format(new Date(Date.now()+offset*86400000));
const slot = (day,time) => today(day)+'T'+time;
const eventRows = [
 ['Океан на ладошке',0,0,1,950,6,0,'10:30',40],
 ['Пальчиковые краски',2,3,1,1100,8,1,'11:00',45],
 ['Лесные находки',4,2,1,850,5,2,'10:00',35],
 ['Фонарщик и луна',1,5,2,1200,7,3,'16:00',50],
 ['Мосты в миниатюре',3,6,2,1400,8,4,'12:00',60],
 ['Кораблик из глины',0,2,2,1250,5,5,'12:00',45],
 ['Воздушные узоры',1,1,1,900,6,6,'10:30',35],
 ['Один двор, одна картина',2,4,2,1350,8,7,'15:00',50],
 ['Мягкий лес',4,0,0,700,4,0,'12:30',25],
 ['Арки и окна',3,1,1,1000,6,8,'11:00',40],
 ['Первые следы',0,3,0,750,3,9,'10:00',25],
 ['Палитра ноября',2,1,1,990,6,10,'12:00',45]
];
const descriptions = ['Смешаем оттенки, изучим мягкие и шероховатые материалы и заберём домой маленькую работу.','Попробуем новые инструменты, поиграем с формами и сделаем работу, которую можно забрать домой.','Вместе исследуем фактуры природных материалов и создадим свой маленький объект.'];
export const events = eventRows.map(([name,loc,cat,age,price,seats,day,time,duration],i)=>({id:'e'+i,name,space:spaces[loc].id,category:categories[cat],age:ages[age],price,seats,date:slot(day,time),duration,teacher:spaces[loc].artist,parent:true,description:descriptions[i%3],photo:spaces[loc].art,sponsor:i===1?'leonardo':null}));
export const exhibitions = spaces.map((s,i)=>({id:'x'+i,name:s.exhibit,space:s.id,category:categories[7],age:'Любой возраст',price:0,seats:0,date:slot(i,'13:00'),duration:30,teacher:s.artist,parent:true,description:i===3?'Что сохранилось на петербургских набережных за три века? Сравните виды города на авторских открытках и соберите свой маршрут по мостам.':'Подборка демонстрационных работ для программы «Мой первый музей». Рассмотрите формы, цвет и материалы в каждой композиции.',photo:s.art,sponsor:i===3?'museum':null,exhibition:true}));
export const people = [
 {id:'lena',name:'Елена',initials:'ЕЛ',color:'#f5d9c8',district:'Василеостровский',age:'1–3',bio:'Люблю прогулки у воды, тёплые кофейни и рисовать вместе.',interests:'Рисование, прогулки',formats:'Мастер-классы, выставки',time:'По выходным утром'},
 {id:'misha',name:'Михаил',initials:'МИ',color:'#d9ede5',district:'Петроградский',age:'3–5',bio:'Собираем открытки и ищем интересные городские истории.',interests:'История, книги',formats:'Музейные встречи',time:'После 15:00'},
 {id:'olya',name:'Ольга',initials:'ОЛ',color:'#e7dff8',district:'Приморский',age:'До года',bio:'Ищу компанию для прогулок с коляской и сенсорных занятий.',interests:'Природа, кофе',formats:'Сенсорное творчество',time:'По будням утром'}
];
export const participants = event => event?.id==='e0' ? ['lena','olya'] : event?.id==='x3' ? ['lena','misha'] : ['e4','e8','x0'].includes(event?.id) ? ['misha','olya'] : ['olya','lena'];
export const partners = [
 ['museum','Государственный музей истории Санкт-Петербурга','Музей','Возможная совместная программа «Музей приходит во двор».','time','x3',''],
 ['leonardo','Леонардо','Творческие материалы','Идея партнёрства с поставщиком материалов для мастер-классов.','color','e1',''],
 ['voton','ВотОнЯ','Детский магазин','Идея подборки товаров для семейных прогулок.','sea','',''],
 ['ozerki','Озерки','Аптека','Идея информационных материалов об удобствах для семей.','forest','',''],
 ['book','Буквоед','Книжный магазин','Идея тематической подборки книг о Петербурге.','fairy','',''],
 ['taste','ВкусВилл','Поставщик для кафе','Идея поставок продуктов для семейного меню.','sea','',''],
 ['artist','Студия «Поля»','Художники','Вымышленная студия городских иллюстраторов.','time','','DVOR-DEMO'],
 ['developer','Квартал «Линия»','Застройщик','Вымышленный проект размещения мастерской в жилом квартале.','sea','','']
].map(([id,name,type,description,space,event,promo])=>({id,name,type,description,space,event,promo}));
export const packageProduct = {id:'pack',name:'Три творческих занятия',price:2490,lessons:3};
export const bookingStatuses=['Забронировано','Ожидает оплаты','Оплачено','Отменено','Завершено'];
export const createAccount = (name='Анна') => ({profile:{name,district:'Василеостровский',age:'1–3',interests:'Рисование, прогулки',formats:['Сенсорное творчество'],bio:'',meeting:'',visible:true,notifications:true},bookings:[],favorites:[],visits:{},looking:[],requests:{lena:'incoming'},blocked:[],messages:{}});
export const createState = () => ({spaces:structuredClone(spaces),events:structuredClone(events),exhibitions:structuredClone(exhibitions),partners:structuredClone(partners),accounts:{demo:createAccount()},session:'demo',admin:false,reports:[],views:{},interest:{},sponsorRevenue:0,sponsorSavings:0});
export const user = state => state.accounts[state.session];
export const getSpace = (state,id) => state.spaces.find(space=>space.id===id);
export const getEvent = (state,id) => [...state.events,...state.exhibitions].find(event=>event.id===id);
export function matchesSpace(space,filter,allEvents,allExhibitions=exhibitions) {
 const workshops = allEvents.filter(event=>event.space===space.id);
 const shows = allExhibitions.filter(event=>event.space===space.id);
 return (!filter.district || space.district===filter.district)
  && (!filter.age || workshops.some(event=>event.age===filter.age))
  && (filter.amenities||[]).every(item=>space.amenities.includes(item))
  && (!filter.today || [...workshops,...shows].some(event=>event.date.startsWith(today())))
  && (!filter.workshop || workshops.some(event=>!filter.profileAge || event.age===filter.profileAge))
  && (!filter.exhibition || shows.length>0);
}
export function matchEvent(event,filter,state) {
 return (!filter.age || [filter.age,'Любой возраст'].includes(event.age))
  && (!filter.district || getSpace(state,event.space)?.district===filter.district)
  && (!filter.price || event.price<=Number(filter.price))
  && (!filter.date || event.date.startsWith(filter.date))
  && (!filter.category || event.category===filter.category);
}
export function available(state,event) {
 const booked=Object.values(state.accounts).flatMap(account=>account.bookings).filter(b=>b.event===event.id && b.status!=='Отменено');
 return Math.max(0,event.seats-booked.reduce((sum,b)=>sum+b.quantity,0));
}
export function reserve(state,id,quantity) {
 const account=user(state);
 const event=state.events.find(item=>item.id===id);
 if(!account || !Number.isSafeInteger(quantity) || quantity<1 || (id==='pack' && quantity!==1)) return false;
 if(id!=='pack' && (!event || event.date.slice(0,10)<today() || quantity>available(state,event))) return false;
 if(account.bookings.some(b=>b.event===id && !['Отменено','Завершено'].includes(b.status))) return false;
 const booking={id:crypto.randomUUID(),event:id,title:event?.name||packageProduct.name,price:event?.price??packageProduct.price,quantity,status:'Забронировано',payment:'Оплата на месте',created:new Date().toISOString()};
 account.bookings.push(booking);
 return booking;
}
export function cancel(state,id) {
 const booking=user(state)?.bookings.find(b=>b.id===id);
 if(!booking || !['Забронировано','Ожидает оплаты'].includes(booking.status)) return false;
 booking.status='Отменено';
 return true;
}
export function accept(state,id) {
 const account=user(state);
 if(!account || account.blocked.includes(id) || !['incoming','sent'].includes(account.requests[id])) return false;
 account.requests[id]='accepted';
 return true;
}
export function send(state,id,message) {
 const account=user(state);
 if(!account || account.blocked.includes(id) || account.requests[id]!=='accepted' || !message.trim()) return false;
 (account.messages[id]??=[]).push({text:message.trim().slice(0,500),at:new Date().toISOString()});
 return true;
}
export function openVisit(state,id) {
 const account=user(state);
 if(!account || !getSpace(state,id) || account.visits[id]) return false;
 account.visits[id]={date:new Date().toISOString(),method:'manual'};
 return true;
}
export function recommendations(state) {
 const account=user(state);
 const p=account?.profile;
 const booked=(account?.bookings||[]).filter(b=>b.status!=='Отменено');
 const preferred=booked.map(b=>getEvent(state,b.event)?.category);
 const score=event=>{
   const space=getSpace(state,event.space);
   return (space?.district===p?.district?5:0)
    +(p?.formats.includes(event.category)?3:0)
    +(account?.favorites.includes(event.space)?2:0)
    +(p?.interests.toLowerCase().includes(event.category.toLowerCase())?2:0)
    +(preferred.includes(event.category)?1:0)
    +(account?.visits[event.space]?1:0);
 };
 return state.events.filter(e=>(!p||e.age===p.age)&&e.date.slice(0,10)>=today()).sort((a,b)=>score(b)-score(a)||a.date.localeCompare(b.date));
}
