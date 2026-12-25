/* 俺の道: お知らせ(雨・地震)・音・小物 */
(function(){
  var v=document.getElementById('eki-view'),l=document.getElementById('st-list');if(!v||!l)return;
  var w=document.getElementById('eki-all-btn');if(w&&w.parentNode&&w.parentNode!==v)v.appendChild(w.parentNode);
  var ek=l.querySelectorAll('.sti[data-k="eki"]');
  Array.prototype.forEach.call(ek,function(e){if(e.parentNode)e.parentNode.removeChild(e)});
  var hd=document.querySelector('#v-shop .nearh');if(hd)hd.textContent='立ち寄り場所(ガソリン・お店)';
})();
/* === 雨宿りボタン & 地震のお知らせ === */
(function(){
  var css=document.createElement('style');
  css.textContent='.alertbar{margin:12px 20px;padding:16px 18px;border-radius:18px;border:1px solid;font-size:15px;line-height:1.5}'
   +'.alertbar b{font-size:17px;font-family:var(--display);font-weight:900;letter-spacing:.04em;display:block;margin-bottom:4px}'
   +'.alertbar.rain{background:#0f1a21;border-color:#2f5468;color:#e3edf2}'
   +'.alertbar.quake{background:#1a1311;border-color:rgba(236,95,63,.6);color:#f6e9e4}'
   +'.alertbar .ab{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}'
   +'.alertbar .ab a{flex:1;min-width:30%;text-align:center;padding:16px 8px;min-height:60px;box-sizing:border-box;border-radius:999px;background:#eef1ee;color:#0a0e10;font-weight:700;text-decoration:none;font-size:15px}'
   +'.alertbar small{display:block;margin-top:8px;opacity:.75;font-size:12px}'
   +'.alertbar{position:relative}.alertbar .abx{float:right;margin:-6px -6px 4px 8px;min-height:44px;min-width:64px;padding:0 12px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:700;opacity:.8;cursor:pointer}';
  document.head.appendChild(css);
  var slots=[];
  ['v-home','v-shop'].forEach(function(id){
    var v=document.getElementById(id);if(!v)return;
    var box=document.createElement('div');box.className='alertslot';box.style.position=id==='v-home'?'relative':'';
    v.insertBefore(box,v.firstChild);slots.push(box);
  });
  var rainEl=null,quakeEl=null;
  function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  /* とじる: 雨は1時間、地震はその地震の間、出さない */
  var DK='ore_alert_hide_v1';
  function hid(){try{return JSON.parse(sessionStorage.getItem(DK)||'{}')||{}}catch(x){return {}}}
  function hide(k,v){var h=hid();h[k]=v;try{sessionStorage.setItem(DK,JSON.stringify(h))}catch(x){}}
  function closeBtn(kind){var b=mk('button','abx','とじる');b.type='button';b.setAttribute('data-abx',kind);b.setAttribute('aria-label','このお知らせをとじる');return b}
  document.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('[data-abx]');if(!b)return;var k=b.getAttribute('data-abx');
    if(k==='rain'){hide('rain',Date.now()+3600000);rainEl=null}else{hide('quake',quakeEl&&quakeEl.getAttribute('data-qid'));quakeEl=null}render()});
  function render(){
    var h=hid();
    if(rainEl&&h.rain&&Date.now()<h.rain)rainEl=null;
    if(quakeEl&&h.quake&&h.quake===quakeEl.getAttribute('data-qid'))quakeEl=null;
    slots.forEach(function(s,i){
      while(s.firstChild)s.removeChild(s.firstChild);
      if(quakeEl)s.appendChild(quakeEl.cloneNode(true));
      if(rainEl)s.appendChild(rainEl.cloneNode(true));
    });
  }
  function mapUrl(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}
  function setRain(pct,hr){
    if(pct==null){rainEl=null;render();return}
    var d=mk('div','alertbar rain');d.appendChild(closeBtn('rain'));
    d.appendChild(mk('b','', '雨が近いかも('+pct+'%)'));
    d.appendChild(mk('span','', (hr===jst().getHours()?'いま':hr+'時ごろ')+'、雨の確率が高めです。屋根のある場所を、いまの場所の近くで探せます。'));
    var ab=mk('div','ab');
    [['道の駅','道の駅'],['コンビニ','コンビニ'],['ガソリンスタンド','スタンド']].forEach(function(x){
      var a=mk('a','',x[1]);a.href=mapUrl(x[0]);a.setAttribute('data-nearq',x[0]);a.target='_blank';a.rel='noopener';ab.appendChild(a)});
    d.appendChild(ab);
    d.appendChild(mk('small','','雨の予報は目安です。路面や空を見て判断してください。'));
    rainEl=d;render();
  }
  var SC={10:'1',20:'2',30:'3',40:'4',45:'5弱',50:'5強',55:'6弱',60:'6強',70:'7'};
  function setQuake(q){
    if(!q){quakeEl=null;render();return}
    var d=mk('div','alertbar quake');d.setAttribute('data-qid',q.time+'|'+q.where);d.appendChild(closeBtn('quake'));
    d.appendChild(mk('b','','地震がありました(北海道で最大震度'+q.sc+')'));
    d.appendChild(mk('span','',q.time+'ごろ ・ 震源:'+q.where+(q.tsunami?' ・ 津波に注意':'')+'。まず安全な場所に止まって、周りを見てください。'));
    d.appendChild(mk('small','','気象庁の発表をもとにした「あとから知らせる」情報です。揺れの前に知らせる緊急地震速報は、スマホ本体の警報を使ってください。'));
    quakeEl=d;render();
  }
  function jst(){return new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000)}
  function p2(n){return ('0'+n).slice(-2)}
  function checkRain(){
    if(!navigator.geolocation)return;
    var go=function(){
      navigator.geolocation.getCurrentPosition(function(p){
        window.__herePos={la:p.coords.latitude,lo:p.coords.longitude,t:Date.now()};
        var la=Math.round(p.coords.latitude*100)/100,lo=Math.round(p.coords.longitude*100)/100;
        var u='https://api.open-meteo.com/v1/forecast?latitude='+la+'&longitude='+lo+'&hourly=precipitation_probability&timezone=Asia%2FTokyo&forecast_days=2';
        fetch(u).then(function(r){return r.json()}).then(function(j){
          var t=j.hourly.time,pr=j.hourly.precipitation_probability,n=jst();
          var key=n.getFullYear()+'-'+p2(n.getMonth()+1)+'-'+p2(n.getDate())+'T'+p2(n.getHours())+':00';
          var k=t.indexOf(key);if(k<0){setRain(null);return}
          var mx=-1,at=0;for(var i=k;i<=k+3&&i<pr.length;i++){if(pr[i]!=null&&pr[i]>mx){mx=pr[i];at=i}}
          if(mx>=60)setRain(mx,parseInt(t[at].slice(11,13),10));else setRain(null);
        }).catch(function(){})
      },function(){},{timeout:8000,maximumAge:600000,enableHighAccuracy:false});
    };
    if(navigator.permissions&&navigator.permissions.query){
      navigator.permissions.query({name:'geolocation'}).then(function(s){if(s.state==='granted')go()}).catch(function(){})
    }
  }
  function checkQuake(){
    fetch('https://api.p2pquake.net/v2/history?codes=551&limit=10').then(function(r){return r.json()}).then(function(a){
      var now=Date.now(),hit=null;
      for(var i=0;i<a.length;i++){
        var e=a[i],q=e.earthquake;if(!q||!q.time)continue;
        var t=new Date(q.time.replace(/\//g,'-').replace(' ','T')+'+09:00').getTime();
        if(isNaN(t)||now-t>3*3600*1000)continue;
        /* 北海道の中で、いちばん強かった揺れで決める(よその県の強い揺れで知らせない) */
        var ms=-1;(e.points||[]).forEach(function(p){if(p.pref==='北海道'&&p.scale>ms)ms=p.scale});
        if(ms<40)continue;
        var d=new Date(t+(new Date().getTimezoneOffset()+540)*60000);
        hit={sc:SC[ms]||String(ms),time:d.getHours()+':'+p2(d.getMinutes()),where:(q.hypocenter&&q.hypocenter.name)||'調査中',tsunami:q.domesticTsunami&&q.domesticTsunami!=='None'&&q.domesticTsunami!=='Unknown'&&q.domesticTsunami!=='Checking'};
        break;
      }
      setQuake(hit);
    }).catch(function(){})
  }
  var lastAll=0;function all(){lastAll=Date.now();checkRain();checkQuake()}
  all();setInterval(all,15*60000);
  /* アプリにもどったとき: 2分以上たっていたら調べ直す(何度も出入りしても、通信とGPSを使いすぎない) */
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&Date.now()-lastAll>2*60000)all()});
  window.__alertTest={setRain:setRain,setQuake:setQuake};
})();
/* === 走ろうぜ: 友達の画面の一番上にお知らせ === */
(function(){
  var css=document.createElement('style');
  css.textContent='.lonely{margin:12px 20px;padding:16px 18px;border-radius:18px;border:1px solid rgba(236,95,63,.6);background:#1a1311;color:#f6e9e4;font-size:16px;line-height:1.5}.lonely b{display:block;font-size:19px;margin-bottom:2px}';
  document.head.appendChild(css);
  var v=document.getElementById('v-home');if(!v)return;
  var slot=document.createElement('div');slot.id='lonely-slot';
  var first=v.querySelector('.alertslot');
  if(first&&first.nextSibling)v.insertBefore(slot,first.nextSibling);else v.insertBefore(slot,v.firstChild);
  var base=renderGo;
  function show(peers){
    while(slot.firstChild)slot.removeChild(slot.firstChild);
    var seen={};
    (peers||[]).forEach(function(p){
      if(p.isMe||p.kind!=='viewer'||!p.presence)return;
      var g=p.presence.go,nm=typeof p.presence.nick==='string'?p.presence.nick.slice(0,12):'';
      if(!g||typeof g!=='object'||!nm||typeof g.t!=='number'||Date.now()-g.t>3*3600000)return;
      var at=Number(g.at)||g.t;
      if(Date.now()-at>30*60000)return;
      if(seen[nm])return;seen[nm]=1;
      var d=document.createElement('div');d.className='lonely';
      var hd=document.createElement('div');hd.textContent='今から走ろうぜ!';hd.style.cssText='font-size:24px;font-weight:900;color:#ffb04a;margin-bottom:4px';d.appendChild(hd);
      var b=document.createElement('b');b.textContent=nm+'さんが寂しがっています';
      var s=document.createElement('span');s.textContent=goWhenText({at:at,t:g.t})+'、走ろうぜ!';
      d.appendChild(b);d.appendChild(s);slot.appendChild(d);
    });
  }
  renderGo=function(peers){base(peers);try{show(peers)}catch(e){}};
  window.__lonelyTest=function(peers){show(peers)};
})();
/* === ホームの一番下: 管理画面へのボタン === */
(function(){
  var v=document.getElementById('v-home');if(!v)return;
  var w=document.createElement('div');w.style.cssText='padding:28px 20px 40px;text-align:center';
  var a=document.createElement('a');a.href='admin.html';a.textContent='管理画面(自分用)';
  a.style.cssText='display:inline-block;min-height:52px;line-height:52px;padding:0 22px;border-radius:999px;border:1px solid #2e3a3f;color:#8e9a9c;text-decoration:none;font-size:14px';
  w.appendChild(a);v.appendChild(w);
})();
/* === 地図の近くにも、距離のつまみ(おまかせコースのつまみと連動) === */
(function(){
  var main=document.getElementById('km-max'),cl=document.getElementById('course-list');if(!main||!cl)return;
  var map=cl.previousElementSibling,tabs=map&&map.previousElementSibling;if(!tabs||!tabs.parentNode)return;
  var box=document.createElement('div');box.className='kmsel';box.style.margin='0 20px 12px';
  var lab=document.createElement('label');lab.setAttribute('for','km-max2');lab.appendChild(document.createTextNode('往復の距離 '));
  var b=document.createElement('b');b.id='km-val2';b.textContent=main.value;lab.appendChild(b);lab.appendChild(document.createTextNode('km まで'));
  var r=document.createElement('input');r.type='range';r.id='km-max2';r.min=main.min;r.max=main.max;r.step=main.step;r.value=main.value;
  var sc=document.createElement('div');sc.className='kmscale';
  [main.min,main.max+'km'].forEach(function(t){var s=document.createElement('span');s.textContent=t;sc.appendChild(s)});
  box.appendChild(lab);box.appendChild(r);box.appendChild(sc);
  tabs.parentNode.insertBefore(box,tabs);
  r.addEventListener('input',function(){b.textContent=r.value;main.value=r.value;main.dispatchEvent(new Event('input'))});
  main.addEventListener('input',function(){r.value=main.value;b.textContent=main.value});
})();
/* === おまかせコースを、一覧と地図の下へ移す === */
(function(){
  var t=document.getElementById('auto-title'),cl=document.getElementById('course-list'),sec=document.getElementById('v-courses')||(cl&&cl.closest('section'));
  if(!t||!cl||!sec)return;
  var ids=[t,t.nextElementSibling,document.getElementById('km-max').closest('.kmsel'),document.getElementById('roul'),document.getElementById('auto-btn').parentNode,document.getElementById('auto-result')];
  var sub=ids[1];if(!sub||!sub.classList.contains('auto-sub'))return;
  ids.forEach(function(e){if(e)sec.appendChild(e)});
  t.style.marginTop='40px';
})();
/* === 音(ポチ・カラカラ・ファンファーレ)。音源ファイルは使わず、その場で作る === */
(function(){
  var AC=null,KEY='ore_snd_v1',on=true;
  try{on=localStorage.getItem(KEY)!=='0'}catch(e){}
  function ctx(){
    if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}}
    if(AC&&AC.state==='suspended'){try{AC.resume()}catch(e){}}
    return AC;
  }
  function tone(f,d,type,v,at,f2){
    var c=ctx();if(!c||!on)return;
    var t=c.currentTime+(at||0),o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.15,t+.005);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02);
  }
  window.__snd={
    pop:function(){tone(740,.07,'sine',.16,0,1100)},
    tick:function(i){tone(2800+(i%4)*220,.03,'square',.06)},
    build:function(){
      // 強弱つき: キュイーン(中) → キュイーン(強) → キュキュキュキュキュ(だんだん強く・速く) → キュイーーーン(最強)
      [[0,2600,9000,.6],[.5,3200,10500,1]].forEach(function(q){tone(q[1],.42,'sawtooth',.04*q[3],q[0],q[2]);tone(q[1],.42,'sine',.08*q[3],q[0],q[2]*.85);tone(q[1]/2,.42,'sine',.07*q[3],q[0],q[2]/2)});
      var at=1.02;
      for(var k=0;k<46;k++){var m=.45+k*.022;tone(3800+k*85,.06,'sawtooth',.04*m,at,5200+k*115);tone(3800+k*85,.06,'sine',.09*m,at,5000+k*115);at+=.155-k*.0009}
      tone(3600,.8,'sawtooth',.06,at,13000);tone(3600,.8,'sine',.11,at,11500);tone(1800,.8,'sine',.12,at,6500);
    },
    dive:function(){tone(2600,1.9,'sawtooth',.05,0,150);tone(1900,1.9,'sine',.1,0,110);tone(90,1.9,'sine',.12,0,50)},
    fart:function(){
      var c=ctx();if(!c||!on)return;var t=c.currentTime,d=.62;
      var o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter(),g=c.createGain();
      o.type='sawtooth';o.frequency.setValueAtTime(120,t);o.frequency.linearRampToValueAtTime(95,t+d*.55);o.frequency.exponentialRampToValueAtTime(300,t+d);
      l.type='sine';l.frequency.setValueAtTime(34,t);l.frequency.linearRampToValueAtTime(20,t+d);lg.gain.value=26;l.connect(lg);lg.connect(o.frequency);
      f.type='lowpass';f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1400,t+d);f.Q.value=3;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.95,t+.03);g.gain.setValueAtTime(.95,t+d-.12);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(f);f.connect(g);g.connect(c.destination);o.start(t);l.start(t);o.stop(t+d+.02);l.stop(t+d+.02);
      tone(300,.1,'square',.1,.02,180);tone(240,.14,'sawtooth',.18,d-.16,520);
    },
    ignite:function(){
      var c=ctx();if(!c||!on)return;var t=c.currentTime,n=Math.floor(c.sampleRate*.5),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
      for(var i=0;i<n;i++){var u=i/n;d[i]=(Math.random()*2-1)*Math.min(1,u*8)*Math.pow(1-u,1.6)}
      var src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;f.type='bandpass';f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(2600,t+.4);g.gain.value=.7;
      src.connect(f);f.connect(g);g.connect(c.destination);src.start(t);tone(180,.3,'sine',.3,0,520);
    },
    engine:function(sec){
      var n=Math.floor(sec/.09);
      for(var i=0;i<n;i++){var u=i/n;tone(62+u*30+(i%2)*9,.1,'sawtooth',.09*(1-u*.5),i*.09,70+u*40);tone(124+u*50,.08,'square',.025,i*.09)}
    },
    cheer:function(){[523,659,784,1047].forEach(function(f,k){tone(f,.35,'triangle',.16,k*.07)});tone(1568,.5,'sine',.1,.28)},
    boom:function(big){
      if(big===false)big=false;else big=big!==0;
      var c=ctx();if(!c||!on)return;var t=c.currentTime,n=Math.floor(c.sampleRate*(big?1.6:.5)),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
      for(var i=0;i<n;i++){var u=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-u,big?3:4)}
      var src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=buf;f.type='lowpass';f.frequency.setValueAtTime(big?1800:1500,t);f.frequency.exponentialRampToValueAtTime(90,t+(big?1.2:.4));g.gain.value=big?.55:.35;src.connect(f);f.connect(g);g.connect(c.destination);src.start(t);
      if(!big){tone(110,.4,'sine',.5,0,38);return}
      tone(85,1.3,'sine',.9,0,28);tone(48,1.6,'sine',.7,.02,26);tone(140,.35,'triangle',.25,0,50);
    },
    thunder:function(big){
      var c=ctx();if(!c||!on)return;
      var t=c.currentTime,n=Math.floor(c.sampleRate*(big?1.6:.35)),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
      for(var i=0;i<n;i++){var u=i/n;d[i]=(Math.random()*2-1)*Math.pow(1-u,big?2.2:3)}
      var src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
      src.buffer=buf;f.type='lowpass';f.frequency.setValueAtTime(big?5000:3500,t);f.frequency.exponentialRampToValueAtTime(big?180:600,t+(big?1:.3));
      g.gain.value=big?.95:.22;src.connect(f);f.connect(g);g.connect(c.destination);src.start(t);
      if(big){tone(80,1.3,'sine',.8,0,25);tone(55,1.5,'sine',.7,.02,20);tone(160,.6,'sawtooth',.12,0,40);tone(1200,.08,'square',.12,0,200)}else{tone(90,.25,'sine',.15,0,40)}
    },
    hit:function(){
      var c=ctx();tone(120,.45,'sine',.45,0,35);
      if(c&&on){var n=Math.floor(c.sampleRate*.3),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var src=c.createBufferSource(),g=c.createGain();src.buffer=buf;g.gain.value=.3;src.connect(g);g.connect(c.destination);src.start()}
      [523,659,784,1047].forEach(function(f){tone(f,1.1,'triangle',.14,0)});[1568,2093].forEach(function(f,k){tone(f,.9,'sine',.1,.05*k)});
    },
    win:function(){
      var c=ctx();function chord(fs,d,v,at,type){fs.forEach(function(f){tone(f,d,type||'triangle',v,at)})}
      // ドン + ザッ
      tone(150,.4,'sine',.4,0,40);
      if(c&&on){var n=Math.floor(c.sampleRate*.25),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var src=c.createBufferSource(),g=c.createGain();src.buffer=buf;g.gain.value=.25;src.connect(g);g.connect(c.destination);src.start()}
      // 1) かけあがるファンファーレ
      [523,659,784,1047,1319,1568,2093].forEach(function(f,k){tone(f,.28,'triangle',.2,.15+k*.09);tone(f*2,.2,'square',.04,.15+k*.09)});
      // 2) ジャッ・ジャッ・ジャーン(3連の和音)+低音
      chord([523,659,784,1047],.18,.13,1.0);chord([587,740,880,1175],.18,.13,1.22);chord([659,784,988,1319],1.5,.15,1.44);
      tone(131,.18,'sawtooth',.12,1.0);tone(147,.18,'sawtooth',.12,1.22);tone(165,1.5,'sawtooth',.12,1.44);
      // 3) キラキラ(高い鈴が降るように)
      for(var k=0;k<44;k++){var f=2000+Math.random()*3600;tone(f,.22,'sine',.06+Math.random()*.05,.9+k*.07+Math.random()*.03)}
      // 4) 盛り上げのくり返し(2回目の駆け上がり)
      [659,784,988,1319,1568,1976,2637].forEach(function(f,k){tone(f,.24,'triangle',.17,2.0+k*.07);tone(f*2,.16,'square',.035,2.0+k*.07)});
      chord([523,659,784,1047,1319],1.2,.12,2.6,'sine');
      // 5) 低音のリズム
      [0,.5,1.0,1.5,2.0,2.5].forEach(function(t){tone(110,.14,'sine',.22,t+.3,70)});
    }
  };
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('button,a,.btn,[data-go]'):null;
    if(!t||t.id==='snd-toggle')return;
    ctx();if(on)window.__snd.pop();
  },true);
  var b=document.createElement('button');b.type='button';b.id='snd-toggle';b.setAttribute('aria-label','音のオンオフ');
  b.style.cssText='position:fixed;top:calc(8px + env(safe-area-inset-top));right:max(10px,calc(50vw - 210px));z-index:60;width:40px;height:40px;border-radius:50%;border:1px solid rgba(238,241,238,.18);background:rgba(10,14,16,.6);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#eef1ee;line-height:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer';
  function paint(){b.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>'+(on?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>';b.setAttribute('aria-pressed',on?'true':'false')}
  b.addEventListener('click',function(){on=!on;try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}paint();if(on){ctx();window.__snd.pop()}});
  paint();document.body.appendChild(b);
  /* ホーム以外では、下へ動かしたら音のボタンを隠す(文字に重ならないように) */
  b.style.transition='opacity .2s';
  function fade(){var h=document.getElementById('v-home'),off=window.scrollY>40&&!(h&&!h.hidden);b.style.opacity=off?'0':'1';b.style.pointerEvents=off?'none':''}
  window.addEventListener('scroll',fade,{passive:true});document.addEventListener('click',function(){setTimeout(fade,50)});
})();
/* === 下の「ルーレットを回す/もう一度まわす」ボタンを隠す(地図のボタンだけ使う) === */
(function(){var b=document.getElementById('auto-btn');if(b&&b.parentNode)b.parentNode.style.display='none'})();

/* 使いやすさ: 名前の欄で Enter でも入れる。グループに入っていないときの「走ろうぜ」の知らせ。 */
(function(){
  var gn=document.getElementById('gate-nick'),ok=document.getElementById('gate-ok');
  if(gn&&ok)gn.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();ok.click()}});
  var gb=document.getElementById('go-btn'),h=document.getElementById('go-hint');
  if(gb&&h)gb.addEventListener('click',function(){setTimeout(function(){
    h.textContent=roomRef?'':'グループに入っていないので、友達には届いていません。「LINEで誘う」か、下の「友達のグループ」で入ってください。';
  },50)});
  var gc=document.getElementById('go-cancel');if(gc&&h)gc.addEventListener('click',function(){h.textContent=''});
})();

/* 通る町がないコースでは「コースの町をたどる」を出さない(押しても道が変わらないため) */
(function(){
  var b2=document.querySelector('.hw-b[data-hw="2"]');if(!b2||typeof openCourse!=='function')return;
  var orig=openCourse;
  openCourse=function(id){
    var r=orig.apply(this,arguments);
    try{var h2=document.getElementById('d-name');if(h2){h2.tabIndex=-1;h2.style.outline='none';if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#course-list,#v-courses'))h2.focus({preventScroll:true})}}catch(err){}
    try{
      var l=(typeof WXP!=='undefined'&&WXP[id])||[];var has=l.length>1;
      b2.hidden=!has;b2.style.display=has?'':'none';
      if(!has&&noHw===2){var b0=document.querySelector('.hw-b[data-hw="0"]');if(b0)b0.click()}
    }catch(err){}
    return r;
  };
})();

/* スマホの「もどる」で、アプリの前の画面にもどる(アプリから出てしまわないように) */
(function(){
  if(typeof show!=='function'||!window.history||!history.pushState)return;
  var base=show,cur='home',busy=false;
  try{history.replaceState({oreV:'home'},'')}catch(e){}
  show=function(name){
    var r=base.apply(this,arguments);
    if(!busy&&name&&name!==cur){try{history.pushState({oreV:name},'')}catch(e){}}
    cur=name||cur;return r;
  };
  window.addEventListener('popstate',function(ev){
    var v=ev.state&&ev.state.oreV;if(!v)return;
    busy=true;try{show(v)}finally{busy=false}
  });
})();

/* 天気チェック: 今日のもう過ぎた時刻は選べないようにする(過ぎていたら明日にする) */
(function(){
  var d=document.getElementById('hwx-day'),h=document.getElementById('hwx-hour');if(!d||!h)return;
  function fix(){
    var now=new Date().getHours(),today=d.value==='0',any=false;
    [].forEach.call(h.options,function(o){var past=today&&parseInt(o.value,10)<now;o.disabled=past;if(!past)any=true});
    d.options[0].disabled=![].some.call(h.options,function(o){return parseInt(o.value,10)>=now});
    if(today&&d.options[0].disabled){d.value='1';return fix()}
    if(h.selectedOptions[0]&&h.selectedOptions[0].disabled){var f=[].find.call(h.options,function(o){return !o.disabled});if(f)h.value=f.value}
  }
  d.addEventListener('change',fix);fix();setInterval(fix,600000);
})();

/* 天気チェック: 調べている間に場所や時刻を変えたら、終わったあとに、変えたほうで調べなおす */
(function(){
  var go=document.getElementById('hwx-go');if(!go||!window.MutationObserver)return;var again=false;
  ['hwx-course','hwx-day','hwx-hour'].forEach(function(id){var s=document.getElementById(id);if(s)s.addEventListener('change',function(){if(go.disabled)again=true})});
  new MutationObserver(function(){if(!go.disabled&&again){again=false;setTimeout(function(){go.click()},0)}}).observe(go,{attributes:true,attributeFilter:['disabled']});
})();

/* ルーレットが回っている間は、距離を変えられないようにする(変えると地図が描きなおされて、結果が消えるため) */
(function(){
  var inner=window.__spinHook;
  function sliders(){return ['km-max','km-max2'].map(function(id){return document.getElementById(id)}).filter(Boolean)}
  var t=null,t0=0;
  function lock(on){sliders().forEach(function(s){s.disabled=on;s.style.opacity=on?'.4':'';s.title=on?'ルーレットが止まってから変えられます':''})}
  function done(){return [].some.call(document.querySelectorAll('button'),function(b){return /このコースを見る/.test(b.textContent)&&b.offsetParent})}
  function wrapped(c,final,start){
    if(start){lock(true);t0=Date.now();if(t)clearInterval(t);t=setInterval(function(){if(done()||Date.now()-t0>90000){clearInterval(t);t=null;lock(false)}},400)}
    if(typeof inner==='function')return inner.apply(this,arguments);
    if(final&&window.__snd)try{__snd.win()}catch(err){}
  }
  /* 地図が描きなおされて __spinHook が入れかわっても、いつも上の処理を通す */
  try{Object.defineProperty(window,'__spinHook',{configurable:true,get:function(){return wrapped},set:function(f){inner=f}})}catch(err){}
})();

/* 「近くを探す」ボタン(雨の知らせ・補給): 押したときに、いまの場所のまわりで地図を開く */
(function(){
  function fresh(){var h=window.__herePos;return h&&Date.now()-h.t<7*60000?h:null}
  function getPos(ask){
    if(!navigator.geolocation)return;
    var run=function(){navigator.geolocation.getCurrentPosition(function(p){window.__herePos={la:p.coords.latitude,lo:p.coords.longitude,t:Date.now()}},function(){},{timeout:10000,maximumAge:60000,enableHighAccuracy:false})};
    if(ask){run();return}
    if(navigator.permissions&&navigator.permissions.query){navigator.permissions.query({name:'geolocation'}).then(function(s){if(s.state==='granted')run()}).catch(function(){})}
  }
  function nearUrl(q,h){return 'https://www.google.com/maps/search/'+encodeURIComponent(q)+'/@'+h.la.toFixed(5)+','+h.lo.toFixed(5)+',14z'}
  /* 押した瞬間に、場所が分かっていれば、リンクを「いまの場所のまわり」に書きかえる */
  document.addEventListener('click',function(ev){
    var rd=ev.target&&ev.target.closest&&ev.target.closest('a[data-radar]');
    if(rd){var hr=fresh();if(hr)rd.href='https://www.jma.go.jp/bosai/nowc/#zoom:9/lat:'+hr.la.toFixed(6)+'/lon:'+hr.lo.toFixed(6)+'/colordepth:normal/elements:hrpns&slmcs';return}
    var a=ev.target&&ev.target.closest&&ev.target.closest('a[data-nearq]');if(!a)return;
    var h=fresh();if(h){a.href=nearUrl(a.getAttribute('data-nearq'),h);if(Date.now()-h.t>60000)getPos(false)}else{getPos(true)}
  },true);
  /* 補給のタブを開いたら、場所を調べておく(許可を聞くのは、このときだけ) */
  document.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('nav [data-go="shop"]');if(b&&!fresh()){var k='ore_askpos_v1',asked=false;try{asked=!!sessionStorage.getItem(k);sessionStorage.setItem(k,'1')}catch(x){}getPos(!asked)}},true);
  getPos(false);setInterval(function(){if(document.visibilityState==='visible')getPos(false)},3*60000);
  /* スマホを開きなおしたとき(止まって画面を見たとき)に、場所を新しくする */
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')getPos(false)});
})();

/* 地図アプリから戻ったときに、ページが読み込みなおされても、見ていた画面にもどす */
(function(){
  var K='ore_view_v1';
  function save(){try{var v=views.filter(function(x){var el=document.getElementById('v-'+x);return el&&!el.hidden})[0]||'home';sessionStorage.setItem(K,JSON.stringify({v:v,c:(typeof current!=='undefined'&&current&&current.id)||'',y:window.scrollY,t:Date.now()}))}catch(x){}}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')save()});
  window.addEventListener('pagehide',save);
  document.addEventListener('click',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('a[target="_blank"]'))save()},true);
  try{
    var s=JSON.parse(sessionStorage.getItem(K)||'null');
    if(s&&Date.now()-s.t<6*3600000&&s.v&&s.v!=='home'&&!location.hash){
      if(s.v==='detail'&&s.c&&typeof openCourse==='function'&&courses.some(function(c){return c.id===s.c})){openCourse(s.c)}
      else if(typeof show==='function'&&views.indexOf(s.v)>=0&&s.v!=='detail'){show(s.v)}
      if(s.y)setTimeout(function(){window.scrollTo(0,s.y)},60);
    }
  }catch(x){}
})();

/* 日の入りの目安: いま出ると、帰りは何時ごろか(電波がなくても、スマホの中で計算) */
(function(){
  function jstNow(){return new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000)}
  /* 日の入りの時刻(日本時間の時、小数)。NOAA の近似式 */
  function sunsetH(lat,lon,d,rise){
    var rad=Math.PI/180,start=Date.UTC(d.getFullYear(),0,0),N=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-start)/864e5);
    var g=2*Math.PI/365*(N-1+0.5);
    var eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
    var dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
    var ha=Math.acos(Math.cos(90.833*rad)/(Math.cos(lat*rad)*Math.cos(dec))-Math.tan(lat*rad)*Math.tan(dec))/rad;
    var utcMin=720-4*(lon+(rise?ha:-ha))-eq;return utcMin/60+9;
  }
  function hours(t){var m=String(t||'').match(/([\d.]+)\s*時間(?:\s*(\d+)\s*分)?/);if(m)return parseFloat(m[1])+(m[2]?m[2]/60:0);m=String(t||'').match(/(\d+)\s*分/);return m?m[1]/60:NaN}
  function hm(h){h=(h+24)%24;var H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H=(H+1)%24;M=0}return H+':'+('0'+M).slice(-2)}
  window.__sunsetH=sunsetH;
  function paint(){
    if(typeof current==='undefined'||!current)return;
    var box=document.getElementById('d-sun');
    if(!box){box=document.createElement('div');box.id='d-sun';box.className='wxsub';box.style.cssText='margin:-14px 20px 22px;font-size:14px;line-height:1.6';var wx=document.getElementById('d-wx');if(!wx||!wx.parentNode)return;wx.parentNode.insertBefore(box,wx.nextSibling)}
    var h=hours(current.time);if(isNaN(h)){box.hidden=true;return}box.hidden=false;
    var n=jstNow(),now=n.getHours()+n.getMinutes()/60,ss=sunsetH(43.06,141.35,n),sr=sunsetH(43.06,141.35,n,true),back=now+h;
    box.textContent='';var b=document.createElement('b');
    if(now<sr-0.25){b.style.color='#e7bf55';b.textContent='まだ暗いです(日の出 '+hm(sr)+')';box.appendChild(b);box.appendChild(document.createTextNode(' 明るくなってから出ると、動物や凍った路面が見えやすくなります。'));return}
    if(now>=ss-0.25||back>ss){
      b.style.color=now>=ss?'#ec5f3f':'#e7bf55';
      b.textContent=now>=ss?'もう日が暮れています(日の入り '+hm(ss)+')':'いま出ると、帰りは'+(back>=24?'夜中':hm(back)+'ごろ')+'。日の入りは '+hm(ss)+' です。';
      box.appendChild(b);box.appendChild(document.createTextNode(now>=ss?' 暗い道は、動物の飛び出しや路面の凍結に気をつけてください。':' 帰りは暗くなります。ライトと、早めの休憩を。'));
    }else{
      b.textContent='いま出ると、帰りは'+hm(back)+'ごろ';box.appendChild(b);box.appendChild(document.createTextNode('(日の入り '+hm(ss)+')'));
    }
  }
  var base=openCourse;openCourse=function(id){var r=base.apply(this,arguments);try{paint()}catch(x){}return r};
  setInterval(function(){var v=document.getElementById('v-detail');if(v&&!v.hidden&&document.visibilityState==='visible'){try{paint()}catch(x){}}},5*60000);
})();

/* 記録が勝手に消されないように、ブラウザにお願いする(出てくる確認がない所だけ) */
(function(){
  try{localStorage.removeItem('tour_ekiwx_v1');localStorage.removeItem('tour_ekiwx_v2');localStorage.removeItem('tour_ekiwx_v3')}catch(x){}
  try{
    if(!navigator.storage||!navigator.storage.persist||/Firefox/.test(navigator.userAgent))return;
    var has=['tour_ran_v1','tour_ranmemo_v1','tour_photo_v1','tour_nick_v1'].some(function(k){return localStorage.getItem(k)});
    if(!has)return;
    navigator.storage.persisted().then(function(p){if(!p)navigator.storage.persist().catch(function(){})}).catch(function(){});
  }catch(x){}
})();

/* 画面を変えたときや、スマホをしまったときは、ルーレットの光る演出を止める */
(function(){
  function calm(){try{if(window.__fxCalm)window.__fxCalm()}catch(x){}}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')calm()});
  document.addEventListener('click',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('nav [data-go]'))calm()},true);
})();

/* LINE から来たときの印(?openExternalBrowser=1)を、アドレスから消す。ホーム画面に追加したときも、すっきりしたアドレスになる */
(function(){try{if(/[?&]openExternalBrowser=1/.test(location.search)){var q=location.search.replace(/[?&]openExternalBrowser=1/,'').replace(/^&/,'?');history.replaceState(history.state,'',location.pathname+(q==='?'?'':q)+location.hash)}}catch(x){}})();

/* いま開いているタブを、もう一度押すと、いちばん上にもどる(長い一覧で便利) */
(function(){
  document.addEventListener('click',function(ev){
    var b=ev.target&&ev.target.closest&&ev.target.closest('nav [data-go]');if(!b)return;
    var v=document.getElementById('v-'+b.getAttribute('data-go'));
    if(v&&!v.hidden&&window.scrollY>40){ev.preventDefault();ev.stopImmediatePropagation();
      try{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}catch(x){window.scrollTo(0,0)}}
  },true);
})();

/* タブごとに、どこまで見ていたかを覚えておく(コースを見て一覧にもどったとき、同じ場所から) */
(function(){
  if(typeof show!=='function')return;
  var base=show,pos={};
  show=function(name){
    var now=views.filter(function(v){var el=document.getElementById('v-'+v);return el&&!el.hidden})[0];
    if(now&&now!=='detail')pos[now]=window.scrollY;
    var r=base.apply(this,arguments);
    if(name&&name!=='detail'&&name!==now&&pos[name]){var y=pos[name];requestAnimationFrame(function(){window.scrollTo(0,y)})}
    return r;
  };
})();

/* コースの上のほうに「出発の準備へ」ボタン。押すと、道の選び方と地図のボタンまで下がる */
(function(){
  if(typeof openCourse!=='function')return;
  var base=openCourse;
  openCourse=function(){
    var r=base.apply(this,arguments);
    try{
      var btn=document.getElementById('d-jump');
      if(!btn){btn=document.createElement('button');btn.type='button';btn.id='d-jump';btn.className='btn ghost';btn.style.cssText='display:block;margin:0 20px 22px;width:calc(100% - 40px)';btn.textContent='出発する(道と地図へ) ↓';
        btn.addEventListener('click',function(){var t=document.getElementById('d-route');if(t)try{t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}catch(x){t.scrollIntoView()}})}
      var after=document.getElementById('d-sun');if(!after||after.hidden)after=document.getElementById('d-wx');
      if(after&&after.parentNode&&after.nextSibling!==btn)after.parentNode.insertBefore(btn,after.nextSibling);
    }catch(x){}
    return r;
  };
})();

/* iPhone の Safari は、しばらく開かないとサイトの記録を消すことがある。記録があるときだけ、ホーム画面に追加する案内を出す */
(function(){
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  var app=navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  function paint(){
    var note=document.getElementById('ran-note');if(!note)return;var tip=document.getElementById('ran-ios');
    var has=false;try{has=Object.keys(JSON.parse(localStorage.getItem('tour_ran_v1')||'{}')).length>0}catch(x){}
    if(!ios||app||!has){if(tip)tip.hidden=true;return}
    if(!tip){tip=document.createElement('p');tip.id='ran-ios';tip.className='wxsub';tip.style.cssText='margin:6px 0 0;color:#e7bf55';
      tip.textContent='iPhone は、しばらく開かないと記録が消えることがあります。Safari の共有ボタン(□に↑)から「ホーム画面に追加」して、そこから開くと消えにくくなります(いままでの記録は、Safari のほうに残ります)。';
      note.parentNode.insertBefore(tip,note.nextSibling)}
    tip.hidden=false;
  }
  if(typeof renderRan==='function'){var base=renderRan;renderRan=function(){var r=base.apply(this,arguments);try{paint()}catch(x){}return r}}
  paint();
})();

/* 走っている間の現在地の取り直しは、location.js の tick にまとめた(二重に位置を取らないように) */

/* 同じスマホで、アプリを2つのタブで開いていても、記録が消えないように。ほかのタブが保存したら、こちらも読み直す */
(function(){
  window.addEventListener('storage',function(ev){
    try{
      if(ev.key===null||ev.key===(typeof RAN_KEY!=='undefined'?RAN_KEY:'tour_ran_v1')){var r=JSON.parse(localStorage.getItem('tour_ran_v1')||'{}');ran=(r&&typeof r==='object'&&!Array.isArray(r))?r:{}}
      if(ev.key===null||ev.key==='tour_ranmemo_v1'){var m=JSON.parse(localStorage.getItem('tour_ranmemo_v1')||'{}');memo=(m&&typeof m==='object'&&!Array.isArray(m))?m:{}}
      if(ev.key===null||ev.key==='tour_ran_v1'||ev.key==='tour_ranlog_v1'){if(typeof rlog!=='undefined')rlog=null}
      if(ev.key===null||ev.key==='tour_ran_v1'||ev.key==='tour_ranmemo_v1'||ev.key==='tour_ranlog_v1'){if(typeof renderRan==='function')renderRan();if(typeof current!=='undefined'&&current&&typeof updRanBtn==='function')updRanBtn()}
    }catch(x){}
  });
})();

/* 「帰った」をまちがえて押したとき、30秒だけ「走り中にもどす」 */
(function(){
  var st=document.getElementById('run-stop');if(!st)return;
  var saved=null,tm=0,ub=null;
  function hide(){if(ub){ub.remove();ub=null}saved=null;clearTimeout(tm)}
  st.addEventListener('click',function(){try{saved=runActive()?JSON.parse(JSON.stringify(runState)):null}catch(e){saved=null}},true);
  st.addEventListener('click',function(){
    if(!saved)return;var keep=saved;hide();saved=keep;
    ub=document.createElement('button');ub.type='button';ub.className='btn sm ghost';ub.textContent='まちがえた(走り中にもどす)';ub.style.cssText='display:block;margin-top:8px;min-height:44px';
    st.parentNode.insertAdjacentElement('afterend',ub);
    ub.addEventListener('click',function(){
      if(!saved||runActive()){hide();return}
      runState=saved;saveRun();
      var lon=document.getElementById('loc-on'),lb=document.getElementById('loc-body');if(lon&&runState.loc){lon.checked=true;if(lb)lb.hidden=false}
      if(roomRef){roomRef.presence({run:runState}).catch(function(){})}
      hide();renderRun(lastPeers);renderWho(whoLast);
      try{oreToast('走り中に、もどしました')}catch(e){}
    });
    tm=setTimeout(hide,30000);
  });
  document.getElementById('run-start')&&document.getElementById('run-start').addEventListener('click',hide);
})();

/* 天気チェック: 結果が出たあとに、場所・日・時刻を変えたら、自動で調べ直す(古い結果を見まちがえないように) */
(function(){
  var tm=null;
  document.addEventListener('change',function(e){
    var t=e.target;if(!t||!/^hwx-(course|day|hour)$/.test(t.id))return;
    var out=document.getElementById('hwx-out'),go=document.getElementById('hwx-go');
    if(!out||!go||!out.textContent.trim())return;
    out.style.opacity='.45';
    clearTimeout(tm);tm=setTimeout(function(){out.style.opacity='';go.click()},400);
  },true);
})();
