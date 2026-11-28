const paths={
 logo:'<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-5a3 3 0 0 1 6 0v5M12 2v4M2 9l10-7 10 7"/><path d="M7 11h1m8 0h1"/>',
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5h1m4 0h1"/>',
 friends:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-4-12a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
 passport:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 16h6m-3-10 1 2.4 2.6.2-2 1.7.6 2.5-2.2-1.4-2.2 1.4.6-2.5-2-1.7 2.6-.2z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
 heart:'<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4l1.4 1.4L12 22l7.4-7.6 1.4-1.4a5.2 5.2 0 0 0 0-7.4Z"/>',
 coffee:'<path d="M3 8h15v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Zm15 1h1a3 3 0 1 1 0 6h-1M2 22h18M7 2v3m5-3v3"/>',
 sparkle:'<path d="M12 2c1.2 6.2 3.8 8.8 10 10-6.2 1.2-8.8 3.8-10 10C10.8 15.8 8.2 13.2 2 12c6.2-1.2 8.8-3.8 10-10Z"/>',
 right:'<path d="m9 18 6-6-6-6"/>', left:'<path d="m15 18-6-6 6-6"/>', down:'<path d="m6 9 6 6 6-6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 stroller:'<path d="M4 3h3l3 9h10l2-5h-9V3a4 4 0 0 1 4 4m-7 5-2 5h11"/><circle cx="9" cy="20" r="2"/><circle cx="18" cy="20" r="2"/>',
 baby:'<circle cx="12" cy="12" r="8"/><path d="M9 14q3 3 6 0M10 9h.01M14 9h.01m-3-5q5 2 2 4"/>',
 filter:'<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="17" r="2" fill="currentColor"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>', check:'<path d="m4 12 5 5L20 6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
 gallery:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-4 4 3 4-6 5 6"/>',
 admin:'<path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
 ticket:'<path d="M3 6h18v4a2 2 0 1 0 0 4v4H3v-4a2 2 0 1 0 0-4zM13 6v3m0 3v.01m0 3v3"/>',
 trophy:'<path d="M8 3h8v8a4 4 0 0 1-8 0zm0 2H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 3v5m-4 1h8"/>',
 museum:'<path d="m3 8 9-5 9 5zm2 3v7m5-7v7m4-7v7m5-7v7M3 21h18"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 bell:'<path d="M18 8a6 6 0 1 0-12 0c0 6-3 7-3 9h18c0-2-3-3-3-9m-8 12a2 2 0 0 0 4 0"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 flag:'<path d="M5 22V3m0 2c5-5 8 5 14 0v11c-5 5-9-5-14 0"/>',
 chat:'<path d="M21 11a8 8 0 0 1-8 8H5l-3 2 1.5-6A8 8 0 0 1 11 3h2a8 8 0 0 1 8 8Z"/>'
};
export const icon=(name,size=20)=>'<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.sparkle)+'</svg>';
export const e = value => String(value??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const cash = value => Number(value).toLocaleString('ru-RU')+' ₽';
export const ageLabel = age => age==='Любой возраст'||age==='До года'?age:age+' года';
export const when = value => {
 const date = new Date(value.slice(0,10)+'T12:00:00+03:00');
 return new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',timeZone:'Europe/Moscow'}).format(date).replace('.','')+' · '+value.slice(11,16);
};
export const opts=(values,selected='')=>values.map(item=>{
 const [value,label]=Array.isArray(item)?item:[item,item];
 return '<option value="'+e(value)+'" '+(value===selected?'selected':'')+'>'+e(label)+'</option>';
}).join('');
export const tag=(label,style='')=>'<span class="tag '+style+'">'+e(label)+'</span>';
export const action=(label,data,{style='soft',glyph='',value='',extra=''}={})=>'<button type="button" class="btn '+style+'" data-action="'+data+'" data-id="'+e(value)+'" '+extra+'>'+(glyph?icon(glyph,17):'')+e(label)+'</button>';
export const link=(label,href,style='ghost',glyph='')=>'<a class="btn '+style+'" href="'+e(href)+'">'+(glyph?icon(glyph,18):'')+e(label)+'</a>';
export const image=(path,alt='',cls='')=>{
 const safe=/^(assets\/[a-z0-9_.-]+|https:\/\/[^\s]+)$/i.test(path)?path:'assets/hero.webp';
 return '<img class="'+cls+'" src="'+e(safe)+'" alt="'+e(alt)+'" decoding="async">';
};
export const routeFor = space => 'https://yandex.ru/maps/?rtext=~'+space.lat+','+space.lng+'&rtt=pd';
