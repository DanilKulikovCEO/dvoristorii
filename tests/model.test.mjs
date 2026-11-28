import test from 'node:test';
import assert from 'node:assert/strict';
import {createState, spaces, events, matchesSpace, reserve, cancel, available, accept, send, openVisit, recommendations} from '../dist/model.mjs';
test('фильтр удобств и даты', () => {
 const state = createState();
 const found = spaces.filter(s => matchesSpace(s, {amenities:['changing'], today:true}, state.events));
 assert.ok(found.length && found.length < spaces.length);
 assert.ok(found.every(s => s.amenities.includes('changing')));
});
test('запись, лимит мест, отмена и повторная запись', () => {
 const state = createState(), event = events[0];
 assert.equal(reserve(state,event.id,event.seats + 1),false);
 const booking = reserve(state,event.id,2);
 assert.equal(booking.status,'Забронировано');
 assert.equal(available(state,event),event.seats-2);
 assert.equal(reserve(state,event.id,1),false);
 assert.ok(cancel(state,booking.id));
 assert.equal(available(state,event),event.seats);
 assert.ok(reserve(state,event.id,1));
});
test('знакомство и блокировка', () => {
 const state = createState();
 assert.equal(send(state,'lena','Привет'),false);
 assert.ok(accept(state,'lena'));
 assert.ok(send(state,'lena','Привет'));
 state.accounts[state.session].blocked.push('lena');
 assert.equal(send(state,'lena','Проверка'),false);
});
test('паспорт учитывает ручные отметки один раз', () => {
 const state = createState();
 assert.ok(openVisit(state,'sea'));
 assert.equal(openVisit(state,'sea'),false);
 assert.equal(state.accounts[state.session].visits.sea.method,'manual');
});
test('рекомендации учитывают район, возраст и формат', () => {
 const state = createState();
 const profile = state.accounts[state.session].profile;
 Object.assign(profile,{district:'Приморский',age:'1–3',formats:['Лепка']});
 assert.equal(recommendations(state)[0].space,'forest');
 assert.equal(recommendations(state)[0].category,'Лепка');
});
