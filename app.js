/* Teravolta - prototipe front-end. Data disimpan di localStorage (simulasi, bukan perangkat nyata). */
const S={get(k,d){try{const v=JSON.parse(localStorage.getItem('tv_'+k));return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem('tv_'+k,JSON.stringify(v))}catch(e){}}};
const ago=h=>new Date(Date.now()-h*36e5).toISOString();
let lights=S.get('lights',[{id:1,nama:'Lampu Ruang Tamu',ruang:'Ruang Tamu',watt:12,on:true},{id:2,nama:'Lampu Kamar Utama',ruang:'Kamar Utama',watt:9,on:false},{id:3,nama:'Lampu Dapur',ruang:'Dapur',watt:10,on:false},{id:4,nama:'Lampu Teras',ruang:'Teras',watt:8,on:false}]);
let jadwal=S.get('jadwal',[{id:1,lampu:4,aksi:'on',jam:'18:00',hari:'Setiap hari',aktif:true},{id:2,lampu:4,aksi:'off',jam:'05:30',hari:'Setiap hari',aktif:true},{id:3,lampu:1,aksi:'off',jam:'23:00',hari:'Setiap hari',aktif:true}]);
let riwayat=S.get('riwayat',[{t:ago(3),l:1,a:'on',s:'Manual'},{t:ago(9),l:4,a:'off',s:'Jadwal'},{t:ago(15),l:4,a:'on',s:'Jadwal'},{t:ago(27),l:1,a:'off',s:'Jadwal'},{t:ago(33),l:3,a:'on',s:'Manual'}]);
const save=()=>{S.set('lights',lights);S.set('jadwal',jadwal);S.set('riwayat',riwayat)};
const $=s=>document.querySelector(s);
const nama=id=>(lights.find(l=>l.id==id)||{nama:'Lampu yang sudah dihapus'}).nama;
const fmt=t=>new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const uid=a=>a.reduce((m,x)=>Math.max(m,x.id),0)+1;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2200)}
function setLight(id,on,src='Manual'){const l=lights.find(x=>x.id==id);if(!l||l.on===on)return;l.on=on;riwayat.unshift({t:new Date().toISOString(),l:id,a:on?'on':'off',s:src});riwayat=riwayat.slice(0,150);save()}
/* Estimasi simulasi: tiap mati otomatis dianggap menghemat 2 jam pemakaian lampu */
const hemat=(l)=>riwayat.filter(r=>r.l==l.id&&r.s==='Jadwal'&&r.a==='off').length*2*l.watt/1000;

const home=r=>r==='admin'?'admin-laporan.html':'index.html';
const NAVU=[['Menu Pengguna',[['index','Dashboard','⌂'],['kontrol','Kontrol Lampu','☼'],['jadwal','Jadwal Otomatis','◷'],['riwayat','Riwayat Penggunaan','☰']]],['Info',[['tentang','Tentang Teravolta','ⓘ']]]];
const NAVA=[['Menu Admin',[['admin-laporan','Laporan Penggunaan','▤'],['admin-perangkat','Manajemen Perangkat','⚙'],['admin-jadwal','Manajemen Jadwal','◴']]]];
const AKUN={pengguna:{u:'pengguna',p:'user123',nama:'Pengguna'},admin:{u:'admin',p:'admin123',nama:'Admin'}};
function shell(ses){const p=document.body.dataset.page,v=$('#view'),adm=ses.role==='admin';
const nav=(adm?NAVA:NAVU).map(([g,it])=>`<p class="nav-group">${g}</p>`+it.map(([id,l,i])=>`<a class="nav-item${id===p?' active':''}" href="${id}.html"><span>${i}</span>${l}</a>`).join('')).join('');
const s=document.createElement('div');
s.innerHTML=`<aside class="side" id="side"><a class="brand" href="${home(ses.role)}"><img class="logo" src="logo.png" alt="">Teravolta</a>${nav}<div class="side-note">Mode demo: data tersimpan di browser ini dan belum terhubung ke lampu fisik.</div></aside><div class="main"><header class="top"><button class="burger" id="burger" aria-label="Buka menu">☰</button><h1>${document.body.dataset.title}</h1><span class="chip">${adm?'Admin':'Pengguna'}</span><button class="btn btn-sm btn-off" id="logout">Keluar</button></header><main id="slot"></main><footer class="foot">© 2026 Teravolta. Prototipe Workshop Desain Web.</footer></div><div class="toast-m" id="toast" role="status"></div>`;
while(s.firstChild)document.body.prepend(s.lastChild);
$('#slot').appendChild(v);$('#burger').onclick=()=>$('#side').classList.toggle('open');
$('#logout').onclick=()=>{S.set('session',null);location.href='login.html'}}

function initLogin(){let role='pengguna';
 const hint=()=>{$('#demo').textContent='Akun demo: '+AKUN[role].u+' / '+AKUN[role].p};
 document.querySelectorAll('[name=role]').forEach(r=>r.onchange=()=>{role=r.value;$('#err').textContent='';hint()});
 $('#fl').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),a=AKUN[role];
  if(f.get('u').trim()===a.u&&f.get('p')===a.p){const r=role==='admin'?'admin':'user';S.set('session',{role:r,nama:a.nama});location.href=home(r)}
  else $('#err').textContent='Username atau kata sandi salah. Cek akun demo di bawah.'};hint()}

function lampCards(el){
 if(!lights.length){el.innerHTML='<div class="col-12"><div class="card-tv empty">Belum ada lampu. Admin dapat menambahkannya di Manajemen Perangkat.</div></div>';return}
 el.innerHTML=lights.map(l=>`<div class="col-12 col-sm-6 col-xl-3"><div class="card-tv lamp ${l.on?'on':''}"><div class="lamp-top"><span class="bulb">☼</span><span class="badge-s">${l.on?'Menyala':'Mati'}</span></div><h3>${esc(l.nama)}</h3><p>${esc(l.ruang)}, ${l.watt} watt</p><button class="btn ${l.on?'btn-off':'btn-tv'} w-100" data-id="${l.id}">${l.on?'Matikan':'Nyalakan'}</button></div></div>`).join('');
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const l=lights.find(x=>x.id==b.dataset.id);setLight(l.id,!l.on);toast(l.nama+(l.on?' dinyalakan':' dimatikan'));lampCards(el)})}

function jadwalView(admin){
 const box=$('#jadwal');
 const draw=()=>{
  const opt=lights.map(l=>`<option value="${l.id}">${esc(l.nama)}</option>`).join('');
  const rows=jadwal.map(j=>`<tr><td>${esc(nama(j.lampu))}</td><td>${j.aksi==='on'?'Nyalakan':'Matikan'}</td><td>${j.jam}</td><td>${j.hari}</td><td><div class="form-check form-switch m-0"><input class="form-check-input" type="checkbox" data-t="${j.id}" ${j.aktif?'checked':''} aria-label="Aktifkan jadwal"></div></td><td class="text-nowrap"><button class="btn btn-sm btn-outline-dark" data-run="${j.id}">Jalankan sekarang</button>${admin?` <button class="btn btn-sm btn-outline-danger" data-del="${j.id}">Hapus</button>`:''}</td></tr>`).join('');
  box.innerHTML=`<form class="card-tv mb-3" id="fj"><div class="row g-2 align-items-end"><div class="col-12 col-md-3"><label class="form-label small">Lampu</label><select class="form-select" name="lampu" required>${opt}</select></div><div class="col-6 col-md-2"><label class="form-label small">Aksi</label><select class="form-select" name="aksi"><option value="on">Nyalakan</option><option value="off">Matikan</option></select></div><div class="col-6 col-md-2"><label class="form-label small">Jam</label><input class="form-control" type="time" name="jam" value="18:00" required></div><div class="col-6 col-md-3"><label class="form-label small">Hari</label><select class="form-select" name="hari"><option>Setiap hari</option><option>Hari kerja</option><option>Akhir pekan</option></select></div><div class="col-6 col-md-2"><button class="btn btn-tv w-100" ${lights.length?'':'disabled'}>Tambah jadwal</button></div></div></form><div class="card-tv wrap-x p-0">${jadwal.length?`<table class="tv-table"><thead><tr><th>Lampu</th><th>Aksi</th><th>Jam</th><th>Hari</th><th>Aktif</th><th></th></tr></thead><tbody>${rows}</tbody></table>`:'<div class="empty">Belum ada jadwal. Tambahkan satu di atas agar lampu menyala dan mati sendiri.</div>'}</div><div class="note"><b>Tombol "Jalankan sekarang"</b> mensimulasikan jadwal yang tiba waktunya, lalu mencatatnya ke riwayat sebagai aksi otomatis.</div>`;
  $('#fj').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);jadwal.push({id:uid(jadwal),lampu:+f.get('lampu'),aksi:f.get('aksi'),jam:f.get('jam'),hari:f.get('hari'),aktif:true});save();toast('Jadwal ditambahkan');draw()};
  box.querySelectorAll('[data-t]').forEach(c=>c.onchange=()=>{jadwal.find(j=>j.id==c.dataset.t).aktif=c.checked;save();toast(c.checked?'Jadwal diaktifkan':'Jadwal dinonaktifkan')});
  box.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>{const j=jadwal.find(x=>x.id==b.dataset.run);setLight(j.lampu,j.aksi==='on','Jadwal');toast('Jadwal dijalankan: '+nama(j.lampu));});
  box.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{jadwal=jadwal.filter(j=>j.id!=b.dataset.del);save();toast('Jadwal dihapus');draw()});
 };draw()}

const PAGES={
 index(){const on=lights.filter(l=>l.on).length,tot=lights.length||1,h=lights.reduce((s,l)=>s+hemat(l),0);
  $('#sOn').textContent=on;$('#sJ').textContent=jadwal.filter(j=>j.aktif).length;$('#sH').textContent=h.toFixed(2)+' kWh';
  const pct=Math.round((tot-on)/tot*100);$('#ringTxt').textContent=pct+'%';$('#ringArc').setAttribute('stroke-dasharray',(pct/100*326.7)+' 326.7')},
 kontrol(){const el=$('#lamps');lampCards(el);
  $('#allOn').onclick=()=>{lights.forEach(l=>setLight(l.id,true));lampCards(el);toast('Semua lampu dinyalakan')};
  $('#allOff').onclick=()=>{lights.forEach(l=>setLight(l.id,false));lampCards(el);toast('Semua lampu dimatikan')}},
 jadwal(){jadwalView(false)},
 'admin-jadwal'(){jadwalView(true)},
 riwayat(){const draw=()=>{const f=$('#filter').value,d=riwayat.filter(r=>f==='Semua'||r.s===f);
  $('#hist').innerHTML=d.length?`<table class="tv-table"><thead><tr><th>Waktu</th><th>Lampu</th><th>Aksi</th><th>Sumber</th></tr></thead><tbody>${d.map(r=>`<tr><td>${fmt(r.t)}</td><td>${esc(nama(r.l))}</td><td>${r.a==='on'?'Dinyalakan':'Dimatikan'}</td><td>${r.s==='Jadwal'?'Otomatis (jadwal)':'Manual'}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">Belum ada riwayat untuk filter ini. Coba nyalakan lampu di Kontrol Lampu.</div>'};
  $('#filter').onchange=draw;$('#clear').onclick=()=>{if(confirm('Hapus seluruh riwayat?')){riwayat=[];save();draw();toast('Riwayat dihapus')}};draw()},
 'admin-laporan'(){const tot=riwayat.length,oto=riwayat.filter(r=>r.s==='Jadwal').length,h=lights.reduce((s,l)=>s+hemat(l),0),mx=Math.max(.001,...lights.map(hemat));
  $('#rTot').textContent=tot;$('#rMan').textContent=tot-oto;$('#rOto').textContent=oto;$('#rH').textContent=h.toFixed(2)+' kWh';
  $('#rTab').innerHTML=lights.length?`<table class="tv-table"><thead><tr><th>Lampu</th><th>Kali menyala</th><th>Mati otomatis</th><th>Estimasi hemat</th></tr></thead><tbody>${lights.map(l=>`<tr><td>${esc(l.nama)}</td><td>${riwayat.filter(r=>r.l==l.id&&r.a==='on').length}</td><td>${riwayat.filter(r=>r.l==l.id&&r.s==='Jadwal'&&r.a==='off').length}</td><td><div class="d-flex align-items-center gap-2"><div class="meter"><i style="width:${hemat(l)/mx*100}%"></i></div>${hemat(l).toFixed(3)} kWh</div></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Belum ada perangkat untuk dilaporkan.</div>'},
 'admin-perangkat'(){const draw=()=>{
  $('#dev').innerHTML=lights.length?`<table class="tv-table"><thead><tr><th>Nama</th><th>Ruangan</th><th>Daya</th><th>Status</th><th></th></tr></thead><tbody>${lights.map(l=>`<tr><td>${esc(l.nama)}</td><td>${esc(l.ruang)}</td><td>${l.watt} W</td><td>${l.on?'Menyala':'Mati'}</td><td><button class="btn btn-sm btn-outline-danger" data-del="${l.id}">Hapus</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Belum ada perangkat. Isi formulir di atas untuk menambah lampu pertama.</div>';
  $('#dev').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{lights=lights.filter(l=>l.id!=b.dataset.del);jadwal=jadwal.filter(j=>j.lampu!=b.dataset.del);save();toast('Perangkat dihapus');draw()})};
  $('#fd').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);lights.push({id:uid(lights),nama:f.get('nama').trim(),ruang:f.get('ruang').trim(),watt:+f.get('watt'),on:false});save();e.target.reset();toast('Perangkat ditambahkan');draw()};draw()}
};
document.addEventListener('DOMContentLoaded',()=>{const p=document.body.dataset.page,ses=S.get('session',null);
 if(p==='login'){if(ses){location.replace(home(ses.role));return}initLogin();document.body.classList.add('ready');return}
 if(!ses||(ses.role==='admin')!==p.startsWith('admin')){location.replace(ses?home(ses.role):'login.html');return}
 shell(ses);const f=PAGES[p];if(f)f();document.body.classList.add('ready')});
