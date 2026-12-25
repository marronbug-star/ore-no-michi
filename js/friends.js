/* 俺の道: ニックネーム・走ろうぜ・いま見ている人・おまかせ・起動 */
function mp(box,cb,after,title){

  var old=box.querySelector('.mpbox');if(old)old.remove();
  var d=document.createElement('div');d.className='mpbox';d.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;padding:14px;border:1px solid var(--line2);border-radius:18px;background:var(--surface2)';var hd=document.createElement('div');hd.style.cssText='flex-basis:100%;font-weight:800;font-size:15px';hd.textContent=title||'いま近い町を、1つ押してください';d.appendChild(hd);
  [['札幌',43.06,141.35],['千歳',42.82,141.65],['苫小牧',42.63,141.61],['小樽',43.19,141.00],['室蘭',42.32,140.97],['函館',41.77,140.73],['旭川',43.77,142.37],['帯広',42.92,143.20],['釧路',42.98,144.38],['網走',44.02,144.27],['稚内',45.41,141.67]].forEach(function(c){
    var b=document.createElement('button');b.type='button';b.className='btn sm ghost';b.style.minHeight='46px';b.textContent=c[0];
    b.addEventListener('click',function(){d.remove();cb(c[1],c[2],c[0])});d.appendChild(b)
  });
  if(title){var cx=document.createElement('button');cx.type='button';cx.className='btn sm ghost';cx.style.minHeight='46px';cx.textContent='やめる(場所は出さない)';cx.addEventListener('click',function(){d.remove()});d.appendChild(cx)}
  if(after&&after.parentNode===box)box.insertBefore(d,after.nextSibling);else box.appendChild(d);
}
function updRanLine(){
  var a=document.getElementById('ran-line');if(!a)return;
  var ids=ranIds().sort(function(x,y){return String(ran[y]).localeCompare(String(ran[x]))});
  a.hidden=!ids.length;if(!ids.length)return;
  var tot=0;ids.forEach(function(id){tot+=kmNum(courses.filter(function(c){return c.id===id})[0])});
  var lc=courses.filter(function(c){return c.id===ids[0]})[0];
  var t=(nick||'俺')+'の走った記録: '+ids.length+'回、往復の合計 約'+tot+'km。さいごに: '+String(ran[ids[0]]).slice(5).replace('-','/')+' '+lc.name+'\n'+APP_URL+'?openExternalBrowser=1';
  a.href='https://line.me/R/msg/text/?'+encodeURIComponent(t);
}
var _rr=renderRan;renderRan=function(){_rr();renderMemos();updRanLine();var bs=document.getElementById('ran-box-sum');if(bs){var bn=ranIds().length;bs.textContent=bn?(bn+'回'):''}};
renderRan();
var NICK_KEY='tour_nick_v1',nick='',cloudDb=null,myId=null,loadedOwn=false;
try{nick=localStorage.getItem(NICK_KEY)||''}catch(e){nick=''}
function pushMine(){
  if(!cloudDb||!myId||!nick)return;
  cloudDb.doc('rides/'+myId).set({nick:nick,ran:ran,updated:Date.now()}).then(function(){setMsg('友達と共有しました。')},function(){setMsg('共有に失敗しました。あとで、もう一度ためしてください。')});
}
function setMsg(t){document.getElementById('nick-msg').textContent=t}
function renderShare(docs){
  var ul=document.getElementById('share-list');ul.textContent='';
  var rows=[];
  docs.forEach(function(d){
    var v=d.data()||{};var r=v.ran&&typeof v.ran==='object'?v.ran:{};
    var ids=Object.keys(r).filter(function(id){return courses.some(function(c){return c.id===id})});
    rows.push({id:d.id,nick:String(v.nick||'').slice(0,12)||'なまえなし',n:ids.length,r:r,ids:ids});
  });
  rows.sort(function(a,b){return b.n-a.n});
  if(!rows.length){var e=document.createElement('li');e.textContent='まだ、だれも登録していません。';ul.appendChild(e);return}
  rows.forEach(function(x){
    var li=document.createElement('li');
    var b=document.createElement('b');b.textContent=x.nick+(x.id===myId?'(あなた)':'');b.style.color=nickColor(x.nick);
    var t=document.createElement('span');
    var last=x.ids.sort(function(a,b){return String(x.r[b]).localeCompare(String(x.r[a]))})[0];
    if(last){var c=courses.filter(function(k){return k.id===last})[0];t.textContent=x.n+'回。さいごに: '+String(x.r[last]).slice(5).replace('-','/')}
    else{t.textContent='まだ、走った記録がありません'}
    li.appendChild(b);li.appendChild(t);ul.appendChild(li);
  });
}
function nickColor(t){var h=0;t=String(t);for(var i=0;i<t.length;i++){h=(h*31+t.charCodeAt(i))%360}return 'hsl('+h+',80%,64%)'}
var roomRef=null;
function syncNick(){
  
document.getElementById('nick').value=nick;updLine();
  if(roomRef){roomRef.presence({nick:nick}).catch(function(){})}
}
/* ニックネームをきれいにする: 見えない文字を消し、前後の空白を取り、絵文字を半分に切らずに12文字まで */
function cleanNick(v){v=String(v==null?'':v).replace(/[\u0000-\u001f\u007f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g,'').replace(/^\s+|\s+$/g,'');return Array.from(v).slice(0,12).join('')}
function setNick(v){
  nick=v;try{localStorage.setItem(NICK_KEY,nick)}catch(e){}
  syncNick();document.getElementById('gate').hidden=true;
}
var RUN_MS=6*3600000,runState=null;
try{var _r=JSON.parse(localStorage.getItem('tour_run_v1')||'null');if(_r&&typeof _r.t==='number')runState=_r}catch(e){}
function okLoc(u){
  if(typeof u!=='string'||u.length>300)return '';
  try{
    var x=new URL(u);if(x.protocol!=='https:')return '';
    var h=x.hostname.toLowerCase(),pa=x.pathname;
    var ok=h==='maps.app.goo.gl'||h==='maps.google.com'||h==='maps.apple.com'||h==='line.me'||h==='maps.apple'||
      ((h==='www.google.com'||h==='google.com')&&pa.indexOf('/maps')===0)||(h==='goo.gl'&&pa.indexOf('/maps')===0);
    return ok?x.href:'';
  }catch(e){return ''}
}
function runActive(){return !!(runState&&Date.now()-runState.t<RUN_MS)}
function saveRun(){try{if(runActive())localStorage.setItem('tour_run_v1',JSON.stringify(runState));else localStorage.removeItem('tour_run_v1')}catch(e){}}
function renderRun(peers){
  var box=document.getElementById('run-list');box.textContent='';var n=0,seen={};
  function add(name,t,me,loc,rest,ex){
    var key=name+'|'+t;if(seen[key])return;seen[key]=1;n++;
    var d=document.createElement('div');d.className='runitem';
    var b=document.createElement('b');b.textContent=name+(me?'(あなた)':'');b.style.color=nickColor(name);
    var sp=document.createElement('span');var dt=new Date(Math.min(t,Date.now()));
    sp.textContent=dt.getHours()+'時'+('0'+dt.getMinutes()).slice(-2)+'分から、'+(rest?'休憩中':'走り中')+(typeof exTxt==='function'?exTxt(ex):'');
    d.appendChild(b);d.appendChild(sp);
    var lk=okLoc(loc);if(lk){var a=document.createElement('a');a.className='runlink';a.href=lk;a.target='_blank';a.rel='noopener noreferrer';a.textContent=ex&&(ex.approx||/選んだ町/.test(String(ex.area||'')))?'地図で見る(選んだ町)':'地図で追う';d.appendChild(a)}
    box.appendChild(d);
  }
  (peers||[]).forEach(function(p){
    if(p.kind!=='viewer'||!p.presence)return;var r=p.presence.run;var nm=typeof p.presence.nick==='string'?cleanNick(p.presence.nick):'';
    if(!r||typeof r!=='object'||!nm||typeof r.t!=='number'||Date.now()-r.t>=RUN_MS)return;
    add(nm,r.t,p.isMe,r.loc,r.rest,r);
  });
  if(runActive()&&!roomRef)add(nick||'俺',runState.t,true,runState.loc,runState.rest,runState);
  if(!n){var e=document.createElement('span');e.className='wxsub';e.textContent='いまは、走っている人は、いません。';box.appendChild(e)}
  var lb=document.getElementById('loc-body'),lo=document.getElementById('loc-on');if(lb&&lo)lb.hidden=!(lo.checked&&runActive());
  var rs=document.getElementById('runbox-sum');if(rs)rs.textContent=n?('走り中 '+n+'人'):'';
  document.getElementById('run-start').hidden=runActive();
  document.getElementById('run-stop').hidden=!runActive();
  var rb=document.getElementById('run-rest');if(rb){rb.hidden=!runActive();rb.textContent=(runState&&runState.rest)?'走りに戻る':'休憩中'}
}
(function(){
  document.getElementById('run-start').addEventListener('click',function(){
    runState={t:Date.now()};saveRun();
    if(document.getElementById('loc-on').checked){window.__waitLoc=true;try{window.open('https://www.google.com/maps','_blank','noopener')}catch(e){}}
    if(roomRef){roomRef.presence({run:runState}).catch(function(){})}
    renderRun(lastPeers);renderWho(whoLast);
  });
  var _rrb=document.getElementById('run-rest');if(_rrb)_rrb.addEventListener('click',function(){
    if(!runActive())return;
    if(runState.rest){delete runState.rest}else{runState.rest=true}
    saveRun();
    if(roomRef){roomRef.presence({run:runState}).catch(function(){})}
    renderRun(lastPeers);renderWho(whoLast);
  });
  document.getElementById('run-stop').addEventListener('click',function(){
    runState=null;saveRun();
    if(roomRef){roomRef.presence({run:null}).catch(function(){})}
    lurl.value='';lon.checked=false;lbody.hidden=true;lmsg.textContent='';waitLoc=false;
    renderRun(lastPeers);renderWho(whoLast);
  });
  var lon=document.getElementById('loc-on'),lbody=document.getElementById('loc-body'),lmsg=document.getElementById('loc-msg'),lurl=document.getElementById('loc-url');
  lon.checked=false;
  lon.addEventListener('change',function(){
    lmsg.textContent='';if(!lon.checked)waitLoc=false;
    if(!lon.checked&&runState&&runState.loc){delete runState.loc;saveRun();if(roomRef)roomRef.presence({run:runState}).catch(function(){});}
    renderRun(lastPeers);
  });
  Object.defineProperty(window,'__waitLoc',{get:function(){return waitLoc},set:function(v){waitLoc=v},configurable:true});
  var waitLoc=false;
  function autoLoc(){
    if(!waitLoc||!runActive()||runState.loc)return;
    if(!(navigator.clipboard&&navigator.clipboard.readText))return;
    navigator.clipboard.readText().then(function(t){
      var u=okLoc((t||'').replace(/^\s+|\s+$/g,''));
      if(u&&waitLoc&&runActive()&&!runState.loc){lurl.value=u;waitLoc=false;sendLoc()}
    }).catch(function(){});
  }
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')setTimeout(autoLoc,300)});
  window.addEventListener('focus',function(){setTimeout(autoLoc,300)});
  function sendLoc(){
    if(!runActive()){lmsg.textContent='先に、「走ってるぜ!」を押してください。';return}
    var u=okLoc(lurl.value.replace(/^\s+|\s+$/g,''));
    if(!u){lmsg.textContent='このリンクは使えません。地図アプリの共有リンクを貼ってください。';return}
    var mm=u.match(/(?:@|[?&](?:q|query|ll|center|destination)=)(-?\d{1,2}\.\d+)(?:,|%2C)\s*(-?\d{1,3}\.\d+)/i);
    if(mm&&Math.abs(+mm[1])<=90&&Math.abs(+mm[2])<=180){var la=Math.round(+mm[1]*1000)/1000,lo=Math.round(+mm[2]*1000)/1000;runState.loc='https://www.google.com/maps/search/?api=1&query='+la+'%2C'+lo;runState.manual=Date.now();runState.approx=false;runState.area=areaName(la,lo)}
    else{lmsg.textContent='このリンクからは場所が読み取れないので、友達には届きません。地図アプリで「位置を共有」したリンクを、LINEで直接送ってください。';return}
    saveRun();
    if(roomRef){roomRef.presence({run:runState}).then(function(){lmsg.textContent='友達に、出しました。'}).catch(function(){lmsg.textContent='出せませんでした。'})}
    else lmsg.textContent='この画面だけに出しました。友達には、まだ出ません。';
    renderRun(lastPeers);
  }
  document.getElementById('loc-send').addEventListener('click',sendLoc);
  document.getElementById('loc-paste').addEventListener('click',function(){
    if(!runActive()){lmsg.textContent='先に、「走ってるぜ!」を押してください。';return}
    if(navigator.clipboard&&navigator.clipboard.readText){
      navigator.clipboard.readText().then(function(t){lurl.value=(t||'').replace(/^\s+|\s+$/g,'');sendLoc()}).catch(function(){lmsg.textContent='コピーを読めませんでした。下の欄に貼って、「出す」を押してください。'});
    }else{lmsg.textContent='下の欄に貼って、「出す」を押してください。'}
  });
  renderRun([]);setInterval(function(){if(runState&&!runActive()){runState=null;saveRun();if(roomRef)roomRef.presence({run:null}).catch(function(){})}renderRun(lastPeers);renderWho(whoLast)},60000);
})();

var whoAll=false,whoLast=[];
function renderWho(peers){
  peers=peers||[];whoLast=peers;
  var box=document.getElementById('who-list');box.textContent='';var seen={},list=[];
  peers.forEach(function(p){
    if(p.kind!=='viewer'||p.away)return;
    var n=p.presence&&typeof p.presence.nick==='string'?cleanNick(p.presence.nick):'';
    if(!n)return;
    var key=(p.by||p.peer)+'|'+n;if(seen[key])return;seen[key]=1;
    var rr=p.presence&&p.presence.run;list.push({n:n,me:!!p.isMe,run:!!(rr&&typeof rr==='object'&&typeof rr.t==='number'&&Date.now()-rr.t<RUN_MS),rest:!!(rr&&rr.rest)});
  });
  list.sort(function(a,b){return (b.me?1:0)-(a.me?1:0)});
  var ttl=document.getElementById('who-ttl');if(ttl){ttl.textContent='いま見ている人 '+list.length+'人';ttl.style.display=list.length>1?'':'none'}
  if(!list.length){var e=document.createElement('span');e.className='wxsub';e.textContent='いまは、だれも見ていません。';box.appendChild(e);return}
  var LIM=4,shown=whoAll?list:list.slice(0,LIM);
  shown.forEach(function(x){
    var c=document.createElement('span');c.className='whoc';c.style.setProperty('--pc',nickColor(x.n));
    var d=document.createElement('i');var t=document.createElement('span');t.textContent=x.n+(x.me?'(あなた)':'');t.style.color='#eef1ee';
    if(x.run){var rs2=document.createElement('b');rs2.textContent=x.rest?' 休憩中':' 走り中';rs2.style.cssText='font-weight:900;color:'+(x.rest?'#e7bf55':'#ec5f3f')+';text-shadow:0 0 6px '+(x.rest?'rgba(255,210,74,.5)':'rgba(255,77,94,.55)');t.appendChild(rs2)}
    c.appendChild(d);c.appendChild(t);box.appendChild(c);
  });
  if(list.length>LIM){
    var m=document.createElement('button');m.type='button';m.className='whomore';
    m.textContent=whoAll?'とじる':'ほか'+(list.length-LIM)+'人';
    m.addEventListener('click',function(){whoAll=!whoAll;renderWho(whoLast)});
    box.appendChild(m);
  }
}
var lastPeers=[],goState=null,PAGE_URL=APP_URL+'?openExternalBrowser=1';
function goWhenText(g){var d=g.at-Date.now();if(d<=5*60000)return '今から';var t=new Date(g.at),n=new Date();var day=(t.getFullYear()!==n.getFullYear()||t.getMonth()!==n.getMonth()||t.getDate()!==n.getDate())?(t.getMonth()+1)+'/'+t.getDate()+' ':'';return day+t.getHours()+':'+('0'+t.getMinutes()).slice(-2)+'ごろ出発'}
function goCourse(id){return courses.filter(function(c){return c.id===id})[0]}
function goText(){
  var c=null;var w=parseInt(document.getElementById('go-when').value,10)||0;
  var at=new Date(Date.now()+w*3600000),hm=at.getHours()+':'+('0'+at.getMinutes()).slice(-2);
  return (nick||'俺')+': '+(w?w+'時間後('+hm+'ごろ)に':'今から('+hm+'ごろ)')+'走ろうぜ!'+(c?'('+c.name+')':'')+'\n'+PAGE_URL;
}
function updLine(){document.getElementById('go-line').href='https://line.me/R/msg/text/?'+encodeURIComponent(goText())}
document.getElementById('go-line').addEventListener('click',function(){try{updLine()}catch(e){}},true);
function renderGo(peers){
  var box=document.getElementById('go-list');box.textContent='';var seen={},n=0;
  function add(name,g,me){
    var key=name+'|'+g.t;if(seen[key])return;seen[key]=1;n++;
    var d=document.createElement('div');d.className='goitem';
    var hd=document.createElement('div');hd.textContent='今から走ろうぜ!';hd.style.cssText='font-size:20px;font-weight:900;color:#ff7a3a;margin-bottom:4px';d.appendChild(hd);
    var b=document.createElement('b');b.textContent=name+(me?'(あなた)':'');b.style.color=nickColor(name);
    var t=document.createElement('span');var c=goCourse(g.c);
    t.textContent=goWhenText(g)+'、走ろうぜ!'+(c?' '+c.name+'(約'+kmNum(c)+'km)':'');
    d.appendChild(b);d.appendChild(t);box.appendChild(d);
  }
  (peers||[]).forEach(function(p){
    if(p.kind!=='viewer'||!p.presence)return;var g=p.presence.go;var nm=typeof p.presence.nick==='string'?cleanNick(p.presence.nick):'';
    if(!g||typeof g!=='object'||!nm||typeof g.t!=='number'||Date.now()-g.t>3*3600000)return;
    add(nm,{c:typeof g.c==='string'?g.c:'',at:Number(g.at)||g.t,t:g.t},p.isMe);
  });
  if(goState&&!roomRef&&Date.now()-goState.t<3*3600000)add(nick||'俺',goState,true);
  if(!n){var e=document.createElement('span');e.className='wxsub';e.textContent='いまは、走ろうぜの知らせは、ありません。';box.appendChild(e)}
}
(function(){
  var gb=document.getElementById('gobox'),h3=gb&&gb.querySelector('h3');
  var st=document.createElement('div');st.id='go-status';st.style.cssText='margin:6px 0 12px;padding:12px 14px;border-radius:14px;font-weight:900;text-align:center;transition:all .2s';
  if(h3)h3.parentNode.insertBefore(st,h3.nextSibling);
  window.__goStatus=function(){
    var on=goState&&Date.now()-goState.t<3*3600000;
    if(on){st.textContent='今から走ろうぜ!';st.style.cssText+=';font-size:24px;letter-spacing:.06em;font-family:var(--display);color:#fff;background:#ec5f3f;border:1px solid #ec5f3f;box-shadow:0 10px 28px rgba(236,95,63,.35)'}
    else{st.textContent='いまは、走ろうぜを出していません';st.style.cssText+=';font-size:15px;color:#8e9a9c;background:transparent;border:1px dashed #2e3a3f;box-shadow:none'}
  };
  window.__goStatus();
})();
(function(){
  ['go-when'].forEach(function(id){document.getElementById(id).addEventListener('change',updLine)});
  document.getElementById('go-btn').addEventListener('click',function(){
    var w=parseInt(document.getElementById('go-when').value,10)||0;
    goState={c:'',at:Date.now()+w*3600000,t:Date.now()};
    if(roomRef){roomRef.presence({go:goState}).catch(function(){})}
    renderGo(lastPeers);try{window.__goStatus()}catch(e){}
  });
  document.getElementById('go-cancel').addEventListener('click',function(){
    goState=null;if(roomRef){roomRef.presence({go:null}).catch(function(){})}
    renderGo(lastPeers);try{window.__goStatus()}catch(e){}
  });
  updLine();renderGo([]);setInterval(function(){renderGo(lastPeers)},60000);
})();
document.getElementById('nick').value=nick;
document.getElementById('gate-ok').addEventListener('click',function(){
  var v=cleanNick(document.getElementById('gate-nick').value);
  if(!v){document.getElementById('gate-msg').textContent='ニックネームを入れてください。';return}
  setNick(v);pushMine();
});
document.getElementById('nick-save').addEventListener('click',function(){
  var v=cleanNick(document.getElementById('nick').value);
  if(!v){setMsg('ニックネームを入れてください。');return}
  setNick(v);
  var dup=(whoLast||[]).some(function(p){return p&&!p.isMe&&p.presence&&cleanNick(p.presence.nick)===v});
  setMsg(dup?'同じニックネームの人が、グループにいます。合流の知らせがまちがって届くので、少し変えてください。':'登録しています。');pushMine();
});
document.getElementById('km-max').addEventListener('input',function(){
  maxKm=parseInt(this.value,10)||500;
  document.getElementById('km-val').textContent=maxKm;
  renderList();
});
function pickCourse(){
  var pool=courses.filter(function(c){
    var n=kmNum(c);
    return n<=maxKm;
  });
  var fresh=pool.filter(function(c){return hist.indexOf(c.id)<0});
  if(!fresh.length){
    hist=hist.filter(function(id){return !pool.some(function(c){return c.id===id})});
    fresh=pool;
  }
  var c=fresh[Math.floor(Math.random()*fresh.length)];
  hist.push(c.id);saveHist();
  return c;
}
var tierSel=0,spinning=false;
function inTier(c){var n=kmNum(c);if(n>maxKm)return false;return true}
function runAuto(){
  if(spinning)return;
  var pool=courses.filter(inTier);
  var rl=document.getElementById('roul'),res=document.getElementById('auto-result'),btn=document.getElementById('auto-btn');
  rl.hidden=false;
  if(!pool.length){rl.className='roul';rl.textContent='none';res.innerHTML='';return}
  var fresh=pool.filter(function(c){return hist.indexOf(c.id)<0});
  if(!fresh.length){hist=hist.filter(function(id){return !pool.some(function(c){return c.id===id})});fresh=pool}
  var win=fresh[Math.floor(Math.random()*fresh.length)];
  hist.push(win.id);saveHist();
  spinning=true;btn.disabled=true;res.innerHTML='';rl.className='roul spin';try{if(window.__spinHook)__spinHook(win,false,true)}catch(e){}
  var steps=22,i=0;
  (function tick(){
    if(i>=steps){rl.className='roul';rl.textContent=win.name;res.innerHTML=cardHtml(win);btn.textContent='もう一度まわす';btn.disabled=false;spinning=false;try{if(window.__spinHook)__spinHook(win,true);else if(window.__snd)__snd.win()}catch(e){}return}
    var c=(i===steps-1)?win:pool[Math.floor(Math.random()*pool.length)];
    rl.textContent=c.name;i++;try{if(window.__snd)__snd.tick(i)}catch(e){}try{if(window.__spinHook)__spinHook(c,false)}catch(e){}
    setTimeout(tick,60+i*i*0.9);
  })();
}
document.getElementById('auto-btn').addEventListener('click',runAuto);
show('home');

