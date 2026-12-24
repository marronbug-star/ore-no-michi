/* 俺の道: 上の天気バー */
(function(){
  var sel=document.getElementById('tb-place');if(!sel)return;
  var PL=[['札幌',43.06,141.35]],seen={'札幌':1};
  Object.keys(WXP).forEach(function(k){WXP[k].forEach(function(x){var nm=x[0].replace(/\(.*\)/,'');if(!seen[nm]){seen[nm]=1;PL.push([nm,x[1],x[2]])}})});
  var og=document.createElement('option');og.value='gps';og.textContent='現在地(自動)';sel.appendChild(og);
  PL.forEach(function(x,i){var o=document.createElement('option');o.value=i;o.textContent=x[0];sel.appendChild(o)});
  var KEY='tour_tbplace_v1';
  sel.value='gps';
  try{var sv=localStorage.getItem(KEY);if(sv==='gps')sel.value='gps';else if(sv!==null){var n=parseInt(sv,10);if(n>=0&&n<PL.length)sel.value=n}}catch(e){}
  var t=document.getElementById('tb-t'),w=document.getElementById('tb-w'),sm=document.getElementById('tb-s'),last=0,busy=false,failed=false,CK='tour_tb_v1',cache=null,note='',gpsPos=null;
  try{cache=JSON.parse(localStorage.getItem(CK)||'null')}catch(e){cache=null}
  function jstHour(){return new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000).getHours()}
  function clk(ts){var d=new Date(ts);return d.getHours()+':'+('0'+d.getMinutes()).slice(-2)}
  function paint(r,ts,src,stale){
    t.textContent=(typeof r.now==='number'||/^-?\d+$/.test(String(r.now)))?r.now+'℃':'--℃';w.textContent=r.weather||'';var _wc=wxCols(String(r.weather||''));t.style.color=tcol(parseFloat(r.now));wxPaint(w,r.weather);
    var RL=(/雪|みぞれ/.test(String(r.weather||''))||parseFloat(r.now)<=0)?'雨・雪 ':'雨 ';sm.textContent=RL+(r.rain==null||r.rain===''?'-':r.rain+'%')+'  風 '+(r.wind==null||r.wind===''||isNaN(r.wind)?'-':Math.round(r.wind)+'m/s')+'  最高'+(r.max==null?'-':r.max)+'℃ / 最低'+(r.min==null?'-':r.min)+'℃  更新 '+clk(ts)+(r.est?'  (近くの値から推定)':'')+(stale?'  (前回の値。いまは更新できません)':'')+(note?'  '+note:'');(function(){var dt0=(new Date().getMonth()+1)+'月'+new Date().getDate()+'日';sm.innerHTML='<span style="color:#eef1ee;font-weight:700">'+dt0+'</span>  '+sm.innerHTML;var wv=parseFloat(r.wind),tok='風 '+(isNaN(wv)?'-':Math.round(wv)+'m/s');sm.innerHTML=sm.innerHTML.replace(tok,'<span style="color:'+windCol(wv)+';font-weight:700">'+tok+'</span>');[['最高',r.max],['最低',r.min]].forEach(function(p){var v=parseFloat(p[1]);if(isNaN(v))return;var t=p[0]+p[1]+'℃';sm.innerHTML=sm.innerHTML.replace(t,'<span style="color:'+tcol(v)+';font-weight:700">'+t+'</span>')});var rv=parseFloat(r.rain),rt=RL+(r.rain==null||r.rain===''?'-':r.rain+'%');sm.innerHTML=sm.innerHTML.replace(rt,'<span style="color:'+((!isNaN(rv)&&rv>=30)?'#7fb4d6':'#8e9a9c')+';font-weight:700">'+rt+'</span>')})();
  }
  function save(pl,r,src){cache={p:pl[0],t:Date.now(),r:r,src:src};try{localStorage.setItem(CK,JSON.stringify(cache))}catch(e){}}
  function nearest(la,lo){
    var best=null,bd=1e9;PL.forEach(function(x){var dy=(x[1]-la)*111,dx=(x[2]-lo)*111*Math.cos(la*Math.PI/180),d=Math.sqrt(dx*dx+dy*dy);if(d<bd){bd=d;best=x}});
    return best&&bd<60?best[0]:'';
  }
  function getPos(){
    if(gpsPos&&Date.now()-gpsPos.t<10*60000)return Promise.resolve(gpsPos);
    return new Promise(function(res,rej){
      if(!navigator.geolocation){rej({code:0});return}
      try{navigator.geolocation.getCurrentPosition(function(p){
        var la=Math.round(p.coords.latitude*100)/100,lo=Math.round(p.coords.longitude*100)/100;
        gpsPos={a:la,b:lo,t:Date.now()};res(gpsPos);
      },function(e){rej({code:e&&e.code||0})},{timeout:8000,maximumAge:600000,enableHighAccuracy:false})}catch(e){rej({code:0})}
    });
  }
  function resolvePlace(){
    if(sel.value!=='gps'){var x=PL[parseInt(sel.value,10)||0];note='';return Promise.resolve([x[0],x[1],x[2]])}
    return getPos().then(function(g){
      note='';var nb=nearest(g.a,g.b);return ['現在地'+(nb?'('+nb+'の近く)':''),g.a,g.b];
    }).catch(function(e){
      note='現在地は取れませんでした。札幌を出しています。';
      if(e&&e.code!==3){sel.value='0';try{localStorage.setItem(KEY,'0')}catch(x){}}
      return [PL[0][0],PL[0][1],PL[0][2]];
    });
  }
  var seqN=0;
  function load(){
    var my=++seqN;busy=true;
    resolvePlace().then(function(pl){
      if(my!==seqN)return;
      var pt=[{n:pl[0],a:pl[1],b:pl[2]}],hr=jstHour();
      var cached=cache&&cache.p===pl[0]?cache:null;
      return wxDirect(pt,[hr],0).then(function(rows){
        if(my!==seqN)return;
        var r=rows[0];failed=false;last=Date.now();paint(r,last,'direct');save(pl,r,'direct');
      }).catch(function(){
        if(my!==seqN)return;
        if(cached){failed=false;paint(cached.r,cached.t,cached.src,true)}
        else{failed=true;t.textContent='--℃';w.textContent='取れませんでした。押すと、天気の欄を開きます。';sm.textContent=note}
      });
    }).then(function(){if(my===seqN)busy=false});
  }
  (function(){if(cache&&Date.now()-cache.t<6*3600000){paint(cache.r,cache.t,cache.src,false);last=cache.t}})();
  sel.addEventListener('change',function(){
    try{localStorage.setItem(KEY,sel.value)}catch(e){}
    t.textContent='--℃';w.textContent='';sm.textContent='';last=0;gpsPos=null;note='';load();
  });
  document.getElementById('tb-main').addEventListener('click',function(){
    last=0;gpsPos=null;load();return;
    var hb=document.querySelector('#hwx .bhead'),body=document.getElementById('hwx-body');
    document.getElementById('hwx-course').value=sel.value==='gps'?'0':sel.value;
    if(body&&body.hidden&&hb)hb.click();
    document.getElementById('hwx-go').click();
    var bx=document.getElementById('hwx');if(bx&&bx.scrollIntoView)bx.scrollIntoView({behavior:'smooth',block:'start'});
  });
  document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='visible')return;if(sel.value==='gps'&&Date.now()-last>3*60000){gpsPos=null;load()}else if(Date.now()-last>10*60000)load()});
  setInterval(function(){if(document.visibilityState==='visible'&&Date.now()-last>29*60000)load()},60000);
  if(Date.now()-last>29*60000||sel.value==='gps')load();
})();
