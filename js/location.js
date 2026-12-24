/* 俺の道: 走ってる・位置・合流するよ・コピー */
(function(){var s=document.createElement('style');s.textContent='#runbox .loccheck,#loc-body{display:none!important}';document.head.appendChild(s)})();
var _oc0=openCourse;openCourse=function(id){_oc0(id);try{window.__lastCourse={name:current.name,id:current.id,t:Date.now()}}catch(e){}};
function exTxt(ex){ex=ex||{};var a=[];if(typeof ex.course==='string'&&ex.course)a.push(ex.course.slice(0,24));if(typeof ex.area==='string'&&ex.area)a.push(ex.area.slice(0,20));return a.length?' / '+a.join(' / '):''}
function areaName(la,lo){
  var best='',bd=1e9,L=[['札幌',43.06,141.35]];
  Object.keys(WXP).forEach(function(k){WXP[k].forEach(function(x){L.push([x[0].replace(/\(.*\)/,''),x[1],x[2]])})});
  L.forEach(function(x){var dy=(x[1]-la)*111,dx=(x[2]-lo)*111*Math.cos(la*Math.PI/180),d=Math.sqrt(dx*dx+dy*dy);if(d<bd){bd=d;best=x[0]}});
  return bd<60?best+'のあたり':'道内のどこか';
}
(function(){
  var rb=document.getElementById('run-start');if(!rb)return;
  rb.addEventListener('click',function(){setTimeout(function(){
    if(!runActive())return;
    var lc=window.__lastCourse;
    if(lc&&Date.now()-lc.t<RUN_MS){runState.course=lc.name;runState.cid=lc.id}
    saveRun();
    if(roomRef){roomRef.presence({run:runState}).catch(function(){})}
    renderRun(lastPeers);
    if(!navigator.geolocation)return;
    try{navigator.geolocation.getCurrentPosition(function(p){
      if(!runActive())return;
      var la=Math.round(p.coords.latitude*1000)/1000,lo=Math.round(p.coords.longitude*1000)/1000;
      runState.area=areaName(p.coords.latitude,p.coords.longitude);runState.approx=false;
      runState.loc='https://www.google.com/maps/search/?api=1&query='+la+'%2C'+lo;
      saveRun();
      if(roomRef){roomRef.presence({run:runState}).catch(function(){})}
      renderRun(lastPeers);renderWho(whoLast);
    },function(){var rbx=document.getElementById('runbox');if(rbx&&runActive())mp(rbx,function(la,lo,nm){if(!runActive())return;runState.approx=true;runState.area=nm?nm+'のあたり(選んだ町)':areaName(la,lo);runState.loc='https://www.google.com/maps/search/?api=1&query='+la+'%2C'+lo;saveRun();if(roomRef){roomRef.presence({run:runState}).catch(function(){})}renderRun(lastPeers);renderWho(whoLast)},null,'現在地が取れませんでした。いま近い町を1つ押してください(あとで現在地が取れたら、自動でなおします)')},{timeout:8000,maximumAge:60000,enableHighAccuracy:false})}catch(e){}
  },0)});
})();

/* クリップボードへコピー(だめなら古いやり方) */
function copyText(t){
  function old(){try{var a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:-100px;opacity:0';document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
  try{if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(t).then(function(){return true},function(){return old()})}catch(e){}
  return Promise.resolve(old());
}
/* 画面の下に、短いお知らせを出す */
function oreToast(t){
  var e=document.getElementById('ore-toast');
  if(!e){e=document.createElement('div');e.id='ore-toast';e.setAttribute('role','status');e.style.cssText='width:max-content;position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:70;max-width:min(400px,calc(100vw - 40px));padding:12px 18px;border-radius:18px;background:#eef1ee;color:#0a0e10;font-size:14px;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.5);transition:opacity .25s;opacity:0;pointer-events:none;text-align:center';document.body.appendChild(e)}
  e.textContent=t;e.style.opacity='1';clearTimeout(e._t);e._t=setTimeout(function(){e.style.opacity='0'},2600);
}
(function(){
 var JK='tour_join_v1',jn=null;try{jn=JSON.parse(localStorage.getItem(JK))}catch(e){}
 if(jn&&Date.now()-jn.t>7200000)jn=null;
 function save(){try{jn?localStorage.setItem(JK,JSON.stringify(jn)):localStorage.removeItem(JK)}catch(e){}}
 function push(){if(roomRef)roomRef.presence({join:jn||null}).catch(function(){})}
 var _rr0=renderRun;
 renderRun=function(peers){_rr0(peers);try{post(peers)}catch(e){}};
 function post(peers){
  document.querySelectorAll('#run-list .runitem').forEach(function(it){
   var b=it.querySelector('b');if(!b)return;
   var me=/\(あなた\)$/.test(b.textContent),nm=b.textContent.replace(/\(あなた\)$/,'');
   var who=[];
   (peers||[]).forEach(function(p){
    var j=p.presence&&p.presence.join,n=p.presence&&typeof p.presence.nick==='string'?cleanNick(p.presence.nick):'';
    if(!p.isMe&&j&&typeof j==='object'&&j.to===nm&&typeof j.t==='number'&&Date.now()-j.t<7200000&&n&&who.indexOf(n)<0)who.push(n)
   });
   if(who.length){var s=document.createElement('div');s.className='wxsub';s.style.color='#5fc89a';s.textContent=who.join('、')+'が、合流しにくるよ';it.appendChild(s)}
   if(!me){
    var on=!!(jn&&jn.to===nm),bt=document.createElement('button');
    bt.type='button';bt.className='btn sm'+(on?'':' ghost');bt.textContent=on?'合流中(やめる)':'今から合流するよ';
    bt.style.cssText='display:block;margin-top:6px;min-height:44px';
    var lk=it.querySelector('a.runlink');bt.onclick=function(){jn=on?null:{to:nm,t:Date.now()};save();push();if(!on){if(lk&&lk.href){copyText(nm+'さんのあたり: '+lk.href).then(function(ok){oreToast(ok?nm+'さんの地図のリンクを、コピーしました':'コピーできませんでした。「地図で追う」を押してください')})}else{oreToast(nm+'さんの場所は、まだ出ていません')}}renderRun(lastPeers)};
    it.appendChild(bt)
   }
  });
 }
 renderRun(lastPeers);
})();

(function(){
 var _rw0=renderWho;
 renderWho=function(peers){
  _rw0(peers);
  try{
   var info={};
   (peers||[]).forEach(function(p){
    if(p.kind!=='viewer'||!p.presence)return;
    var n=typeof p.presence.nick==='string'?cleanNick(p.presence.nick):'',r=p.presence.run;
    if(!n||!r||typeof r!=='object'||typeof r.t!=='number'||Date.now()-r.t>=RUN_MS)return;
    var a=[];if(typeof r.course==='string'&&r.course)a.push(r.course.slice(0,24));if(typeof r.area==='string'&&r.area)a.push(r.area.slice(0,20));
    if(a.length)info[n]=a.join(' / ')
   });
   document.querySelectorAll('#who-list .whoc').forEach(function(c){
    var t=c.querySelector('span');if(!t)return;
    var nm=t.textContent.replace(/\(あなた\)/,'').replace(/ (走り中|休憩中)$/,'');
    if(!info[nm])return;
    var sm=document.createElement('small');sm.style.cssText='display:block;font-size:11px;font-weight:600;opacity:.85';sm.textContent=info[nm];t.appendChild(sm);
   });
  }catch(e){}
 };
})();
(function(){
 function tick(){
  if(!runActive()||document.hidden||!navigator.geolocation||(typeof runState.manual==='number'&&Date.now()-runState.manual<900000))return;
  try{navigator.geolocation.getCurrentPosition(function(p){
   if(!runActive()||(typeof runState.manual==='number'&&Date.now()-runState.manual<900000))return;
   var _pk=document.querySelector('#runbox .mpbox');if(_pk)_pk.remove();
   var la=Math.round(p.coords.latitude*1000)/1000,lo=Math.round(p.coords.longitude*1000)/1000;
   try{var _dl=WXP[runState.cid],_dp=_dl&&_dl[_dl.length-1];if(_dp){var _dy=(_dp[1]-p.coords.latitude)*111,_dx=(_dp[2]-p.coords.longitude)*111*Math.cos(p.coords.latitude*Math.PI/180);window.__near=Math.sqrt(_dx*_dx+_dy*_dy)<30}else window.__near=false}catch(e){window.__near=false}
   var ar=areaName(p.coords.latitude,p.coords.longitude),lk='https://www.google.com/maps/search/?api=1&query='+la+'%2C'+lo;
   if(ar===runState.area&&lk===runState.loc&&!runState.approx)return;
   runState.area=ar;runState.loc=lk;runState.approx=false;runState.manual=0;saveRun();
   if(roomRef){roomRef.presence({run:runState}).catch(function(){})}
   renderRun(lastPeers);renderWho(whoLast);
  },function(){},{timeout:10000,maximumAge:window.__near?20000:240000,enableHighAccuracy:false})}catch(e){}
 }
 window.__locTick=tick;
 (function lp(){setTimeout(function(){tick();lp()},window.__near?60000:300000)})();
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')setTimeout(tick,1500)});
})();
