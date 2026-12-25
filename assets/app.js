'use strict';
const SITE_ROOT = new URL('../', document.currentScript.src);
const EMAIL='info@abbipharm.ru';
const qs=(s,c=document)=>c.querySelector(s), qsa=(s,c=document)=>[...c.querySelectorAll(s)];
const catalog=window.ABBIPHARM_CATALOG;
const validIds=new Set(Object.keys(catalog));
let cart={};
try{const saved=JSON.parse(localStorage.getItem('abbipharm-cart-v1')||'{}');Object.entries(saved).forEach(([id,n])=>{if(validIds.has(id)&&Number.isInteger(n)&&n>0)cart[id]=Math.min(n,99999)})}catch{}
function save(){try{localStorage.setItem('abbipharm-cart-v1',JSON.stringify(cart))}catch{};qs('#cart-count').textContent=Object.values(cart).reduce((a,b)=>a+b,0);qsa('[data-add]').forEach(b=>b.textContent=cart[b.dataset.add]?'Добавить ещё':'В корзину запроса')}
function toast(message){const t=qs('.toast');t.textContent=message;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2300)}
function showDialog(d){if(!d.open)d.showModal()}
function renderCart(){
 const items=qs('#cart-items');items.replaceChildren();
 const ids=Object.keys(cart);qs('#cart-form').hidden=!ids.length;
 if(!ids.length){const div=document.createElement('div');div.className='cart-empty';div.innerHTML='<p>В корзине пока нет продукции.</p><a class="btn outline">Перейти в каталог</a>';div.querySelector('a').href = new URL('products/', SITE_ROOT).href;items.append(div);return}
 ids.forEach(id=>{const row=document.createElement('div');row.className='cart-item';
 const title=document.createElement('strong');title.textContent=catalog[id];row.append(title);
 const label=document.createElement('label');label.textContent='Количество';const input=document.createElement('input');input.type='number';input.min='1';input.max='99999';input.value=cart[id];input.setAttribute('aria-label','Количество: '+catalog[id]);label.append(input);row.append(label);
 input.addEventListener('change',()=>{cart[id]=Math.max(1,Math.min(99999,Math.floor(Number(input.value)||1)));input.value=cart[id];save()});
 const remove=document.createElement('button');remove.type='button';remove.textContent='Удалить';remove.addEventListener('click',()=>{delete cart[id];save();renderCart()});row.append(remove);items.append(row)})
}
qsa('[data-add]').forEach(b=>b.onclick=()=>{const id=b.dataset.add;cart[id]=Math.min((cart[id]||0)+1,99999);save();toast(catalog[id]+' — добавлено в корзину');b.textContent=cart[id]?'Добавить ещё':'В корзину запроса'});
qsa('[data-cart-open]').forEach(b=>b.onclick=()=>{renderCart();showDialog(qs('#cart-dialog'))});
qsa('[data-request]').forEach(b=>b.onclick=()=>{const d=qs('#request-dialog'),f=qs('form',d);f.elements.topic.value=b.dataset.request||'';qs('.form-result',f).hidden=true;showDialog(d)});
qsa('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
qsa('dialog').forEach(d=>d.addEventListener('click',ev=>{if(ev.target===d){const r=d.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()}}));
qsa('.request-form').forEach(f=>f.addEventListener('submit',ev=>{ev.preventDefault();const fd=new FormData(f),topic=String(fd.get('topic')).trim();let body='Имя: '+fd.get('name')+'\nКомпания: '+(fd.get('company')||'Не указана')+'\nКонтакт: '+fd.get('contact')+'\nТема: '+topic+'\nКомментарий: '+(fd.get('message')||'—');
 if(f.dataset.kind==='cart')body+='\n\nПозиции для расчёта:\n'+Object.keys(cart).map(id=>catalog[id]+' — '+cart[id]+' (ед. уточнить)').join('\n');
 const result=qs('.form-result',f);result.hidden=false;result.replaceChildren();
 const msg=document.createElement('p');msg.textContent='Письмо подготовлено. Проверьте данные в почтовом приложении и отправьте его на '+EMAIL+'. Если приложение не открылось, скопируйте текст ниже.';result.append(msg);
 const b=document.createElement('button');b.type='button';b.className='btn outline';b.textContent='Скопировать текст письма';b.onclick=async()=>{try{await navigator.clipboard.writeText(body);b.textContent='Скопировано'}catch{const t=document.createElement('textarea');t.value=body;result.append(t);t.select()}};result.append(b);
 location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent(topic)+'&body='+encodeURIComponent(body);
}));
const menu=qs('.menu-toggle');menu.onclick=()=>{const nav=qs('.navbar nav');const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')};
let cat='all';const search=qs('#product-search');
function filter(){let count=0;const query=(search?.value||'').trim().toLowerCase();qsa('.product-card').forEach(p=>{const show=(cat==='all'||p.dataset.category===cat)&&p.dataset.search.toLowerCase().includes(query);p.hidden=!show;count+=Number(show)});qs('#catalog-count').textContent='Найдено: '+count;qs('#no-products').hidden=count!==0}
qsa('[data-filter]').forEach(b=>b.onclick=()=>{cat=b.dataset.filter;qsa('[data-filter]').forEach(t=>{t.classList.toggle('active',t===b);t.setAttribute('aria-pressed',String(t===b))});filter()});
if(search)search.addEventListener('input',filter);
const reset=qs('[data-reset-filter]');if(reset) reset.onclick=()=>{cat='all';if(search) search.value='';qsa('[data-filter]').forEach(t=>{const on=t.dataset.filter==='all';t.classList.toggle('active',on);t.setAttribute('aria-pressed',String(on))});filter();search?.focus()};
qsa('.navbar nav a').forEach(a=>a.addEventListener('click',()=>{qs('.navbar nav').classList.remove('open');menu.setAttribute('aria-expanded','false')}));
save();
