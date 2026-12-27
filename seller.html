/* NAYA INDIA ESPORTS - Slot Seller module (index.html + admin.html dono me chalta hai) */
(()=>{
const isAdmin=typeof NAV!=='undefined';
const col=n=>db.collection(n);
const sum=l=>l.reduce((s,x)=>s+(Number(x.sellerCom)||0),0);
const inp=(n,l,req=1,v='')=>`<input name="${n}" placeholder="${l}" value="${esc(v)}" ${req?'required':''}>`;
const stats=a=>`<div class="stats">${a.map(([v,l])=>`<div class="stat"><b>${v}</b>${l}</div>`).join('')}</div>`;
const paidMap=async q=>Object.fromEntries(docs(await q.get()).map(x=>[x.id,x]));
const comSt=(r,c,t)=>r.status!=='approved'?'cancelled':c[r.id]?c[r.id].status:t[r.tid]==='completed'?'eligible':'pending';
const tStatus=async()=>Object.fromEntries(docs(await col('tournaments').limit(200).get()).map(t=>[t.id,t.status]));
const money=(L,c,t)=>['pending','eligible','approved','paid'].map(k=>[rs(sum(L.filter(r=>comSt(r,c,t)===k))),k+' commission']);

if(!isAdmin){
 const code=new URLSearchParams(location.search).get('seller');
 if(code)try{localStorage.setItem('nies_seller',code.toUpperCase())}catch(e){}
 window.sellerTag=async ft=>{try{
  const c=localStorage.getItem('nies_seller');
  if(!c||!ft.comActive||!(ft.sellerCom>0))return {};
  const d=(await col('sellerCodes').doc(c).get()).data();
  return d&&d.active&&d.uid!==user.uid?{sellerUid:d.uid,sellerId:c,sellerCom:ft.sellerCom}:{};
 }catch(e){return {}}};
 R.seller=async()=>{
  const d=await col('sellers').doc(user.uid).get(),s=d.data();
  if(!s){app.innerHTML=`<h1>Sell With Us</h1><div class="card"><p>Apne link se players ko tournament join karwayein aur har successful slot par commission kamayein. Commission har tournament ka admin tay karta hai.</p><p class="muted">Apply karein → admin approval → Seller ID aur link → commission tournament complete hone ke baad.</p></div>
  <div class="card"><h2>Become a seller</h2><form data-f="sapply">${inp('name','Full name',1,me.name)}${inp('phone','Mobile number',1,me.phone)}${inp('email','Email',1,user.email)}${inp('city','City')}${inp('state','State')}${inp('insta','Instagram ID (optional)',0)}${inp('ffuid','Free Fire UID (optional)',0)}${inp('why','Why do you want to become a seller?')}<button class="btn" type="submit">Submit application</button></form></div>`;return}
  if(s.status!=='approved'){app.innerHTML=`<div class="card"><h2>Seller application: ${esc(s.status)}</h2><p class="muted">Admin ke update ka wait karein.</p></div>`;return}
  const [L,c,t,ts]=await Promise.all([col('registrations').where('sellerUid','==',user.uid).get().then(docs),paidMap(col('commissions').where('sellerUid','==',user.uid)),tStatus(),col('tournaments').where('comActive','==',true).get().then(docs)]);
  const base=location.origin+location.pathname+'?seller='+s.sellerId;
  app.innerHTML=`<h1>Seller Dashboard</h1><div class="card"><b>${esc(s.sellerId)}</b><p>Aapka link (player ko bhejein):</p><p style="word-break:break-all">${esc(base)}</p></div>`
  +stats([[L.filter(r=>r.status==='approved').length,'slots sold'],...money(L,c,t)])
  +'<h2>Sell a slot</h2>'+tbl(['Tournament','Fee','Prize','Slots left','Time','Commission','Link'],ts.filter(x=>x.status!=='completed'&&x.status!=='cancelled').map(x=>[esc(x.title)+'<br>'+esc(x.game),esc(entryTxt(x)),esc(pz(x)),x.slots-(x.filled||0),fmt(x.startTime),rs(x.sellerCom),`<a class="btn" target="_blank" href="https://wa.me/?text=${encodeURIComponent(x.title+' join karein: '+base+'#/tournament/'+x.id)}">Sell slot</a>`]))
  +'<h2>My bookings</h2>'+tbl(['Booking ID','Player','UID','Tournament','Commission','Status','Date'],L.map(r=>[esc(r.id),esc(r.name),esc(r.gid),esc(r.tTitle),rs(r.sellerCom),comSt(r,c,t)+(c[r.id]&&c[r.id].txn?' ('+esc(c[r.id].txn)+')':''),fmt(r.createdAt)]))
  +`<div class="card"><h2>Payout details</h2><form data-f="supi">${inp('upi','UPI ID ya bank details',1,s.upi)}<button class="btn" type="submit">Save</button></form></div>`;
 };
 H.sapply=async f=>{try{await col('sellers').doc(user.uid).set({...fd(f),status:'pending',sellerId:'',upi:'',createdAt:Date.now()});toast('Application submitted');route()}catch(e){toast(e.message,1)}};
 H.supi=async f=>{try{await col('sellers').doc(user.uid).update(fd(f));toast('Saved')}catch(e){toast(e.message,1)}};
}else{
 NAV.push(['sellers','🛒 Seller Management','sellerAdmin']);
 let S=[],L=[],C={},t={};
 R.sellers=async()=>{
  [S,L,C]=await Promise.all([col('sellers').get().then(docs),col('registrations').where('sellerUid','>','').get().then(docs),paidMap(col('commissions'))]);
  await loadTL();t=Object.fromEntries(TL.map(x=>[x.id,x.status]));
  const b=(a,id,l)=>`<button class="btn" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
  app.innerHTML='<h1>Seller Management</h1>'+stats([[S.filter(s=>s.status==='approved').length,'active sellers'],[L.filter(r=>r.status==='approved').length,'slots sold'],...money(L,C,t)])
  +'<h2>Applications and sellers</h2>'+tbl(['Seller','Contact','Details','Sales','Status','Action'],S.map(s=>[`${esc(s.name)}<br>${esc(s.sellerId)}`,`${esc(s.phone)}<br>${esc(s.email)}`,`${esc(s.city)}, ${esc(s.state)}<br>${esc(s.why)}<br>UPI: ${esc(s.upi)}`,L.filter(r=>r.sellerUid===s.id&&r.status==='approved').length,esc(s.status),s.status==='approved'?b('ssus',s.id,'Suspend'):b('sok',s.id,s.status==='suspended'?'Reactivate':'Approve')+(s.status==='pending'?b('srej',s.id,'Reject'):'')]))
  +'<h2>Tournament commission (₹ per slot)</h2>'+TL.filter(x=>x.status!=='completed'&&x.status!=='cancelled').map(x=>`<div class="card"><b>${esc(x.title)}</b><form data-f="scom"><input type="hidden" name="id" value="${x.id}"><input type="number" min="0" name="com" value="${x.sellerCom||0}"><select name="on"><option value="1">Active</option><option value="0" ${x.comActive?'':'selected'}>Inactive</option></select><button class="btn" type="submit">Save</button></form></div>`).join('')
  +'<h2>Bookings and payouts</h2><button class="btn" data-a="scsv">Export CSV</button>'+tbl(['Booking ID','Seller','Player','Tournament','Commission','Status','Action'],L.map(r=>{const k=comSt(r,C,t);return [esc(r.id),esc(r.sellerId),esc(r.name),esc(r.tTitle),rs(r.sellerCom),k,k==='eligible'?b('sapp',r.id,'Approve'):k==='approved'?b('spay',r.id,'Mark paid'):'']}));
 };
 const done=async(uid,title,body)=>{await notify(uid,title,body);toast(title);route()};
 const run=fn=>async d=>{try{await fn(d.id)}catch(e){toast(e.message,1)}};
 const setSt=st=>run(async id=>{
  const ref=col('sellers').doc(id),ctr=col('sellerMeta').doc('counter');
  await db.runTransaction(async x=>{
   const s=(await x.get(ref)).data(),n=((await x.get(ctr)).data()||{}).n||0;
   let sid=s.sellerId;
   if(st==='approved'&&!sid){sid='NIES-'+String(n+1).padStart(4,'0');x.set(ctr,{n:n+1})}
   x.update(ref,{status:st,sellerId:sid});
   if(sid)x.set(col('sellerCodes').doc(sid),{uid:id,active:st==='approved'});
  });
  await done(id,'Seller '+st,'Aapka seller status: '+st);
 });
 ACT.sok=setSt('approved');ACT.srej=setSt('rejected');ACT.ssus=setSt('suspended');
 ACT.sapp=run(async id=>{const r=L.find(x=>x.id===id);await col('commissions').doc(id).set({sellerUid:r.sellerUid,amount:r.sellerCom,status:'approved',txn:'',approvedAt:Date.now()});await done(r.sellerUid,'Commission approved',rs(r.sellerCom)+' - '+r.tTitle)});
 ACT.spay=run(async id=>{const txn=prompt('Payment transaction ID');if(!txn)return;const r=L.find(x=>x.id===id);await col('commissions').doc(id).update({status:'paid',txn,paidAt:Date.now()});await done(r.sellerUid,'Commission paid',rs(C[id].amount)+' - Txn '+txn)});
 ACT.scsv=()=>{const q=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[['Booking','Seller','Player','Tournament','Commission','Status'],...L.map(r=>[r.id,r.sellerId,r.name,r.tTitle,r.sellerCom,comSt(r,C,t)])].map(x=>x.map(q).join(',')).join('\n')],{type:'text/csv'}));a.download='seller-report.csv';a.click()};
 H.scom=async f=>{const v=fd(f);try{await col('tournaments').doc(v.id).update({sellerCom:Number(v.com)||0,comActive:v.on==='1'});toast('Commission saved')}catch(e){toast(e.message,1)}};
}
if(ready)route();
})();
