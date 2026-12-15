/* NAYA INDIA ESPORTS - Team Portal
   team-auth.js : login, session, role + permission loading (live), public joining application. */
(function(){
  var $=function(s){return document.querySelector(s)};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var TA=window.TA={user:null,me:null,role:null,listeners:[]};
  /* Permission helpers (UI only; Firestore Rules enforce the same on the server) */
  TA.isF=function(){return !!TA.me&&TA.me.roleBase==='founder'};
  TA.lvl=function(){return TA.isF()||(!!TA.me&&TA.me.roleBase==='admin')};
  TA.can=function(m,a){return TA.isF()||(!!TA.me&&TA.me.status==='active'&&!!TA.role&&((TA.role.perms||{})[m]||[]).indexOf(a)>-1)};
  TA.toast=function(m,e){var t=$('#toast');if(!t)return;t.textContent=m;t.className='show'+(e?' err':'');clearTimeout(TA.tt);TA.tt=setTimeout(function(){t.className=''},3800)};
  function fe(e){var m={'auth/invalid-credential':'Wrong email or password','auth/wrong-password':'Wrong email or password','auth/user-not-found':'Wrong email or password','auth/invalid-email':'Invalid email','auth/too-many-requests':'Too many attempts. Try later','auth/network-request-failed':'No internet connection','permission-denied':'Permission denied (check Firestore Rules)'};return m[e.code]||e.message||'Something went wrong'}
  TA.fe=fe;
  function view(h){$('#authView').style.display='flex';$('#app').style.display='none';$('#authView').innerHTML=h}
  function brand(){return '<div class="brandbox"><div class="lg">NAYA <b>INDIA</b> ESPORTS</div><p class="muted">Team Management Portal</p></div>'}
  function showLogin(){
    view(brand()+'<div class="card authcard"><h2>Login</h2><form id="lf"><label>Email</label><input name="email" type="email" required autocomplete="email"><label>Password</label><input name="password" type="password" required autocomplete="current-password"><button class="btn" type="submit">Login</button></form><p style="margin-top:12px"><a href="#" id="fg">Forgot password?</a></p><hr><button class="btn ghost" id="apl" style="width:100%">Apply for joining the team</button><p class="muted" id="lmsg"></p></div>');
    $('#lf').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button');b.disabled=true;$('#lmsg').textContent='Logging in...';
      FB.auth.signInWithEmailAndPassword(f.email.value.trim(),f.password.value).catch(function(er){$('#lmsg').textContent=fe(er);$('#lmsg').className='muted err';b.disabled=false})};
    $('#fg').onclick=function(e){e.preventDefault();var em=$('#lf').email.value.trim();if(!em){$('#lmsg').textContent='Enter your email first';return}FB.auth.sendPasswordResetEmail(em).then(function(){$('#lmsg').textContent='Password reset email sent'}).catch(function(er){$('#lmsg').textContent=fe(er)})};
    $('#apl').onclick=showApply;
  }
  function deny(msg){view(brand()+'<div class="card authcard"><h2>Access denied</h2><p class="err">'+esc(msg)+'</p><button class="btn" id="lo">Logout</button></div>');$('#lo').onclick=function(){FB.auth.signOut()}}
  /* Public joining application (works without login) */
  function showApply(){
    view(brand()+'<div class="card authcard" style="max-width:560px"><h2>Apply for joining</h2><form id="af"><label>Full name</label><input name="name" required maxlength="60"><label>Email</label><input name="email" type="email" required><label>Mobile number</label><input name="phone" required pattern="[0-9]{10}" placeholder="10 digit number"><label>Interested department</label><select name="dept" id="adept"></select><label>Skills</label><input name="skills" maxlength="200"><label>Experience</label><textarea name="exp" rows="2" maxlength="400"></textarea><label>Why join NAYA INDIA ESPORTS?</label><textarea name="why" rows="3" maxlength="600" required></textarea><label>Resume / portfolio link (https)</label><input name="link" type="url" placeholder="https://..."><label>or Resume PDF (max 400 KB)</label><input name="file" type="file" accept="application/pdf,image/*"><button class="btn" type="submit">Submit application</button><button class="btn ghost" type="button" id="ab">Back to login</button></form><p class="muted" id="amsg"></p></div>');
    var DEPTS=['Founder & CEO','Business Partners','Tournament Management','Tournament Coordinators','Marketing & Promotion Team','Player Support Team','Technical & Website Management','Moderators','Finance & Payment Management','Content Creation & Video Editing Team','Social Media Management Team','Graphic Design Team','Partnership & Sponsorship Management','Influencer & Creator Collaboration Team','Live Streaming & Broadcasting Team','Player Recruitment Team','Anti-Cheat & Fair Play Team','Results & Leaderboard Management','Community Management Team','Business Development Team'];
    $('#adept').innerHTML=DEPTS.map(function(d){return '<option>'+esc(d)+'</option>'}).join('');
    $('#ab').onclick=showLogin;
    $('#af').onsubmit=function(e){e.preventDefault();var f=e.target,b=f.querySelector('button[type=submit]');b.disabled=true;
      var file=f.file.files[0];
      function save(data,fname){
        if(f.link.value&&!/^https:\/\//.test(f.link.value)){$('#amsg').textContent='Link must start with https://';b.disabled=false;return}
        FB.db.collection('applications').add({name:f.name.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),dept:f.dept.value,skills:f.skills.value.trim(),exp:f.exp.value.trim(),why:f.why.value.trim(),link:f.link.value.trim(),fileName:fname||'',fileData:data||'',status:'pending',createdAt:Date.now()})
          .then(function(){view(brand()+'<div class="card authcard"><h2>Thank you!</h2><p>Your application was submitted. The Founder / Admin team will review it and contact you.</p><button class="btn" id="bk">Back</button></div>');$('#bk').onclick=showLogin})
          .catch(function(er){$('#amsg').textContent=fe(er);b.disabled=false})}
      if(file){if(file.size>400*1024){$('#amsg').textContent='File is larger than 400 KB. Use the link field instead.';b.disabled=false;return}
        var fr=new FileReader();fr.onload=function(){save(fr.result,file.name)};fr.onerror=function(){$('#amsg').textContent='Cannot read file';b.disabled=false};fr.readAsDataURL(file)}
      else save('','')};
  }
  function loadRole(){
    return new Promise(function(res){
      var id=TA.me.roleId;
      if(TA.isF()){TA.role={perms:{}};return res()}
      var first=true;
      var un=FB.db.collection('roles').doc(id).onSnapshot(function(s){TA.role=s.exists?s.data():{perms:{}};if(first){first=false;res()}else if(TA.onChange)TA.onChange()},function(){TA.role={perms:{}};if(first){first=false;res()}});
      TA.listeners.push(un);
    });
  }
  function init(){
    var db=FB.db,auth=FB.auth;
    auth.onAuthStateChanged(function(u){
      TA.listeners.forEach(function(f){try{f()}catch(e){}});TA.listeners=[];TA.user=u;TA.me=null;TA.role=null;
      if(window.TeamApp&&TeamApp.stop)TeamApp.stop();
      if(!u){showLogin();return}
      view(brand()+'<div class="loader"></div>');
      (async function(){
        try{
          var snap=await db.collection('teamMembers').doc(u.uid).get();
          if(!snap.exists){
            var ad=await db.collection('admins').doc(u.uid).get();
            if(ad.exists&&ad.data().role==='super'&&ad.data().status==='active'){
              var d=new Date(),dd=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
              await db.collection('teamMembers').doc(u.uid).set({name:ad.data().name||'Founder',email:u.email,phone:'',photo:'',memberId:'NIE-T-0001',depts:['d01'],designation:'Founder & CEO',joined:dd,roleId:'founder',roleBase:'founder',status:'active',createdAt:Date.now(),bio:''});
              await db.collection('teamSettings').doc('counter').set({n:1},{merge:true});
              snap=await db.collection('teamMembers').doc(u.uid).get();
            }else return deny('This account is not a team member. Ask the Founder to add you, or apply for joining from the login page.');
          }
          var me=snap.data();
          if(me.status!=='active')return deny('Your account is '+me.status+'. Contact the Founder.');
          TA.me=Object.assign({id:u.uid},me);
          await loadRole();
          var first=true;
          TA.listeners.push(db.collection('teamMembers').doc(u.uid).onSnapshot(function(s){
            if(!s.exists||s.data().status!=='active'){TA.toast('Your access was removed',true);auth.signOut();return}
            var old=TA.me;TA.me=Object.assign({id:u.uid},s.data());
            if(first){first=false;return}
            if(old.roleId!==TA.me.roleId){loadRole().then(function(){if(TA.onChange)TA.onChange()})}else if(TA.onChange)TA.onChange();
          }));
          $('#authView').style.display='none';$('#app').style.display='flex';
          TeamApp.start();
        }catch(e){console.error(e);deny('Could not load your profile ('+(e.code||e.message)+'). Publish the latest Firestore Rules.')}
      })();
    });
  }
  TA.logout=function(){FB.auth.signOut()};
  window.fbReady.then(init).catch(function(e){view(brand()+'<div class="card authcard"><h2>Cannot start</h2><p class="err">'+esc(e.message)+'</p></div>')});
})();
