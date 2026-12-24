/* 俺の道: 天気の色・出発前チェック・目的地の気温・一覧の天気 */
function wxColor(s){s=String(s||'');if(/雨|雪|みぞれ|雷/.test(s))return '#7fb4d6';var m=s.search(/晴|曇|くもり/);if(m<0)return '';return s.charAt(m)==='晴'?'#e7bf55':'#8e9a9c'}
function tcol(v){return isNaN(v)?'':v<0?'#7fb4d6':'#e7bf55'}
function windCol(v){return isNaN(v)?'#8e9a9c':v>=15?'#ec5f3f':v>=10?'#f08a4b':v>=5?'#e7bf55':'#5fc89a'}
function wxCols(s){var out=[],re=/(晴)|(曇|くもり)|(雨|雪|みぞれ|雷)/g,m;while((m=re.exec(s))){var c=m[1]?'#e7bf55':m[2]?'#8e9a9c':'#7fb4d6';if(out.indexOf(c)<0)out.push(c)}return out.length>2?[out[0],out[out.length-1]]:out}
function wxPaint(el,s){
  var c=wxCols(String(s||''));
  el.style.display='';el.style.background='';el.style.webkitBackgroundClip='';el.style.backgroundClip='';el.style.webkitTextFillColor='';
  if(!c.length){el.style.color='';return}
  if(c.length===1){el.style.color=c[0];return}
  el.style.background='linear-gradient(100deg,'+c[0]+' 50%,'+c[1]+' 50%)';el.style.webkitBackgroundClip='text';el.style.backgroundClip='text';el.style.webkitTextFillColor='transparent';el.style.color='transparent';el.style.display='inline-block';
}
var CWX_KEY='tour_cwx_v1',cwx={};
try{cwx=JSON.parse(localStorage.getItem(CWX_KEY)||'{}')||{}}catch(e){cwx={}}
/* 出発前チェック: 最低気温・最大風速・雨の確率から ○ / △ / × を出す */
function goCheck(r){
  function n(v){v=parseFloat(v);return isNaN(v)?null:v}
  var mn=n(r.min),wd=n(r.windMax!=null?r.windMax:r.wind),rn=n(r.rainMax!=null?r.rainMax:r.rain),bad=[],warn=[];
  if(mn!=null){if(mn<=0)bad.push('最低'+mn+'℃(路面の凍結)');else if(mn<=5)warn.push('最低'+mn+'℃')}
  if(wd!=null){if(wd>=15)bad.push('風 最大'+wd+'m/s');else if(wd>=10)warn.push('風 最大'+wd+'m/s')}
  var gs=n(r.gustMax);if(gs!=null){if(gs>=20)bad.push('突風 最大'+gs+'m/s');else if(gs>=15)warn.push('突風 最大'+gs+'m/s')}
  if(rn!=null){if(rn>=60)bad.push('雨 最大'+rn+'%');else if(rn>=30)warn.push('雨 最大'+rn+'%')}
  if(mn==null&&wd==null&&rn==null)return null;
  if(bad.length)return {m:'×',c:'#ec5f3f',t:'今日は、やめておこう',why:bad.concat(warn).join('・')};
  if(warn.length)return {m:'△',c:'#e7bf55',t:'気をつけて走ろう',why:warn.join('・')};
  return {m:'○',c:'#5fc89a',t:'走りやすそう',why:'気温・風・雨とも、問題なし'};
}
function goCheckEl(r){
  var g=goCheck(r),d=mk('div','gochk');if(!g)return d;
  var m=mk('b','gom',g.m);m.style.color=g.c;m.style.borderColor=g.c;d.appendChild(m);
  var t=mk('div','got');t.appendChild(mk('em','','出発前チェック'));var h=mk('strong','',g.t);t.appendChild(h);var w=mk('span','');g.why.split('・').forEach(function(p,i){if(i)w.appendChild(document.createTextNode('・'));w.appendChild(mk('i','',p))});t.appendChild(w);d.appendChild(t);
  var k=mk('details','gok');k.appendChild(mk('summary','','判定の基準を見る'));['× やめておこう: 最低気温0℃以下、風15m/s以上、突風20m/s以上、雨60%以上のどれか','△ 気をつけて: 最低気温5℃以下、風10m/s以上、突風15m/s以上、雨30%以上のどれか','目的地の、今日の予報で決めています。'].forEach(function(p){k.appendChild(mk('div','',p))});d.appendChild(k);
  return d;
}
function courseTemp(c){
  var box=document.getElementById('d-wx');
  if(!box){var st=document.querySelector('.stats');if(!st)return;box=mk('div','stat');box.id='d-wx';box.style.margin='-12px 20px 24px';st.parentNode.insertBefore(box,st.nextSibling)}
  var l=WXP[c.id];if(!l||!l.length){box.hidden=true;return}box.hidden=false;
  var p=l[l.length-1],pt=[{n:p[0],a:p[1],b:p[2]}],hr=new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000).getHours();
  function paint(r,note){
    if(current.id!==c.id)return;
    box.textContent='';box.appendChild(mk('span','','目的地の気温('+p[0].replace(/\(.*\)/,'')+')'));
    var n=(r.now==null||r.now===''||isNaN(r.now))?'--':r.now;
    var wb=mk('b','jp',n+'℃ '),wk=mk('span','',r.weather||'');wb.style.color=wxCols(String(r.weather||''))[0]||'';wxPaint(wk,r.weather);wb.appendChild(wk);box.appendChild(wb);
    var oldDay=!!(arguments[2]);box.appendChild(mk('div','wxsub',(oldDay?arguments[2]+'の予報 ':'今日 ')+'最高'+(r.max==null?'-':r.max)+'℃ / 最低'+(r.min==null?'-':r.min)+'℃  '+rainWord(r)+' '+(r.rain==null||r.rain===''?'-':r.rain+'%')+(note||'')));
    if(oldDay){var ow=mk('div','wxsub','いまは天気を取れません。前の日の予報なので、出発前チェックは出せません。電波のよい所で、もう一度ひらいてください。');ow.style.color='#e7bf55';box.appendChild(ow)}else{box.appendChild(goCheckEl(r))}
  }
  function save(r,src){cwx[c.id]={t:Date.now(),r:r,src:src};try{localStorage.setItem(CWX_KEY,JSON.stringify(cwx))}catch(e){}}
  var ch=cwx[c.id];
  var jd=function(t){return new Date(t+(new Date().getTimezoneOffset()+540)*60000).toDateString()};
  if(ch&&ch.r&&ch.r.windMax!==undefined&&Date.now()-ch.t<30*60000&&jd(ch.t)===jd(Date.now())){paint(ch.r,'');return}
  box.textContent='';box.appendChild(mk('span','','目的地の気温'));box.appendChild(mk('b','jp','調べています…'));
  wxDirect(pt,[hr],0).then(function(rows){var r=rows[0];save(r,'direct');paint(r,'')}).catch(function(){
    if(current.id!==c.id)return;
    if(ch){var cd=new Date(ch.t+(new Date().getTimezoneOffset()+540)*60000),nd=new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000),same=cd.toDateString()===nd.toDateString();paint(ch.r,'  (前回の値 '+cd.getHours()+'時ごろ)',same?'':(cd.getMonth()+1)+'/'+cd.getDate())}else{box.textContent='';box.appendChild(mk('span','','目的地の気温'));box.appendChild(mk('b','jp','取れませんでした'))}
  });
}

var _lwBusy=false;
function rainWord(r){var t=parseFloat(r&&r.now),m=parseFloat(r&&r.min);return /雪|みぞれ/.test(String(r&&r.weather||''))||t<=0||m<=0?'雨・雪':'雨'}
function fillCw(id,r){
  var e=document.getElementById('cw-'+id);if(!e)return;e.textContent='';e.removeAttribute('data-wait');e.style.color='';
  var n=(r.now==null||r.now===''||isNaN(r.now))?'--':r.now,rn=parseFloat(r.rain);
  var a=mk('span','',n+'℃ '),w=mk('span','',r.weather||''),c=wxCols(String(r.weather||''));
  a.style.color=c[0]||'';wxPaint(w,r.weather);e.appendChild(a);e.appendChild(w);
  var q=mk('span','','  '+rainWord(r)+' '+(isNaN(rn)?'--':Math.round(rn)+'%'));q.style.color=(!isNaN(rn)&&rn>=30)?'#7fb4d6':'#8e9a9c';e.appendChild(q);var wv=parseFloat(r.wind),wq=mk('span','','  風 '+(isNaN(wv)?'--':Math.round(wv)+'m/s'));wq.style.color=windCol(wv);e.appendChild(wq);
}
function listWx(){
  if(!cwx||!CWX_KEY)return;
  var cards=document.querySelectorAll('#course-list .card'),need=[];
  Array.prototype.forEach.call(cards,function(el){
    var id=el.getAttribute('data-course'),l=WXP[id];if(!l||!l.length)return;
    var ch=cwx[id];
    if(ch&&ch.r&&Date.now()-ch.t<3*3600000){fillCw(id,ch.r)}
    if(!(ch&&ch.r&&ch.r.wind!==undefined&&Date.now()-ch.t<30*60000))need.push(id);
  });
  if(!need.length||_lwBusy)return;
  _lwBusy=true;
  function note(t){need.forEach(function(id){var e=document.getElementById('cw-'+id);if(e&&(!e.firstChild||e.getAttribute('data-wait'))){e.textContent=t;e.setAttribute('data-wait','1');e.style.color='#8e9a9c'}})}
  note('天気を取っています…');
  var hr=new Date(Date.now()+(new Date().getTimezoneOffset()+540)*60000).getHours();
  function pts(ids){return ids.map(function(id){var l=WXP[id],p=l[l.length-1];return {n:p[0],a:p[1],b:p[2]}})}
  function put(ids,rows,src){ids.forEach(function(id,i){var r=rows[i];if(!r)return;cwx[id]={t:Date.now(),r:r,src:src};fillCw(id,r)});try{localStorage.setItem(CWX_KEY,JSON.stringify(cwx))}catch(e){}}
  wxDirect(pts(need),need.map(function(){return hr}),0).then(function(rows){put(need,rows,'direct');note('天気を取れませんでした(電波のよい所で、もう一度ひらくと出ます)')}).catch(function(){note('天気を取れませんでした(電波のよい所で、もう一度ひらくと出ます)')}).then(function(){_lwBusy=false});
}
listWx();

