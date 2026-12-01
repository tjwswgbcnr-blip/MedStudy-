import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SUPABASE_URL = 'https://lszrxleqfudtltqrmalo.supabase.co';
const SUPABASE_KEY = 'sb_publishable_p-bGflfLXy7woa1s4OT41Q_P3oOIHYO';
const $=id=>document.getElementById(id), status=s=>{$('status').textContent=s};let db,user,editing=null;
const data=f=>Object.fromEntries(new FormData(f));
function check(r){if(r.error)throw r.error;return r.data}
function run(fn){return async e=>{e?.preventDefault();try{await fn(e)}catch(err){status('Помилка: '+err.message)}}}
async function connect(url,key){if(!key.startsWith('sb_publishable_'))throw Error('Потрібен саме publishable key');const u=new URL(url);if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co'))throw Error('Перевір адресу Supabase');db=createClient(u.origin,key);localStorage.setItem('medstudy-config',JSON.stringify({url:u.origin,key}));$('setup').hidden=true;const s=check(await db.auth.getSession());await show(s.session?.user);db.auth.onAuthStateChange((event,session)=>{setTimeout(()=>show(session?.user).catch(e=>status(e.message)),0)});}
async function show(u){user=u;$('auth').hidden=!!u;$('app').hidden=!u;if(!u){$('noteList').replaceChildren();$('taskList').replaceChildren();$('note').reset();$('task').reset();$('profileForm').reset();editing=null;$('cancel').hidden=true;document.body.classList.remove('light');return}await Promise.all([notes(),tasks(),profile()]);}
$('config').onsubmit=run(async()=>{const {url,key}=data($('config'));await connect(url.trim(),key.trim());status('Підключення налаштовано')});
$('login').onsubmit=run(async e=>{const {email,password}=data($('login'));const signup=e.submitter?.value==='signup';const r=check(await (signup?db.auth.signUp({email,password}):db.auth.signInWithPassword({email,password})));$('login').reset();status(r.session?'Вхід успішний':'Перевір пошту для підтвердження акаунта');});
function button(label,fn){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;b.onclick=run(fn);return b}
function article(title,body){const a=document.createElement('article'),h=document.createElement('strong'),p=document.createElement('p');h.textContent=title;p.textContent=body;a.append(h,p);return a}
async function notes(){const rows=check(await db.from('notes').select('*').eq('user_id',user.id).order('created_at',{ascending:false}));$('noteList').replaceChildren();for(const n of rows){const a=article(n.title,[n.subject,n.content].filter(Boolean).join('\n'));a.append(button('Редагувати',()=>{editing=n.id;for(const k of ['title','subject','content'])$('note').elements[k].value=n[k]??'';$('cancel').hidden=false}),button('Видалити',async()=>{if(confirm('Видалити конспект?')){check(await db.from('notes').delete().eq('id',n.id).eq('user_id',user.id));await notes()}}));$('noteList').append(a)}}
$('cancel').onclick=()=>{editing=null;$('note').reset();$('cancel').hidden=true};$('note').onsubmit=run(async()=>{const v=data($('note'));check(await(editing?db.from('notes').update(v).eq('id',editing).eq('user_id',user.id):db.from('notes').insert({...v,user_id:user.id})));$('cancel').click();await notes();status('Конспект збережено')});
async function tasks(){const rows=check(await db.from('tasks').select('*').eq('user_id',user.id));$('taskList').replaceChildren();for(const t of rows){const a=article(t.title,t.completed?'Виконано':'Не виконано');a.append(button(t.completed?'Повернути':'Виконано',async()=>{check(await db.from('tasks').update({completed:!t.completed}).eq('id',t.id).eq('user_id',user.id));await tasks()}),button('Видалити',async()=>{if(confirm('Видалити завдання?')){check(await db.from('tasks').delete().eq('id',t.id).eq('user_id',user.id));await tasks()}}));$('taskList').append(a)}}
$('task').onsubmit=run(async()=>{check(await db.from('tasks').insert({...data($('task')),user_id:user.id}));$('task').reset();await tasks();status('Завдання збережено')});
async function profile(){const p=check(await db.from('profiles').select('*').eq('user_id',user.id).maybeSingle());$('profileForm').elements.name.value=p?.name??'';$('profileForm').elements.theme.value=p?.theme==='light'?'light':'dark';document.body.classList.toggle('light',p?.theme==='light')}
$('profileForm').onsubmit=run(async()=>{check(await db.from('profiles').upsert({...data($('profileForm')),user_id:user.id}));await profile();status('Профіль збережено')});$('logout').onclick=run(async()=>{check(await db.auth.signOut());await show(null);status('Вихід виконано')});document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>['notes','tasks','profile'].forEach(t=>$(t).hidden=t!==b.dataset.tab));
const SUPABASE_URL = 'https://lszrxleqfudtltqrmalo.supabase.co';
const SUPABASE_KEY = 'sb_publishable_p-bGflfLXy7woa1s4OT41Q_P3oOIHYO';
try {
  await connect(SUPABASE_URL, SUPABASE_KEY);
} catch (e) {
  status(e.message);
  $('setup').hidden = false;
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .catch(() => {});
}