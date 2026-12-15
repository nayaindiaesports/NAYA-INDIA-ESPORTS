firebase-config.js : uses the SAME existing Firebase project as the website (naya-india-esportsa).
   No new project is created. The web config below is not a secret (security comes from Firestore Rules). */
window.FIREBASE_CONFIG={
  apiKey:"AIzaSyCUOHKfHy35G4M3pUxWHerEWxPQ-zYvyg8",
  authDomain:"naya-india-esportsa.firebaseapp.com",
  projectId:"naya-india-esportsa",
  storageBucket:"naya-india-esportsa.firebasestorage.app",
  messagingSenderId:"541751208129",
  appId:"1:541751208129:web:973af506812cfe23d14c40"
};
(function(){
  var libs=['app','auth','firestore'];
  var bases=['https://www.gstatic.com/firebasejs/10.12.2/firebase-%-compat.js','https://cdnjs.cloudflare.com/ajax/libs/firebase/10.12.2/firebase-%-compat.min.js'];
  function load(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function tryBase(i){
    if(i>=bases.length)return Promise.reject(new Error('Firebase could not be loaded. Check internet / use Chrome with a hosted https link.'));
    var c=Promise.resolve();
    libs.forEach(function(l){c=c.then(function(){return load(bases[i].replace('%',l))})});
    return c.catch(function(){return tryBase(i+1)});
  }
  /* window.fbReady resolves with { auth, db, FV, sec }.
     "sec" is a second app instance used only to create login accounts for new members
     without logging out the Founder/Admin. Passwords are never stored in Firestore. */
  window.fbReady=tryBase(0).then(function(){
    firebase.initializeApp(window.FIREBASE_CONFIG);
    var sec=firebase.initializeApp(window.FIREBASE_CONFIG,'secondary');
    var auth=firebase.auth();
    try{auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}
    window.FB={auth:auth,db:firebase.firestore(),FV:firebase.firestore.FieldValue,sec:sec};
    return window.FB;
  });
})();
