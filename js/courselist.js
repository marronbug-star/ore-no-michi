/* 俺の道: コース一覧・詳しい画面・道の選び方 */
function kmNum(c){return parseInt(c.km.replace(/\D/g,''),10)}
function tierOf(c){var n=kmNum(c);return n<=170?1:(n<=225?2:3)}
var TIERN={1:'近場',2:'ふつう',3:'ロング'};
function pw(n){return String(n).replace(/・/g,'・\u200b').replace(/(コース)$/,'\u200b$1')}
function cardHtml(c){
  var t=tierOf(c);return '<button class="card t'+t+'" data-tier="'+t+'" data-course="'+c.id+'"><div class="km"><span class="rt">往復</span><span class="n">'+kmNum(c)+'</span><span class="u">km</span></div><div class="info"><div class="area">'+c.area+'</div><div class="name">'+pw(c.name)+'</div><div class="sum">'+c.summary+'</div><div class="cwx" id="cw-'+c.id+'" style="font-size:14px;font-weight:700;margin:3px 0"></div><div class="meta"><span class="chip tier">'+TIERN[t]+'</span><span class="chip">'+c.time+'</span>'+(kmNum(c)>=400?'<span class="chip stay">日帰り不可</span>':'')+'</div></div></button>';
}
var maxKm=500;
function renderList(){
  var l=courses.map(function(c,i){return {c:c,i:i}}).filter(function(x){return kmNum(x.c)<=maxKm}).sort(function(a,b){return kmNum(a.c)-kmNum(b.c)||a.i-b.i});
  document.getElementById('course-list').innerHTML=l.map(function(x){return cardHtml(x.c)}).join('');
  document.getElementById('km-count').textContent=l.length+'コースが、あてはまります。';if(typeof listWx==='function')listWx();
}
renderList();
var current=courses[0];
function openCourse(id){
  current=courses.filter(function(c){return c.id===id})[0]||courses[0];
  document.getElementById('d-area').textContent=current.area;
  document.getElementById('d-name').textContent=pw(current.name);
  document.getElementById('d-sum').textContent=current.summary;
  document.getElementById('d-kmn').textContent=kmNum(current);
  document.getElementById('d-stay').hidden=kmNum(current)<400;
  document.getElementById('d-kmn').parentNode.style.color=['','#5fc89a','#e7bf55','#ec5f3f'][tierOf(current)];
  document.getElementById('d-time').textContent=current.time;
  document.getElementById('d-spots').innerHTML=current.spots.map(function(s){return '<li>'+s+'</li>'}).join('');
  document.getElementById('d-here').href=dirUrl(current.dest,'');
  document.getElementById('d-sapporo').href=dirUrl(current.dest,'札幌駅');
  updRanBtn();
  var _m=document.getElementById('d-ranmsg');if(_m)_m.textContent='';
  courseTemp(current);
  show('detail');
}
document.addEventListener('click',function(e){
  var card=e.target.closest('[data-course]');
  if(card){openCourse(card.dataset.course);return}
  var go=e.target.closest('[data-go]');
  if(go){show(go.dataset.go)}
});

/* おまかせコース: 距離を選んで、前に出たコースをさけてランダムに選ぶ */
var HIST_KEY='tour_hist_v1',hist=[];
try{hist=JSON.parse(localStorage.getItem(HIST_KEY)||'[]')}catch(e){hist=[]}
function saveHist(){try{localStorage.setItem(HIST_KEY,JSON.stringify(hist))}catch(e){}}
document.querySelectorAll('.hw-b').forEach(function(b){
  b.addEventListener('click',function(){
    noHw=parseInt(b.dataset.hw,10)||0;
    document.querySelectorAll('.hw-b').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    document.getElementById('d-here').href=dirUrl(current.dest,'');
    document.getElementById('d-sapporo').href=dirUrl(current.dest,'札幌駅');
  });
});
(function(){
  var sel=document.getElementById('hwx-course');
  var PL=[['札幌',43.06,141.35]],seenP={'札幌':1};
  Object.keys(WXP).forEach(function(k){WXP[k].forEach(function(x){var nm=x[0].replace(/\(.*\)/,'');if(!seenP[nm]){seenP[nm]=1;PL.push([nm,x[1],x[2]])}})});
  PL.forEach(function(x,i){var o=document.createElement('option');o.value=i;o.textContent=x[0];sel.appendChild(o)});
  document.getElementById('hwx-go').addEventListener('click',function(){
    var pl=PL[parseInt(sel.value,10)||0];
    wxRunFor(null,parseInt(document.getElementById('hwx-day').value,10)||0,parseInt(document.getElementById('hwx-hour').value,10)||9,document.getElementById('hwx-go'),document.getElementById('hwx-out'),[{n:pl[0],a:pl[1],b:pl[2]}]);
  });
})();
