/* habitcore: Excel Tracker — Excel formulasining aynan nusxasi (18 qator). Alohida modul, mavjud saytga tegmaydi. */
(function(){const KEY='habitcore_excel',$=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0'),r1=x=>Math.round(x*100)/100;
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),add=(s,n)=>{const[a,b,c]=s.split('-').map(Number);return ymd(new Date(a,b-1,c+n))},TODAY=ymd(new Date());
const tm=v=>{if(!v||!/^\d+:\d+/.test(v))return null;const[h,m]=v.split(':').map(Number);return{h,m}};
const num=v=>{const n=parseFloat(v);return isNaN(n)?null:n};
/* t: time | yn | num | choice | fizzy | sport | books | minutes ; k = koeffitsiyent (yoki yn uchun ball), max = chegara */
const H=[
{id:'wake',n:'Wake Up',t:'time',max:15,hint:'turgan vaqt: 07:00 = 10 ball, har daqiqa ±0.1'},
{id:'bed',n:'Make Bed',t:'yn',k:1,max:1},
{id:'teeth',n:'Wash Teeth',t:'num',k:2,max:6,u:'marta'},
{id:'water',n:'Drink Water',t:'yn',k:1,max:1},
{id:'bf',n:'Breakfast',t:'choice',max:6,hint:'FULL = 6, LIGHT = 3'},
{id:'books',n:'Books',t:'books',k:.3,max:10,u:'bet',hint:'bet×0.3 + daqiqa×0.04'},
{id:'mins',n:'└ Minutes',t:'minutes',max:0,u:'daqiqa',hint:'Books ichida hisoblanadi'},
{id:'par',n:'Call Parents',t:'yn',k:2,max:2},
{id:'fizzy',n:"Don't Fizzy",t:'fizzy',max:3,hint:'0 ta = +3, 1 ta = −5, 2+ = −10 (bo\'sh = 0)'},
{id:'learn',n:'Learn Info',t:'num',k:.1,max:10,u:'daqiqa'},
{id:'sleep',n:'Late Sleep',t:'time',max:4,hint:'uxlagan vaqt (Excel qoidasi): 01:00 gacha = 4 ball, keyin −0.1/daqiqa'},
{id:'gram',n:'Grammar',t:'num',k:.15,max:10,u:'daqiqa'},
{id:'words',n:'New Words',t:'num',k:.4,max:8,u:"so'z"},
{id:'sport',n:'Sport',t:'sport',k:.2,max:10,u:'daqiqa',hint:'0 = −1 ball'},
{id:'quo',n:'Quotes',t:'num',k:.4,max:10,u:'ta'},
{id:'work',n:'Work',t:'num',k:.05,max:15,u:'pul'},
{id:'ret',n:'Return Words',t:'num',k:.1,max:15,u:"so'z"},
{id:'lib',n:'Library Time',t:'num',k:.1,max:10,u:'daqiqa'}];
const TIERS=[[13,5],[9,4],[5,3]]; /* 80%+ odatlar soni -> bonus ball */
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}S=S||{};S.logs=S.logs||{};S.cfg=S.cfg||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert("Saqlab bo'lmadi: "+e.message)}};
const cf=h=>({k:h.k,max:h.max,...(S.cfg[h.id]||{})}),L=d=>S.logs[d]||{};
function pts(h,l){const c=cf(h),v=l[h.id];switch(h.t){
case'time':{const t=tm(v);if(!t)return 0;if(h.id=='wake')return Math.max(0,Math.min(c.max,10+((7-t.h)*60-t.m)*.1));return Math.max(0,4-Math.max(0,(t.h-1)*60+t.m)*.1)}
case'yn':return v?c.k:0;
case'num':{const n=num(v);return n===null?0:Math.min(c.max,n*c.k)}
case'choice':return v=='FULL'?6:v=='LIGHT'?3:0;
case'books':{const n=num(v);if(n===null)return 0;return Math.min(c.max,n*c.k+(num(l.mins)!==null?num(l.mins)*.04:0))}
case'fizzy':{const n=num(v);return n===null?0:n===0?3:n===1?-5:-10}
case'sport':{const n=num(v);return n===null?0:n===0?-1:Math.min(c.max,n*c.k)}
default:return 0}}
function calc(d){const l=L(d);let base=0,cnt=0;const p={};H.forEach(h=>{const x=p[h.id]=pts(h,l);base+=x;if(h.id!='fizzy'&&h.id!='mins'&&x>=.8*cf(h).max-1e-9&&cf(h).max>0)cnt++});
const b=(TIERS.find(t=>cnt>=t[0])||[0,0])[1];return{p,base:r1(base),cnt,bonus:b,total:r1(base+b)}}
let day=TODAY,ch=[];
const inp=h=>{const v=L(day)[h.id]??'',a=`data-id="${h.id}"`,s='style="width:100%"';
switch(h.t){case'time':return`<input type="time" ${a} value="${v}" ${s}>`;
case'yn':return`<input type="checkbox" ${a} ${v?'checked':''} style="width:20px;height:20px">`;
case'choice':return`<select ${a} ${s} class="custom-select"><option value="">—</option><option ${v=='LIGHT'?'selected':''}>LIGHT</option><option ${v=='FULL'?'selected':''}>FULL</option></select>`;
default:return`<input type="number" step="any" ${a} value="${v}" placeholder="${h.u||''}" ${s}>`}};
function render(){const el=$('#excelView');if(!el)return;const c=calc(day);
el.innerHTML=`<div class="glass-card" style="padding:1.2rem;margin-bottom:1rem"><div style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><h3 style="margin-right:auto">Excel Tracker (kunlik hisob)</h3>
<button class="btn-secondary-sm" id="xPrev">◀</button><input type="date" id="xDate" value="${day}" max="${TODAY}"><button class="btn-secondary-sm" id="xNext">▶</button></div>
<div style="display:flex;gap:2rem;margin-top:1rem;flex-wrap:wrap"><div><div style="opacity:.6;font-size:.8rem">BASE SCORE</div><b id="xB" style="font-size:1.6rem">${c.base}</b></div><div><div style="opacity:.6;font-size:.8rem">BONUS (<span id="xC">${c.cnt}</span> ta 80%+)</div><b id="xBo" style="font-size:1.6rem;color:var(--amber)">+${c.bonus}</b></div><div><div style="opacity:.6;font-size:.8rem">TOTAL</div><b id="xT" style="font-size:2.2rem;color:var(--emerald)">${c.total}</b></div></div></div>
<div class="glass-card" style="padding:1.2rem;margin-bottom:1rem"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:.4rem 1.5rem">${H.map(h=>`<div style="display:grid;grid-template-columns:1.1fr 1fr 60px;gap:.5rem;align-items:center;padding:.35rem 0;border-bottom:1px solid var(--border-color)" title="${h.hint||''}"><span>${h.n}${h.hint?`<br><small style="opacity:.5">${h.hint}</small>`:''}</span><span>${inp(h)}</span><b id="xs-${h.id}" style="text-align:right;color:${c.p[h.id]<0?'var(--rose)':'var(--emerald)'}">${r1(c.p[h.id])}</b></div>`).join('')}</div>
<p style="opacity:.55;font-size:.8rem;margin-top:.8rem">Bonus: 80%+ odat 5-8 ta = +3, 9-12 = +4, 13+ = +5 (Don't Fizzy va Minutes sanalmaydi). Ma'lumot avtomatik saqlanadi.</p></div>
<div class="glass-card" style="padding:1.2rem;margin-bottom:1rem"><h3>Statistika</h3><div id="xStats"></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:1rem;margin-top:1rem"><div><canvas id="xc1"></canvas></div><div><canvas id="xc2"></canvas></div></div></div>
<details class="glass-card" style="padding:1.2rem"><summary style="cursor:pointer"><b>Koeffitsiyentlarni o'zgartirish</b></summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:.5rem 1.5rem;margin-top:.8rem">${H.filter(h=>['yn','num','books','sport'].includes(h.t)).map(h=>{const q=cf(h);return`<div style="display:flex;gap:.4rem;align-items:center"><span style="flex:1">${h.n}</span><label style="font-size:.7rem">k<input type="number" step="any" min="0" data-cf="${h.id}" data-p="k" value="${q.k}" style="width:70px"></label><label style="font-size:.7rem">maks<input type="number" step="any" min="0" data-cf="${h.id}" data-p="max" value="${q.max}" style="width:70px"></label></div>`}).join('')}</div>
<div style="margin-top:.8rem;display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn-secondary-sm" id="xRes">Standartga qaytarish</button><button class="btn-secondary-sm" id="xExp">Export JSON</button><label class="btn-secondary-sm" style="cursor:pointer">Import JSON<input type="file" id="xImp" accept=".json" style="display:none"></label></div></details>`;stats()}
function refresh(){const c=calc(day);H.forEach(h=>{const e=$('#xs-'+h.id);if(e){e.textContent=r1(c.p[h.id]);e.style.color=c.p[h.id]<0?'var(--rose)':'var(--emerald)'}});$('#xB').textContent=c.base;$('#xC').textContent=c.cnt;$('#xBo').textContent='+'+c.bonus;$('#xT').textContent=c.total;stats()}
function stats(){const ds=Object.keys(S.logs).filter(d=>Object.keys(S.logs[d]).length).sort(),v=ds.map(d=>calc(d).total),box=$('#xStats');if(!box)return;
if(!ds.length){box.innerHTML='<div style="opacity:.6">Hali ma\'lumot yo\'q. Yuqoridagi maydonlarni to\'ldiring.</div>';ch.forEach(c=>c.destroy());ch=[];return}
const mx=Math.max(...v),nz=v.filter(x=>x>0),box2=(a,b)=>`<div style="background:var(--bg-main);border:1px solid var(--border-color);border-radius:10px;padding:.6rem .9rem"><div style="opacity:.6;font-size:.75rem">${a}</div><b>${b}</b></div>`;
box.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.6rem">${box2("O'rtacha",r1(v.reduce((a,b)=>a+b,0)/v.length))}${box2('Eng yuqori',mx+' ('+ds[v.indexOf(mx)].slice(5)+')')}${box2("Eng past (0 dan katta)",nz.length?Math.min(...nz):'—')}${box2('Kunlar',ds.length)}${box2('Jami',r1(v.reduce((a,b)=>a+b,0)))}</div>`;
if(!window.Chart)return;ch.forEach(c=>c.destroy());const d30=Array.from({length:30},(_,i)=>add(TODAY,i-29)),wk=Array.from({length:8},(_,i)=>{const dt=add(TODAY,-7*(7-i)),[a,b,c]=dt.split('-').map(Number),k=(new Date(a,b-1,c).getDay()+6)%7;return add(dt,-k)});
const o={plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}};
ch=[new Chart($('#xc1'),{type:'line',data:{labels:d30.map(d=>d.slice(5)),datasets:[{label:'Kunlik',data:d30.map(d=>calc(d).total),borderColor:'#10B981',tension:.3,fill:true,backgroundColor:'rgba(16,185,129,.12)'}]},options:o}),
new Chart($('#xc2'),{type:'bar',data:{labels:wk.map(d=>d.slice(5)),datasets:[{label:'Haftalik',data:wk.map(w=>Array.from({length:7},(_,i)=>calc(add(w,i)).total).reduce((a,b)=>a+b,0)),backgroundColor:'#3B82F6'}]},options:o})]}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.id){const l=S.logs[day]=S.logs[day]||{};l[t.dataset.id]=t.type=='checkbox'?t.checked:t.value;if(l[t.dataset.id]===''||l[t.dataset.id]===false)delete l[t.dataset.id];save();refresh()}
else if(t.dataset.cf){const n=parseFloat(t.value);if(isNaN(n)||n<0){t.style.borderColor='var(--rose)';return}t.style.borderColor='';S.cfg[t.dataset.cf]={...(S.cfg[t.dataset.cf]||{}),[t.dataset.p]:n};save();refresh()}
else if(t.id=='xDate'&&t.value&&t.value<=TODAY){day=t.value;render()}});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
if(t.id=='xPrev'){day=add(day,-1);render()}else if(t.id=='xNext'&&day<TODAY){day=add(day,1);render()}
else if(t.id=='xRes'&&confirm('Koeffitsiyentlar standartga qaytadi (kunlik ma\'lumotlar saqlanadi). Davom?')){S.cfg={};save();render()}
else if(t.id=='xExp'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='habitcore-excel-'+TODAY+'.json';a.click()}});
document.addEventListener('change',e=>{if(e.target.id=='xImp'){const f=e.target.files[0];f&&f.text().then(s=>{try{const o=JSON.parse(s);if(!o.logs)throw 0;S=o;S.cfg=S.cfg||{};save();render()}catch(_){alert("Fayl noto'g'ri")}})}});
window.HabitcoreExcel={calc,habits:H,get:()=>S};
render()})();
