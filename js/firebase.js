/* 俺の道: 友達の機能(Firebase Realtime Database)・グループ */
/* 友達の機能(Firebase Realtime Database)。FIREBASE_CONFIG が空なら「準備中」のまま。 */
(function(){
  var C=window.FIREBASE_CONFIG||FIREBASE_CONFIG;
  var FB_ON=!!(C&&C.apiKey&&C.databaseURL);
  if(!FB_ON){
    /* 友達に見せる機能は、準備中。中身は残して、見えないようにする。 */
    var s=document.createElement('style');
    s.textContent='#runbox .bbody>*:not(.prep),#gobox .bbody>*:not(.prep){display:none!important}#runbox-sum,#gobox-sum{display:none}';
    document.head.appendChild(s);
    ['runbox','gobox'].forEach(function(id){
      var body=document.getElementById(id+'-body');if(!body)return;
      var p=document.createElement('p');p.className='wxsub prep';p.textContent='この機能は準備中です。';
      body.insertBefore(p,body.firstChild);
    });
    return;
  }
  try{
  var OLD=2*3600000,SDK='https://www.gstatic.com/firebasejs/10.14.1/',off=0;
  function now(){return Date.now()+off}
  function str(v,n){return typeof v==='string'?v.slice(0,n):''}
  function num(v){return typeof v==='number'&&isFinite(v)?v:null}
  function r05(x){return Math.round(x*1000)/1000}
  function okId(v){return typeof v==='string'&&/^[a-z0-9_-]{1,20}$/.test(v)}
  /* グループ。招待コードを知っている人だけが、中を見られる。 */
  var GK='tour_group_v1',GRE=/^[a-z0-9]{20}$/,uid=null,db=null;
  function el(i){return document.getElementById(i)}
  function gmsg(t){el('grp-msg').textContent=t}
  function readCode(t){t=String(t||'');if(t.normalize)t=t.normalize('NFKC');t=t.replace(/\s+/g,'').replace(/%23/gi,'#');var m=t.match(/#g=([a-z0-9]{20})(?![a-z0-9])/i);t=(m?m[1]:t).toLowerCase();return GRE.test(t)?t:''}
  function newCode(){
    var cs='abcdefghijkmnpqrstuvwxyz23456789',a=new Uint8Array(20),o='';
    crypto.getRandomValues(a);for(var i=0;i<20;i++)o+=cs.charAt(a[i]%32);return o;
  }
  function saveGroup(g){try{localStorage.setItem(GK,g);return localStorage.getItem(GK)===g}catch(e){return false}}
  var group='';try{group=readCode(localStorage.getItem(GK))}catch(e){}
  function takeHash(){
    var g=readCode(location.hash);if(!g)return false;
    try{history.replaceState(null,'',location.pathname+location.search.replace(/[?&]openExternalBrowser=1/,''))}catch(e){}
    if(g===group)return false;
    if(!confirm(group?'いまのグループから、招待されたグループに変えますか?':'招待されたグループに入りますか?\nニックネームと、走っている時の位置(約100m)、走った記録が、グループの友達に見えます。'))return false;
    switchTo(g);return true;
  }
  /* いまのグループから自分の登録を消してから、次へ移る。 */
  function removeMine(){
    if(!group)return Promise.resolve();
    if(!db||!uid||!ref)return Promise.reject(new Error('offline'));
    var b='ore/groups/'+group+'/',r0=ref;ref=null;roomRef=null;cloudDb=null;
    return Promise.race([
      r0.onDisconnect().cancel().then(function(){return Promise.all([r0.remove(),db.ref(b+'rides/'+uid).remove()])}),
      new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'))},8000)})
    ]);
  }
  function switchTo(g){
    gmsg('切りかえています…');
    var had=!!group;
    (had?ready.then(removeMine):Promise.resolve()).then(function(){
      if(g){if(!saveGroup(g)){gmsg('この端末では、グループを保存できません。');return}}
      else{try{localStorage.removeItem(GK)}catch(e){}}
      location.reload();
    }).catch(function(){gmsg('いまのグループの登録を消せませんでした。電波のよい所で、ページを開き直して、もう一度ためしてください。')});
  }
  (function(){
    el('grp-box').hidden=false;
    el('grp-out').hidden=!!group;el('grp-in').hidden=!group;
    el('grp-state').textContent=group?'グループに、つないでいます…':'グループに入ると、友達と位置や記録を見せ合えます。入るまでは、何も送りません。';
    var link=group?APP_URL+'?openExternalBrowser=1#g='+group:'';
    if(group)el('grp-line').href='https://line.me/R/msg/text/?'+encodeURIComponent('俺の道: 友達のグループに招待します。\n'+link);
    el('grp-new').onclick=function(){
      if(!confirm('新しいグループを作りますか?\nニックネームと、走っている時の位置(約100m)、走った記録が、招待した友達に見えます。'))return;
      try{switchTo(newCode())}catch(e){gmsg('この端末では作れません。')}
    };
    el('grp-join').onclick=function(){
      var g=readCode(el('grp-code').value);if(!g){gmsg('招待リンクか、20文字のコードを貼ってください。');return}
      switchTo(g);
    };
    el('grp-copy').onclick=function(){
      var no=function(){window.prompt('このリンクをコピーしてください。',link)};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(link).then(function(){gmsg('コピーしました。友達だけに送ってください。')},no);else no();
    };
    el('grp-leave').onclick=function(){if(confirm('グループから抜けますか?\nこのグループにある、あなたの登録と記録を消します。このスマホの中の記録は残ります。'))switchTo('')};
    window.addEventListener('hashchange',takeHash);
  })();
  /* 前の作りで使っていた端末の番号は、もう使わない。 */
  try{localStorage.removeItem('tour_fbid_v1')}catch(e){}
  var jn0=null;try{jn0=JSON.parse(localStorage.getItem('tour_join_v1'))}catch(e){}
  var me={nick:nick,run:runActive()?runState:null,go:goState,join:jn0},ref=null,TS=null;
  /* 送る中身は、ニックネーム、コース名、0.001度(約100m)に丸めた位置、時刻だけ。 */
  function cleanRun(r){
    if(!r||typeof r!=='object'||num(r.t)===null)return null;
    var o={t:r.t};if(r.rest)o.rest=true;
    var c=str(r.course,40);if(c)o.course=c;
    if(okId(r.cid))o.cid=r.cid;
    var ar=str(r.area,20);if(ar)o.area=ar;
    var m=typeof r.loc==='string'&&r.loc.match(/[?&]query=(-?\d+(?:\.\d+)?)%2C(-?\d+(?:\.\d+)?)$/);
    if(m){var la=r05(+m[1]),lo=r05(+m[2]);if(Math.abs(la)<=90&&Math.abs(lo)<=180){o.la=la;o.lo=lo}}
    return o;
  }
  function cleanGo(g){
    if(!g||typeof g!=='object'||num(g.t)===null)return null;
    return {c:okId(g.c)?g.c:'',at:num(g.at)||g.t,t:g.t};
  }
  function cleanJoin(j){
    if(!j||typeof j!=='object'||num(j.t)===null)return null;
    var to=str(j.to,20);return to?{to:to,t:j.t}:null;
  }
  /* 古くなった自分のデータは、送らない(走ってる 6時間、走ろうぜ 3時間、合流 2時間) */
  var LIM={run:6*3600000,go:3*3600000,join:2*3600000};
  function fresh(k,v){return v&&typeof v==='object'&&typeof v.t==='number'&&Date.now()-v.t<LIM[k]?v:null}
  function body(){return {nick:str(me.nick,20),on:true,t:TS,run:cleanRun(fresh('run',me.run)),go:cleanGo(fresh('go',me.go)),join:cleanJoin(fresh('join',me.join))}}
  /* 開いている間、1分ごとに見て、古くなった自分のデータをデータベースから消す */
  /* 6時間より古い、ほかの人の登録を消す(ルールで、古いものだけ消してよいことにしてある)。
     ルールが古いままなら、断られるだけで、アプリは止まらない。 */
  var tried={};
  function sweepOld(base,all){
    var t0=now();
    Object.keys(all||{}).forEach(function(id){
      var v=all[id];if(id===uid||tried[id]||!okUid(id))return;
      if(v&&typeof v==='object'&&typeof v.t==='number'&&t0-v.t<6*3600000)return;
      tried[id]=1;db.ref(base+'peers/'+id).remove().catch(function(){});
    });
  }
  function okUid(v){return typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v)}
  function sweepMine(){
    if(!ref)return;
    var gone={};['run','go','join'].forEach(function(k){if(me[k]&&!fresh(k,me[k])){gone[k]=null;me[k]=null}});
    if(Object.keys(gone).length)ref.update(gone).catch(function(){});
  }
  var room={presence:function(p){
    try{
      Object.keys(p||{}).forEach(function(k){if(k in me)me[k]=p[k]});
      if(!ref)return Promise.resolve();
      return ref.set(body());
    }catch(e){return Promise.reject(e)}
  }};
  /* 届いた中身を、画面の形に直す。2時間より古いものは出さない。 */
  function toPeers(all){
    var out=[],t0=now();
    Object.keys(all||{}).forEach(function(id){
      var v=all[id];if(!v||typeof v!=='object')return;
      if(typeof v.t!=='number'||t0-v.t>OLD)return;
      var n=str(v.nick,12);if(!n)return;
      var r=null,g=null,j=null;
      if(v.run&&typeof v.run==='object'&&num(v.run.t)!==null){
        r={t:v.run.t,rest:!!v.run.rest,course:str(v.run.course,40),cid:okId(v.run.cid)?v.run.cid:'',area:str(v.run.area,20)};
        if(num(v.run.la)!==null&&num(v.run.lo)!==null)r.loc='https://www.google.com/maps/search/?api=1&query='+r05(v.run.la)+'%2C'+r05(v.run.lo);
      }
      if(v.go&&typeof v.go==='object'&&num(v.go.t)!==null)g={c:okId(v.go.c)?v.go.c:'',at:num(v.go.at)||v.go.t,t:v.go.t};
      if(v.join&&typeof v.join==='object'&&num(v.join.t)!==null&&typeof v.join.to==='string')j={to:str(v.join.to,12),t:v.join.t};
      var mine=id===uid;
      out.push({peer:id,by:id,kind:'viewer',isMe:mine,away:!mine&&(v.on!==true||t0-v.t>150000),presence:{nick:n,run:r,go:g,join:j}});
    });
    return out;
  }
  var lastAll=null;
  function apply(){
    if(!lastAll)return;
    try{lastPeers=toPeers(lastAll);renderWho(lastPeers);renderGo(lastPeers);renderRun(lastPeers)}catch(e){}
  }
  function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  if(!nick)document.getElementById('gate').hidden=false;
  /* グループに入っていない間は、Firebase につながない。 */
  var ready=!group?Promise.resolve():((window.firebase&&window.firebase.database&&window.firebase.auth)?Promise.resolve():load(SDK+'firebase-app-compat.js').then(function(){return Promise.all([load(SDK+'firebase-auth-compat.js'),load(SDK+'firebase-database-compat.js')])})).then(connect);
  if(takeHash()||!group)return;
  ready.catch(function(e){
    var c=String(e&&e.code||'');
    el('grp-state').textContent=/operation-not-allowed|configuration-not-found|admin-restricted/.test(c)?'グループの準備が、まだできていません。(管理する人: 匿名ログインをオンにしてください)':'グループに、つながりませんでした。電波のよい所で、開き直してください。';
  });
  function connect(){
    var app=(firebase.apps&&firebase.apps.length)?firebase.app():firebase.initializeApp(C);
    /* だれの登録かを見分けるための、見えないログイン。名前やメールは使わない。 */
    return app.auth().signInAnonymously().then(function(cr){uid=cr.user.uid;db=app.database();begin()});
  }
  function begin(){
    var base='ore/groups/'+group+'/';
    TS=firebase.database.ServerValue.TIMESTAMP;
    ref=db.ref(base+'peers/'+uid);
    db.ref('.info/serverTimeOffset').on('value',function(s){off=Number(s.val())||0},function(){});
    db.ref('.info/connected').on('value',function(s){
      if(s.val()!==true||!ref)return;
      /* 先に登録する。登録がないうちに予約すると、ルールに断られて登録も止まる。 */
      var r1=ref;r1.set(body()).then(function(){if(ref===r1)return r1.onDisconnect().update({on:false})}).catch(function(){});
    },function(){});
    roomRef=room;
    document.getElementById('who-box').hidden=false;
    db.ref(base+'peers').on('value',function(s){lastAll=s.val()||{};sweepOld(base,lastAll);el('grp-state').textContent='グループに入っています。';apply()},function(){document.getElementById('who-box').hidden=true;el('grp-state').textContent='グループを読めませんでした。(管理する人: データベースのルールを確かめてください)'});
    setInterval(apply,20000);
    /* アプリを開いている間だけ、時刻を新しくする(1分ごと)。電池と熱のために、5秒ごとから変えた。 */
    function beat(){if(document.visibilityState==='visible'&&ref)ref.update({on:true,t:TS}).catch(function(){})}
    setInterval(beat,60000);
    sweepMine();setInterval(sweepMine,60000);
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){if(ref)ref.update({on:false}).catch(function(){})}else beat()});
    window.addEventListener('pagehide',function(){try{if(ref)ref.update({on:false})}catch(e){}});
    /* 走った記録(みんなの記録) */
    cloudDb={doc:function(path){return {set:function(o){
      try{
        var src=o&&o.ran&&typeof o.ran==='object'?o.ran:{},r={};
        Object.keys(src).forEach(function(k){if(okId(k)&&courses.some(function(c){return c.id===k})&&/^\d{4}-\d{2}-\d{2}$/.test(String(src[k])))r[k]=String(src[k])});
        return db.ref(base+path).set({nick:str(o.nick,20),ran:r,updated:TS});
      }catch(e){return Promise.reject(e)}
    }}}};
    myId=uid;
    document.getElementById('share-box').hidden=false;
    document.getElementById('ran-note').textContent='ニックネームを登録すると、グループの友達と共有されます。';
    db.ref(base+'rides').on('value',function(s){
      var v=s.val()||{};
      try{renderShare(Object.keys(v).filter(function(id){return v[id]&&typeof v[id]==='object'}).map(function(id){return {id:id,data:function(){return v[id]}}}))}catch(e){}
    },function(){setMsg('共有の一覧を読めませんでした。')});
    if(nick)pushMine();
  }
  }catch(e){}
})();

