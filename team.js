/* NAYA INDIA ESPORTS - Team Management Portal
   team.js : all modules (dashboard, departments, members, roles, tasks, attendance, leave, reports,
   marketing, payments, performance, announcements, messages, applications, complaints, activity, export, settings).
   Security: every action is also enforced by Firestore Security Rules (see firestore-team.rules). */
(function(){
'use strict';
var db,FV,auth,sec;
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var docs=function(s){return s.docs.map(function(d){return Object.assign({id:d.id},d.data())})};
var fd=function(f){return Object.fromEntries(new FormData(f))};
var tms=function(x){return x&&x.toMillis?x.toMillis():(x||0)};
var fmt=function(ms){return ms?new Date(ms).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'-'};
var fmtT=function(ms){return ms?new Date(ms).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'-'};
var fmtD=function(d){return d?new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'-'};
var iso=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
var today=function(){return iso(new Date())};
var rs=function(n){return '₹'+Number(n||0).toLocaleString('en-IN')};
var uniq=function(a){return Array.from(new Set(a.filter(Boolean)))};
var toast=function(m,e){TA.toast(m,e)};
var fe=function(e){return TA.fe(e)};
function busy(f,on){f.querySelectorAll('button[type=submit]').forEach(function(b){b.disabled=on})}
function tbl(h,rows,empty){if(!rows.length)return '<div class="card muted">'+(empty||'No data yet.')+'</div>';return '<div class="card tw"><table><tr>'+h.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>'}
function badge(t,c){return '<span class="badge '+(c||'')+'">'+esc(t)+'</span>'}
var STC={pending:'warn',in_progress:'blue',under_review:'gold',completed:'ok',rejected:'bad',overdue:'bad',approved:'ok',paid:'ok',submitted:'warn',active:'ok',inactive:'bad',suspended:'bad',open:'warn',reviewing:'blue',resolved:'ok',successful:'ok',cancelled:'bad',present:'ok',absent:'bad',leave:'blue',changes:'warn'};
function sb(s){return badge(String(s).replace('_',' '),STC[s]||'')}
function fileData(file,max){return new Promise(function(res,rej){if(!file||!file.size)return res('');if(file.size>(max||400*1024))return rej(new Error('File is larger than '+Math.round((max||400*1024)/1024)+' KB. Use a link instead.'));var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=function(){rej(new Error('Cannot read file'))};r.readAsDataURL(file)})}
function imgData(file,max){return new Promise(function(res,rej){if(!file||!file.size)return res('');var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.onerror=function(){rej(new Error('Invalid image'))};im.src=r.result};r.onerror=function(){rej(new Error('Cannot read file'))};r.readAsDataURL(file)})}
var okImg=function(u){return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u||'')};
var okLink=function(u){return !u||/^https:\/\//.test(u)};
function thumb(m){return okImg(m.photo)?'<img class="thumb" src="'+m.photo+'" alt="">':'<span class="thumb">'+esc((m.name||'?').charAt(0).toUpperCase())+'</span>'}
function dlFile(name,data){if(!data)return '';return '<a href="'+esc(data)+'" download="'+esc(name||'file')+'">⬇ '+esc(name||'file')+'</a>'}

/* ---------- constants ---------- */
var DEPT_DEF=['Founder & CEO','Business Partners','Tournament Management','Tournament Coordinators','Marketing & Promotion Team','Player Support Team','Technical & Website Management','Moderators','Finance & Payment Management','Content Creation & Video Editing Team','Social Media Management Team','Graphic Design Team','Partnership & Sponsorship Management','Influencer & Creator Collaboration Team','Live Streaming & Broadcasting Team','Player Recruitment Team','Anti-Cheat & Fair Play Team','Results & Leaderboard Management','Community Management Team','Business Development Team'];
var MODS=[['dashboard','Dashboard'],['departments','Departments'],['members','Members'],['roles','Roles & Permissions'],['tasks','Tasks'],['attendance','Attendance'],['leaves','Leave Requests'],['referrals','Marketing & Referrals'],['commissions','Commissions'],['payments','Payments & Salary'],['performance','Performance'],['reports','Daily / Weekly Reports'],['announcements','Announcements'],['applications','Applications'],['messages','Messages'],['complaints','Complaints & Discipline'],['activityLogs','Activity Logs'],['analytics','Reports & Export'],['settings','Settings']];
var ACTS=['view','add','edit','delete','approve','manage','export'];
function allPerms(){var p={};MODS.forEach(function(m){p[m[0]]=ACTS.slice()});return p}
var ROLE_DEF=[
 {id:'admin',name:'Admin',base:'admin',perms:Object.assign(allPerms(),{roles:['view']})},
 {id:'head',name:'Department Head',base:'head',perms:{tasks:['add','edit','approve','export'],attendance:['edit','export'],leaves:['approve'],reports:['approve','export'],announcements:['add'],performance:['export']}},
 {id:'leader',name:'Team Leader',base:'leader',perms:{tasks:['add','edit']}},
 {id:'member',name:'Team Member',base:'member',perms:{}},
 {id:'finance',name:'Finance Manager',base:'member',perms:{payments:['view','add','edit','approve','manage','export'],commissions:['view','approve','manage','export'],referrals:['view','manage','export'],analytics:['view','export'],performance:['view']}},
 {id:'marketing',name:'Marketing Member',base:'member',perms:{}}
];

/* ---------- state ---------- */
var MB=[],DP=[],RL=[],SET={commissionPct:10,companyName:'NAYA INDIA ESPORTS',logo:'',websiteUrl:'',deadlineDays:2};
var NT=[],VU=[],GU=[],CUR='dash',PREFILL=null,booted=false;
var H={},ACT={},CH={},INP={},P={};
var mb=function(id){return MB.find(function(m){return m.id===id})||{}};
var dpn=function(id){return (DP.find(function(d){return d.id===id})||{}).name||id};
var rln=function(id){return (RL.find(function(r){return r.id===id})||{}).name||id};
var me=function(){return TA.me};
var uid=function(){return TA.user.uid};
function activeMB(){return MB.filter(function(m){return m.status==='active'})}
function scopeMembers(){var my=me().depts||[];return TA.lvl()?activeMB():activeMB().filter(function(m){return m.id!==uid()&&(m.depts||[]).some(function(d){return my.indexOf(d)>-1})})}
function scopeDepts(){return TA.lvl()?DP.filter(function(d){return d.active!==false}):DP.filter(function(d){return (me().depts||[]).indexOf(d.id)>-1&&d.active!==false})}
function headsOf(ds){return uniq(ds.map(function(d){return (DP.find(function(x){return x.id===d})||{}).headUid}))}
function viewersFor(id){var m=mb(id);return headsOf(m.depts||[]).filter(function(h){return h!==id})}
function act(a,t){return db.collection('activityLogs').add({by:uid(),byName:me().name,action:a,target:t||'',at:Date.now()}).catch(function(){})}
function notifyTo(ids,title,body,type){ids=uniq(ids).filter(function(i){return i!==uid()});if(!ids.length)return Promise.resolve();var b=db.batch();ids.forEach(function(i){b.set(db.collection('tnotifs').doc(),{uid:i,title:title,body:body||'',type:type||'info',by:uid(),at:Date.now(),read:false})});return b.commit().catch(function(){})}
async function chunked(items,per,fn){for(var i=0;i<items.length;i+=per){var b=db.batch();items.slice(i,i+per).forEach(function(x){fn(b,x)});await b.commit()}}
function webUrl(){var base=SET.websiteUrl||(location.origin+location.pathname.replace(/[^/]*$/,'').replace(/team\/$/,''));return base.replace(/\/?$/,'/')}

/* ---------- shell ---------- */
var NAV=[
 ['dash','📊','Dashboard',function(){return true}],
 ['members','👥','Members',function(){return true}],
 ['depts','🏢','Departments',function(){return true}],
 ['roles','🛡️','Roles & Permissions',function(){return TA.isF()||TA.can('roles','view')}],
 ['tasks','✅','Tasks',function(){return true}],
 ['attendance','🕒','Attendance',function(){return true}],
 ['leaves','🏖️','Leave',function(){return true}],
 ['reports','📝','Daily / Weekly Reports',function(){return true}],
 ['marketing','📣','Marketing & Referrals',function(){return !!me().refCode||TA.can('referrals','view')||TA.can('commissions','view')}],
 ['payments','💰','Payments & Salary',function(){return true}],
 ['perf','📈','Performance',function(){return true}],
 ['ann','📢','Announcements',function(){return true}],
 ['msgs','💬','Messages',function(){return true}],
 ['apps','📨','Applications',function(){return TA.can('applications','view')}],
 ['complaints','⚖️','Complaints & Discipline',function(){return true}],
 ['logs','📜','Activity Log',function(){return TA.can('activityLogs','view')}],
 ['analytics','📑','Reports & Export',function(){return TA.can('analytics','view')}],
 ['settings','⚙️','Settings',function(){return true}]
];
function renderShell(){
  $('#app').innerHTML='<aside id="side"></aside><div id="mainwrap"><header class="tb"><button class="ib" id="burger" data-a="menu">☰</button><span class="ttl" id="ptitle"></span><span class="sp"></span><button class="ib" data-a="bell">🔔<span class="dot" id="ndot" style="display:none">0</span></button><span class="muted" style="white-space:nowrap">'+esc(me().name)+'</span><button class="ib" data-a="logout" title="Logout">⏻</button></header><main id="view"></main></div>';
  renderNav();
}
function renderNav(){
  var logo=okImg(SET.logo)||/^https:\/\//.test(SET.logo||'')?'<img src="'+esc(SET.logo)+'" alt="" style="height:30px;vertical-align:middle;margin-right:6px">':'';
  var el=$('#side');if(!el)return;
  el.innerHTML='<div class="lg">'+logo+'NAYA <b>TEAM</b></div><div class="muted" style="padding:0 8px 10px">'+esc(me().designation||'')+' • '+esc(me().memberId||'')+'</div>'+NAV.filter(function(n){return n[3]()}).map(function(n){return '<a href="#/'+n[0]+'" class="'+(CUR===n[0]?'on':'')+'"><span>'+n[1]+'</span>'+n[2]+'</a>'}).join('');
}
function setTitle(k){var n=NAV.find(function(x){return x[0]===k});var t=$('#ptitle');if(t)t.textContent=n?n[2]:(k==='notifs'?'Notifications':k)}
function stopView(){VU.forEach(function(f){try{f()}catch(e){}});VU=[]}
async function route(){
  stopView();
  var k=location.hash.replace(/^#\/?/,'').split('/')[0]||'dash';
  var n=NAV.find(function(x){return x[0]===k});
  if(k!=='notifs'&&(!n||!n[3]()))k='dash';
  CUR=k;renderNav();setTitle(k);$('#side').classList.remove('open');
  var v=$('#view');if(!v)return;v.innerHTML='<div class="loader">Loading...</div>';
  try{await P[k]()}catch(e){console.error(e);v.innerHTML='<div class="card"><h3>Something went wrong</h3><p class="muted">'+esc(fe(e))+'</p><button class="btn" data-a="reload">Try again</button></div>'}
  window.scrollTo(0,0);
}
function go(h){if(location.hash===h)route();else location.hash=h}
function view(h){var v=$('#view');if(v)v.innerHTML=h}
ACT.reload=function(){route()};
ACT.menu=function(){$('#side').classList.toggle('open')};
ACT.logout=function(){TA.logout()};
ACT.bell=function(){go('#/notifs')};

/* ---------- events (delegated) ---------- */
function wire(){
  if(booted)return;booted=true;
  document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&ACT[b.dataset.a]){e.preventDefault();var r=ACT[b.dataset.a](b.dataset,b);if(r&&r.catch)r.catch(function(er){toast(fe(er),true)})}});
  document.addEventListener('submit',function(e){var h=H[e.target.dataset.f];if(h){e.preventDefault();var r=h(e.target);if(r&&r.catch)r.catch(function(er){toast(fe(er),true);busy(e.target,false)})}});
  document.addEventListener('change',function(e){var c=e.target.dataset.c;if(c&&CH[c]){var r=CH[c](e.target.value,e.target);if(r&&r.catch)r.catch(function(er){toast(fe(er),true)})}});
  document.addEventListener('input',function(e){var c=e.target.dataset.i;if(c&&INP[c])INP[c](e.target.value,e.target)});
  window.addEventListener('hashchange',function(){if(TA.user&&TA.me)route()});
}

/* ---------- data bootstrap + realtime ---------- */
async function loadCore(){
  var r=await Promise.all([db.collection('teamMembers').get(),db.collection('departments').get(),db.collection('roles').get(),db.collection('teamSettings').doc('main').get()]);
  MB=docs(r[0]);DP=docs(r[1]).sort(function(a,b){return (a.order||0)-(b.order||0)});RL=docs(r[2]);if(r[3].exists)SET=Object.assign(SET,r[3].data());
  GU.push(db.collection('teamMembers').onSnapshot(function(s){MB=docs(s);var m=mb(uid());if(m.id)TA.me=Object.assign({id:uid()},m)},function(){}));
  GU.push(db.collection('departments').onSnapshot(function(s){DP=docs(s).sort(function(a,b){return (a.order||0)-(b.order||0)})},function(){}));
  GU.push(db.collection('roles').onSnapshot(function(s){RL=docs(s)},function(){}));
  GU.push(db.collection('teamSettings').doc('main').onSnapshot(function(s){if(s.exists)SET=Object.assign(SET,s.data())},function(){}));
  GU.push(db.collection('tnotifs').where('uid','==',uid()).onSnapshot(function(s){NT=docs(s).sort(function(a,b){return b.at-a.at}).slice(0,100);var n=NT.filter(function(x){return !x.read}).length,d=$('#ndot');if(d){d.style.display=n?'inline-block':'none';d.textContent=n}if(CUR==='notifs')P.notifs()},function(){}));
}
function start(){
  db=FB.db;FV=FB.FV;auth=FB.auth;sec=FB.sec;wire();
  TA.onChange=function(){renderNav();route()};
  renderShell();$('#view').innerHTML='<div class="loader">Loading...</div>';
  loadCore().then(function(){renderNav();route()}).catch(function(e){$('#view').innerHTML='<div class="card"><h3>Could not load data</h3><p class="muted">'+esc(fe(e))+'</p></div>'});
}
function stop(){stopView();GU.forEach(function(f){try{f()}catch(e){}});GU=[];MB=[];DP=[];RL=[];NT=[]}
window.TeamApp={start:start,stop:stop};

/* ---------- first-time setup (Founder) ---------- */
ACT.seed=async function(){
  if(!TA.isF())return toast('Only the Founder can run setup',true);
  if(!confirm('Create the 20 default departments, default roles and settings?'))return;
  var b=db.batch();
  DEPT_DEF.forEach(function(n,i){var id='d'+String(i+1).padStart(2,'0');if(!DP.find(function(d){return d.id===id}))b.set(db.collection('departments').doc(id),{name:n,active:true,order:(i+1)*10,headUid:'',desc:''});b.set(db.collection('rooms').doc('dept_'+id),{type:'dept',deptId:id,name:n,parts:[uid()]},{merge:true})});
  ROLE_DEF.forEach(function(r){if(!RL.find(function(x){return x.id===r.id}))b.set(db.collection('roles').doc(r.id),{name:r.name,base:r.base,perms:r.perms,system:true,createdAt:Date.now()})});
  b.set(db.collection('roles').doc('founder'),{name:'Founder & CEO',base:'founder',perms:allPerms(),system:true,createdAt:Date.now()},{merge:true});
  b.set(db.collection('teamSettings').doc('main'),{commissionPct:SET.commissionPct||10,companyName:SET.companyName,deadlineDays:2,updatedAt:Date.now()},{merge:true});
  await b.commit();await act('Ran portal setup','departments, roles, settings');toast('Setup complete');await loadCore();route();
};

/* ---------- notifications page ---------- */
P.notifs=async function(){
  var my=[];try{var ts=docs(await db.collection('tasks').where('parts','array-contains',uid()).get());var lim=iso(new Date(Date.now()+(SET.deadlineDays||2)*86400000));ts.filter(function(t){return t.status!=='completed'&&t.status!=='rejected'&&t.deadline&&t.deadline<=lim&&(t.assignee===uid()||!t.assignee)}).forEach(function(t){my.push({title:(t.deadline<today()?'Overdue: ':'Deadline soon: ')+t.title,body:'Deadline '+fmtD(t.deadline),at:0,type:'deadline'})})}catch(e){}
  view('<h1>Notifications</h1><div class="card"><button class="btn ghost" data-a="readall">Mark all as read</button></div>'+(my.map(function(n){return '<div class="card" style="border-color:var(--warn)"><b>⏰ '+esc(n.title)+'</b><p class="muted">'+esc(n.body)+'</p></div>'}).join(''))+(NT.map(function(n){return '<div class="card" style="'+(n.read?'opacity:.7':'border-color:var(--cyan)')+'"><b>'+esc(n.title)+'</b><p>'+esc(n.body)+'</p><p class="muted">'+fmt(n.at)+(n.read?'':' <button class="btn ghost" data-a="readone" data-id="'+n.id+'">Mark read</button>')+'</p></div>'}).join('')||(my.length?'':'<div class="card muted">No notifications yet.</div>')));
};
ACT.readone=function(d){return db.collection('tnotifs').doc(d.id).update({read:true})};
ACT.readall=async function(){var u=NT.filter(function(n){return !n.read});if(!u.length)return;await chunked(u,400,function(b,n){b.update(db.collection('tnotifs').doc(n.id),{read:true})})};

/* ---------- dashboard ---------- */
P.dash=async function(){
  var u=uid(),g=function(p){return p.then(docs).catch(function(){return []})};
  var res=await Promise.all([
    g(TA.can('tasks','view')?db.collection('tasks').get():db.collection('tasks').where('parts','array-contains',u).get()),
    g(TA.can('reports','view')?db.collection('reports').get():db.collection('reports').where('reviewers','array-contains',u).get()),
    g(TA.can('commissions','view')?db.collection('commissions').get():db.collection('commissions').where('marketer','==',u).get()),
    g(TA.can('payments','view')?db.collection('payments').get():db.collection('payments').where('memberUid','==',u).get()),
    g(TA.can('referrals','view')?db.collection('players').where('mktRef','>','').get():db.collection('players').where('mktRef','==',u).get()),
    TA.can('activityLogs','view')?g(db.collection('activityLogs').orderBy('at','desc').limit(10).get()):Promise.resolve(null)]);
  var tasks=res[0],reps=res[1],coms=res[2],pays=res[3],refd=res[4],logs=res[5];
  var act=MB.filter(function(m){return m.status==='active'}).length,heads=uniq(DP.map(function(d){return d.headUid})).length;
  var pend=tasks.filter(function(t){return t.status==='pending'||t.status==='in_progress'||t.status==='under_review'}).length,done=tasks.filter(function(t){return t.status==='completed'}).length;
  var pr=reps.filter(function(r){return r.status==='submitted'}).length;
  var comTotal=coms.filter(function(c){return c.status!=='cancelled'}).reduce(function(s,c){return s+(c.amount||0)},0);
  var payPend=pays.filter(function(p){return p.status==='pending'||p.status==='approved'}).reduce(function(s,p){return s+(p.amount||0)},0);
  var perf=DP.filter(function(d){return d.active!==false}).map(function(d){var ts=tasks.filter(function(t){return t.assigneeDept===d.id||(t.assignee&&(mb(t.assignee).depts||[]).indexOf(d.id)>-1)});return {n:d.name,total:ts.length,done:ts.filter(function(t){return t.status==='completed'}).length}}).filter(function(x){return x.total>0}).sort(function(a,b){return b.done-a.done}).slice(0,8);
  var mine=tasks.filter(function(t){return (t.assignee===u||(!t.assignee&&t.parts.indexOf(u)>-1))&&t.status!=='completed'&&t.status!=='rejected'}).sort(function(a,b){return (a.deadline||'9').localeCompare(b.deadline||'9')}).slice(0,5);
  var setup=(TA.isF()&&!DP.length)?'<div class="card" style="border-color:var(--gold)"><h3 class="gold">First-time setup</h3><p class="muted">Create the 20 default departments, default roles (Admin, Department Head, Team Leader, Team Member, Finance Manager, Marketing Member) and settings.</p><button class="btn gold" data-a="seed">Run setup now</button></div>':'';
  var scope=TA.can('tasks','view')?'Company':'My';
  view('<h1>'+esc(TA.isF()?'Founder Dashboard':TA.lvl()?'Admin Dashboard':me().roleBase==='head'?'Department Head Dashboard':me().roleBase==='leader'?'Team Leader Dashboard':'My Dashboard')+'</h1>'+setup+
  '<div class="stats"><div class="stat"><b>'+MB.length+'</b>Total members</div><div class="stat"><b>'+act+'</b>Active members</div><div class="stat"><b>'+(MB.length-act)+'</b>Inactive members</div><div class="stat"><b>'+DP.length+'</b>Departments</div><div class="stat"><b>'+heads+'</b>Department heads</div></div>'+
  '<div class="stats"><div class="stat"><b>'+pend+'</b>'+scope+' pending tasks</div><div class="stat"><b>'+done+'</b>'+scope+' completed tasks</div><div class="stat"><b>'+pr+'</b>Pending reports</div><div class="stat"><b>'+refd.length+'</b>Marketing referrals</div><div class="stat g"><b>'+rs(comTotal)+'</b>Total commission</div><div class="stat g"><b>'+rs(payPend)+'</b>Pending payments</div></div>'+
  '<div class="card"><h3>Department-wise performance</h3>'+(perf.map(function(x){var p=x.total?Math.round(x.done/x.total*100):0;return '<div class="brow"><span>'+esc(x.n)+'</span><div class="bar"><i style="width:'+p+'%"></i></div><span>'+x.done+'/'+x.total+'</span></div>'}).join('')||'<p class="muted">Performance appears when tasks are assigned and completed.</p>')+'</div>'+
  '<div class="card"><h3>My upcoming tasks</h3>'+(mine.map(function(t){return '<p>'+sb(t.deadline&&t.deadline<today()?'overdue':t.status)+' <b>'+esc(t.title)+'</b> <span class="muted">due '+fmtD(t.deadline)+'</span></p>'}).join('')||'<p class="muted">No open tasks. 🎉</p>')+'<a class="btn ghost" href="#/tasks">Open tasks</a></div>'+
  (logs?'<h2>Recent activities</h2>'+tbl(['When','Who','Action','Details'],logs.map(function(l){return [fmt(l.at),esc(l.byName),esc(l.action),esc(l.target)]})):''));
};

/* =====================================================================
   DEPARTMENTS
   ===================================================================== */
P.depts=async function(){
  var cA=TA.can('departments','add'),cE=TA.can('departments','edit'),cD=TA.can('departments','delete');
  var form=(cA||cE)?'<div class="card"><h3 id="dtitle">Add / edit department</h3><form data-f="dpsave" id="dpform"><input type="hidden" name="id"><div class="cols"><div><label>Department name</label><input name="name" required maxlength="60"></div><div><label>Department head</label><select name="head"><option value="">No head yet</option>'+activeMB().map(function(m){return '<option value="'+m.id+'">'+esc(m.name)+'</option>'}).join('')+'</select></div><div><label>Status</label><select name="active"><option value="1">Active</option><option value="0">Inactive</option></select></div><div><label>Display order</label><input name="order" type="number" value="100"></div></div><label>Description</label><input name="desc" maxlength="160"><button class="btn" type="submit">Save department</button><button class="btn ghost" type="button" data-a="dpclear">Clear</button>'+(!DP.length&&TA.isF()?'<button class="btn gold" type="button" data-a="seed">Load 20 default departments</button>':'')+'</form></div>':'';
  view('<h1>Departments</h1>'+form+tbl(['Department','Head','Members','Status','Actions'],DP.map(function(d){var n=MB.filter(function(m){return (m.depts||[]).indexOf(d.id)>-1}).length;return [esc(d.name)+(d.desc?'<br><span class="muted">'+esc(d.desc)+'</span>':''),d.headUid?esc(mb(d.headUid).name||'-'):'<span class="muted">-</span>',n,sb(d.active===false?'inactive':'active'),(cE?'<button class="btn ghost" data-a="dpedit" data-id="'+d.id+'">Edit</button><button class="btn ghost" data-a="dptog" data-id="'+d.id+'">'+(d.active===false?'Activate':'Deactivate')+'</button>':'')+(cD?'<button class="btn red" data-a="dpdel" data-id="'+d.id+'">Delete</button>':'')]}),'No departments yet.'));
};
ACT.dpclear=function(){route()};
ACT.dpedit=function(d){var x=DP.find(function(y){return y.id===d.id}),e=$('#dpform').elements;e.id.value=x.id;e.name.value=x.name;e.head.value=x.headUid||'';e.active.value=x.active===false?'0':'1';e.order.value=x.order||100;e.desc.value=x.desc||'';$('#dtitle').textContent='Editing: '+x.name;$('#dpform').scrollIntoView({behavior:'smooth'})};
H.dpsave=async function(f){var v=fd(f);busy(f,true);var isNew=!v.id,id=v.id||('d'+Date.now().toString(36));
  var old=DP.find(function(x){return x.id===id})||{};
  var b=db.batch();b.set(db.collection('departments').doc(id),{name:v.name.trim(),headUid:v.head||'',active:v.active==='1',order:Number(v.order)||100,desc:(v.desc||'').trim(),updatedAt:Date.now()},{merge:true});
  if(isNew)b.set(db.collection('rooms').doc('dept_'+id),{type:'dept',deptId:id,name:v.name.trim(),parts:uniq([uid()])},{merge:true});
  await b.commit();await act(isNew?'Added department':'Edited department',v.name.trim());
  if(v.head&&v.head!==old.headUid)notifyTo([v.head],'You are now head of '+v.name.trim(),'Open Tasks to assign work to your team.','dept');
  toast('Department saved');busy(f,false);route()};
ACT.dptog=async function(d){var x=DP.find(function(y){return y.id===d.id});await db.collection('departments').doc(x.id).update({active:x.active===false,updatedAt:Date.now()});await act(x.active===false?'Activated department':'Deactivated department',x.name);route()};
ACT.dpdel=async function(d){var x=DP.find(function(y){return y.id===d.id});if(MB.some(function(m){return (m.depts||[]).indexOf(x.id)>-1}))return toast('Move the members to another department first',true);if(!confirm('Delete department '+x.name+'?'))return;await db.collection('departments').doc(x.id).delete();await act('Deleted department',x.name);route()};

/* =====================================================================
   ROLES & PERMISSIONS (Founder only can change)
   ===================================================================== */
var RSEL='';
P.roles=async function(){
  var F=TA.isF();
  view('<h1>Roles &amp; Permissions</h1>'+(F?'<div class="card"><h3>Create custom role</h3><form data-f="rolenew"><div class="cols"><div><label>Role name</label><input name="name" required maxlength="40"></div><div><label>Base level</label><select name="base"><option value="member">Member</option><option value="leader">Team Leader</option><option value="head">Department Head</option><option value="admin">Admin (company wide)</option></select></div></div><p class="muted">Base level decides data scope: Admin sees everything its permissions allow; Head / Leader / Member are limited to their own department and own records.</p><button class="btn" type="submit">Create role</button></form></div>':'<div class="card muted">View only. Only the Founder can change roles and permissions.</div>')+
  tbl(['Role','Base','Members','Actions'],RL.sort(function(a,b){return a.name.localeCompare(b.name)}).map(function(r){var n=MB.filter(function(m){return m.roleId===r.id}).length;return [esc(r.name)+(r.system?' '+badge('system','blue'):''),esc(r.base),n,'<button class="btn" data-a="roledit" data-id="'+r.id+'">'+(F?'Edit':'View')+' permissions</button>'+(F&&!r.system&&!n?'<button class="btn red" data-a="roledel" data-id="'+r.id+'">Delete</button>':'')]}))+'<div id="rmat"></div>');
  if(RSEL&&RL.find(function(r){return r.id===RSEL}))ACT.roledit({id:RSEL});
};
ACT.roledit=function(d){RSEL=d.id;var r=RL.find(function(x){return x.id===d.id}),F=TA.isF();if(!r)return;
  $('#rmat').innerHTML='<div class="card"><h3>Permissions - '+esc(r.name)+'</h3><p class="muted">View = see records of everyone. Add / Edit / Delete / Approve / Manage / Export apply to that module. Head and Leader scope still limits them to their department.</p><div class="tw"><table class="pgrid"><tr><th>Module</th>'+ACTS.map(function(a){return '<th>'+a+'</th>'}).join('')+'</tr>'+MODS.map(function(m){return '<tr><td>'+esc(m[1])+'</td>'+ACTS.map(function(a){return '<td><input type="checkbox" class="pc" data-m="'+m[0]+'" data-x="'+a+'" '+(((r.perms||{})[m[0]]||[]).indexOf(a)>-1?'checked':'')+(F?'':' disabled')+'></td>'}).join('')+'</tr>'}).join('')+'</table></div>'+(F?'<button class="btn ghost" data-a="rolall">Select all</button><button class="btn ghost" data-a="rolnone">Unselect all</button><button class="btn" data-a="rolsave" data-id="'+r.id+'">Save permissions</button>':'')+'</div>';
  $('#rmat').scrollIntoView({behavior:'smooth'})};
ACT.rolall=function(){document.querySelectorAll('.pc').forEach(function(c){c.checked=true})};
ACT.rolnone=function(){document.querySelectorAll('.pc').forEach(function(c){c.checked=false})};
ACT.rolesave=async function(d){if(!TA.isF())return;var p={};document.querySelectorAll('.pc:checked').forEach(function(c){(p[c.dataset.m]=p[c.dataset.m]||[]).push(c.dataset.x)});
  await db.collection('roles').doc(d.id).update({perms:p,updatedAt:Date.now(),updatedBy:uid()});await act('Changed role permissions',rln(d.id));toast('Permissions saved. Members get them live.');};
H.rolenew=async function(f){var v=fd(f);busy(f,true);var id=v.name.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,20)+'-'+Math.random().toString(36).slice(2,5);
  await db.collection('roles').doc(id).set({name:v.name.trim(),base:v.base,perms:{},system:false,createdAt:Date.now()});await act('Created role',v.name.trim());busy(f,false);RSEL=id;route()};
ACT.roledel=async function(d){if(!TA.isF())return;if(!confirm('Delete this role?'))return;await db.collection('roles').doc(d.id).delete();await act('Deleted role',rln(d.id));RSEL='';route()};

/* =====================================================================
   MEMBERS
   ===================================================================== */
var MQ='',MST='all',MDEP='',LASTCRED=null;
function mform(){
  var cA=TA.can('members','add'),cE=TA.can('members','edit');if(!cA&&!cE)return '';
  var cM=TA.can('members','manage'),cS=TA.can('payments','manage');
  var pf=PREFILL||{};PREFILL=null;
  return '<div class="card"><h3 id="mtitle">Add / edit member</h3><form data-f="mbsave" id="mbform"><input type="hidden" name="id"><div class="cols"><div><label>Full name</label><input name="name" required maxlength="60" value="'+esc(pf.name)+'"></div><div><label>Email address</label><input name="email" type="email" required value="'+esc(pf.email)+'"></div><div><label>Mobile number</label><input name="phone" pattern="[0-9]{10}" placeholder="10 digit" value="'+esc(pf.phone)+'"></div><div><label>Member ID</label><input name="memberId" readonly placeholder="auto-generated"></div><div><label>Designation</label><input name="designation" required maxlength="60"></div><div><label>Joining date</label><input name="joined" type="date" value="'+today()+'"></div><div><label>Assigned role</label><select name="roleId">'+RL.filter(function(r){return r.id!=='founder'&&(TA.isF()||r.base!=='admin')}).map(function(r){return '<option value="'+r.id+'">'+esc(r.name)+'</option>'}).join('')+'</select></div><div><label>Account status</label><select name="status"><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option></select></div><div><label>Photo</label><input name="photo" type="file" accept="image/*"></div>'+(cS?'<div><label>Monthly salary (private)</label><input name="salary" type="number" min="0"></div>':'')+'</div><label>Departments (one or more)</label><div id="mdeps">'+DP.filter(function(d){return d.active!==false}).map(function(d){return '<label class="ck"><input type="checkbox" name="depts" value="'+d.id+'">'+esc(d.name)+'</label>'}).join('')+'</div><label>Contact information / address</label><textarea name="contact" rows="2" maxlength="300"></textarea><div id="mnew"><div class="cols"><div><label>Existing login UID (only if email already has an account)</label><input name="uid" placeholder="optional"></div><div><label>Temporary password (min 8)</label><input name="password" type="text" minlength="8" autocomplete="off" placeholder="member will change it"></div></div></div><label class="ck"><input type="checkbox" name="mkt" value="1">Generate marketing referral code</label><p class="muted">The password is used only to create the login. It is never saved in the database.</p><button class="btn" type="submit">Save member</button><button class="btn ghost" type="button" data-a="mbclear">Clear</button></form></div>';
}
P.members=async function(){
  var q=MQ.toLowerCase(),F=MB.filter(function(m){return (MST==='all'||m.status===MST)&&(!MDEP||(m.depts||[]).indexOf(MDEP)>-1)&&(!q||[m.name,m.email,m.memberId,m.designation].join(' ').toLowerCase().indexOf(q)>-1)});
  var cE=TA.can('members','edit'),cM=TA.can('members','manage');
  view('<h1>Members</h1>'+(LASTCRED?'<div class="card" style="border-color:var(--gold)"><h3 class="gold">Account created: '+esc(LASTCRED.name)+'</h3><p>Email: <b>'+esc(LASTCRED.email)+'</b><br>Temporary password: <b>'+esc(LASTCRED.password)+'</b></p><p class="muted">Share this once. Ask the member to log in at team.html and use Forgot password to set their own. It is not saved anywhere.</p><button class="btn" data-a="credreset">Send password reset email</button><button class="btn ghost" data-a="creddone">Done</button></div>':'')+mform()+'<div class="card"><div class="cols"><div><label>Search</label><input data-i="msearch" value="'+esc(MQ)+'" placeholder="Name, email, member ID"></div><div><label>Status</label><select data-c="mst"><option value="all">All</option><option value="active"'+(MST==='active'?' selected':'')+'>Active</option><option value="inactive"'+(MST==='inactive'?' selected':'')+'>Inactive</option><option value="suspended"'+(MST==='suspended'?' selected':'')+'>Suspended</option></select></div><div><label>Department</label><select data-c="mdep"><option value="">All</option>'+DP.map(function(d){return '<option value="'+d.id+'"'+(MDEP===d.id?' selected':'')+'>'+esc(d.name)+'</option>'}).join('')+'</select></div></div></div><div id="mtbl">'+mtable(F,cE,cM)+'</div><div id="mview"></div>');
};
function mtable(F,cE,cM){return tbl(['','Member','ID','Departments','Role','Status','Actions'],F.map(function(m){return [thumb(m),esc(m.name)+'<br><span class="muted">'+esc(m.designation||'')+'</span>',esc(m.memberId),esc((m.depts||[]).map(dpn).join(', ')||'-'),esc(rln(m.roleId)),sb(m.status),'<button class="btn ghost" data-a="mview" data-id="'+m.id+'">View</button>'+(cE&&m.roleBase!=='founder'?'<button class="btn ghost" data-a="mbedit" data-id="'+m.id+'">Edit</button>':'')+(cM&&m.roleBase!=='founder'&&m.id!==uid()?'<button class="btn ghost" data-a="mbtog" data-id="'+m.id+'">'+(m.status==='active'?'Deactivate':'Activate')+'</button>':'')+(TA.can('members','manage')&&m.roleBase!=='founder'?'<button class="btn ghost" data-a="mbreset" data-id="'+m.id+'">Reset password</button>':'')+(TA.isF()&&m.roleBase!=='founder'?'<button class="btn red" data-a="mbdel" data-id="'+m.id+'">Delete</button>':'')]}),'No members found.')}
function mrefresh(){var q=MQ.toLowerCase(),F=MB.filter(function(m){return (MST==='all'||m.status===MST)&&(!MDEP||(m.depts||[]).indexOf(MDEP)>-1)&&(!q||[m.name,m.email,m.memberId,m.designation].join(' ').toLowerCase().indexOf(q)>-1)});var e=$('#mtbl');if(e)e.innerHTML=mtable(F,TA.can('members','edit'),TA.can('members','manage'))}
INP.msearch=function(v){MQ=v;mrefresh()};CH.mst=function(v){MST=v;mrefresh()};CH.mdep=function(v){MDEP=v;mrefresh()};
ACT.mbclear=function(){route()};ACT.creddone=function(){LASTCRED=null;route()};
ACT.credreset=async function(){await auth.sendPasswordResetEmail(LASTCRED.email);toast('Reset email sent')};
ACT.mbreset=async function(d){var m=mb(d.id);if(!confirm('Send password reset email to '+m.email+'?'))return;await auth.sendPasswordResetEmail(m.email);await act('Sent password reset',m.name);toast('Reset email sent')};
ACT.mbedit=function(d){var m=mb(d.id),f=$('#mbform');if(!f)return toast('You need Edit permission',true);var e=f.elements;e.id.value=m.id;e.name.value=m.name||'';e.email.value=m.email||'';e.email.readOnly=true;e.phone.value=m.phone||'';e.memberId.value=m.memberId||'';e.designation.value=m.designation||'';e.joined.value=m.joined||'';e.roleId.value=m.roleId;e.status.value=m.status;e.contact.value=m.contact||'';document.querySelectorAll('#mdeps input').forEach(function(c){c.checked=(m.depts||[]).indexOf(c.value)>-1});$('#mnew').style.display='none';if(e.salary){db.collection('teamPrivate').doc(m.id).get().then(function(s){e.salary.value=s.exists?(s.data().salary||''):''}).catch(function(){})}
  if(!TA.can('members','manage')){['roleId','status'].forEach(function(n){e[n].disabled=true});document.querySelectorAll('#mdeps input').forEach(function(c){c.disabled=true})}
  $('#mtitle').textContent='Editing: '+m.name;f.scrollIntoView({behavior:'smooth'})};
function rand5(){var c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',s='';for(var i=0;i<5;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
H.mbsave=async function(f){
  var v=fd(f),deps=new FormData(f).getAll('depts');busy(f,true);
  var ex=MB.find(function(m){return m.id===v.id}),role=RL.find(function(r){return r.id===v.roleId})||{base:'member'};
  var photo=ex?ex.photo||'':'';if(f.photo.files[0])photo=await imgData(f.photo.files[0],320);
  if(!deps.length&&!(ex&&!TA.can('members','manage')))throw new Error('Select at least one department');
  if(ex){
    var up={name:v.name.trim(),phone:v.phone.trim(),designation:v.designation.trim(),joined:v.joined,photo:photo,contact:(v.contact||'').trim(),updatedAt:Date.now()};
    if(TA.can('members','manage')){if(role.base==='admin'&&!TA.isF())throw new Error('Only the Founder can assign admin roles');up.roleId=v.roleId;up.roleBase=role.base;up.status=v.status;up.depts=deps}
    var b=db.batch();b.update(db.collection('teamMembers').doc(ex.id),up);
    if(up.depts){var add=deps.filter(function(d){return (ex.depts||[]).indexOf(d)<0}),rem=(ex.depts||[]).filter(function(d){return deps.indexOf(d)<0});
      add.forEach(function(d){b.set(db.collection('rooms').doc('dept_'+d),{type:'dept',deptId:d,name:dpn(d),parts:FV.arrayUnion(ex.id)},{merge:true})});rem.forEach(function(d){b.set(db.collection('rooms').doc('dept_'+d),{type:'dept',deptId:d,name:dpn(d),parts:FV.arrayRemove(ex.id)},{merge:true})})}
    if(v.salary!==undefined&&TA.can('payments','manage'))b.set(db.collection('teamPrivate').doc(ex.id),{salary:Number(v.salary)||0,updatedAt:Date.now()},{merge:true});
    await b.commit();await act('Edited member',v.name.trim()+(up.status&&up.status!==ex.status?' ('+up.status+')':''));toast('Member updated');busy(f,false);route();return}
  if(!TA.can('members','add'))throw new Error('You do not have permission to add members');
  if(role.base==='admin'&&!TA.isF())throw new Error('Only the Founder can create admins');
  var id=(v.uid||'').trim(),cred=null;
  if(!id){var pw=(v.password||'');if(pw.length<8)throw new Error('Temporary password must be at least 8 characters');
    try{var cr=await sec.auth().createUserWithEmailAndPassword(v.email.trim(),pw);id=cr.user.uid;await sec.auth().signOut();cred={name:v.name.trim(),email:v.email.trim(),password:pw}}catch(er){if(er.code==='auth/email-already-in-use')throw new Error('This email already has a login. Paste that account UID in "Existing login UID" (Firebase Console > Authentication).');throw er}}
  else{var dup=await db.collection('teamMembers').doc(id).get();if(dup.exists)throw new Error('This account is already a member')}
  var mid='';await db.runTransaction(async function(tx){var r=db.collection('teamSettings').doc('counter'),s=await tx.get(r),n=(s.exists?s.data().n:1)+1;tx.set(r,{n:n});mid='NIE-T-'+String(n).padStart(4,'0')});
  var code='';if(v.mkt==='1'||deps.indexOf('d05')>-1){for(var i=0;i<5&&!code;i++){var c='NIE-MK-'+rand5(),s2=await db.collection('refCodes').doc(c).get();if(!s2.exists)code=c}}
  var b2=db.batch();b2.set(db.collection('teamMembers').doc(id),{name:v.name.trim(),email:v.email.trim(),phone:v.phone.trim(),photo:photo,memberId:mid,depts:deps,designation:v.designation.trim(),joined:v.joined,roleId:v.roleId,roleBase:role.base,status:v.status,contact:(v.contact||'').trim(),refCode:code,createdAt:Date.now(),createdBy:uid()});
  if(code)b2.set(db.collection('refCodes').doc(code),{uid:id,name:v.name.trim(),createdAt:Date.now()});
  deps.forEach(function(d){b2.set(db.collection('rooms').doc('dept_'+d),{type:'dept',deptId:d,name:dpn(d),parts:FV.arrayUnion(id)},{merge:true})});
  if(v.salary&&TA.can('payments','manage'))b2.set(db.collection('teamPrivate').doc(id),{salary:Number(v.salary)||0,updatedAt:Date.now()});
  await b2.commit();await act('Added member',v.name.trim()+' ('+mid+')');await notifyTo(MB.filter(function(m){return m.roleBase==='founder'||m.roleBase==='admin'}).map(function(m){return m.id}),'New member added',v.name.trim()+' joined '+deps.map(dpn).join(', '),'member');
  LASTCRED=cred;toast('Member added: '+mid);busy(f,false);route();
};
ACT.mbtog=async function(d){var m=mb(d.id),ns=m.status==='active'?'inactive':'active';if(!confirm((ns==='inactive'?'Deactivate ':'Activate ')+m.name+'?'))return;await db.collection('teamMembers').doc(m.id).update({status:ns,updatedAt:Date.now()});await act(ns==='active'?'Activated member':'Deactivated member',m.name);route()};
ACT.mbdel=async function(d){var m=mb(d.id);if(!TA.isF())return;if(!confirm('Delete '+m.name+' permanently? Their login account stays but cannot use this portal.'))return;var b=db.batch();b.delete(db.collection('teamMembers').doc(m.id));b.delete(db.collection('teamPrivate').doc(m.id));if(m.refCode)b.delete(db.collection('refCodes').doc(m.refCode));(m.depts||[]).forEach(function(x){b.set(db.collection('rooms').doc('dept_'+x),{parts:FV.arrayRemove(m.id)},{merge:true})});await b.commit();await act('Deleted member',m.name);route()};
ACT.mview=async function(d){
  var m=mb(d.id),u=m.id,box=$('#mview');box.innerHTML='<div class="loader">Loading...</div>';
  var tasks=await (TA.can('tasks','view')?db.collection('tasks').get():db.collection('tasks').where('parts','array-contains',uid()).get()).then(docs).catch(function(){return []});
  var t=tasks.filter(function(x){return x.assignee===u}),od=t.filter(function(x){return x.status!=='completed'&&x.status!=='rejected'&&x.deadline&&x.deadline<today()}).length;
  var logs=(TA.can('activityLogs','view')||u===uid())?await db.collection('activityLogs').where('by','==',u).limit(100).get().then(docs).catch(function(){return []}):[];
  var refs=await db.collection('players').where('mktRef','==',u).get().then(function(s){return s.size}).catch(function(){return 0});
  logs.sort(function(a,b){return b.at-a.at});
  box.innerHTML='<div class="card"><h2 style="margin-top:0">'+esc(m.name)+' '+sb(m.status)+'</h2><p class="muted">'+esc(m.designation||'')+' • '+esc(m.memberId)+' • '+esc(rln(m.roleId))+'</p><p>📧 '+esc(m.email)+' &nbsp; 📱 '+esc(m.phone||'-')+' &nbsp; 📅 Joined '+fmtD(m.joined)+'</p><p>Departments: '+esc((m.depts||[]).map(dpn).join(', ')||'-')+'</p><p class="muted">'+esc(m.contact||'')+'</p>'+(m.refCode?'<p>Referral code: <b class="gold">'+esc(m.refCode)+'</b></p>':'')+'<div class="stats"><div class="stat"><b>'+t.length+'</b>Assigned tasks</div><div class="stat"><b>'+t.filter(function(x){return x.status==='completed'}).length+'</b>Completed</div><div class="stat"><b>'+t.filter(function(x){return x.status==='pending'||x.status==='in_progress'}).length+'</b>Pending</div><div class="stat"><b>'+od+'</b>Overdue</div><div class="stat"><b>'+refs+'</b>Referred players</div></div><h3>Activity history</h3>'+(logs.slice(0,15).map(function(l){return '<p class="muted">'+fmt(l.at)+' - <b>'+esc(l.action)+'</b> '+esc(l.target)+'</p>'}).join('')||'<p class="muted">No activity visible.</p>')+'</div>';
  box.scrollIntoView({behavior:'smooth'});
};
