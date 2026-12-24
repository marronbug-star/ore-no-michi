/* 俺の道: 走った記録・カレンダー・メモ(このスマホの中) */
var RAN_KEY='tour_ran_v1',ran={},ranPrev={},ranAll=false;
try{ran=JSON.parse(localStorage.getItem(RAN_KEY)||'{}')||{}}catch(e){ran={}}
function saveRan(){try{localStorage.setItem(RAN_KEY,JSON.stringify(ran));return true}catch(e){return false}}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function renderRan(){
  var ids=Object.keys(ran).filter(function(id){return courses.some(function(c){return c.id===id})});
  var total=0;ids.forEach(function(id){var c=courses.filter(function(k){return k.id===id})[0];total+=kmNum(c)});
  var sum=document.getElementById('ran-sum');sum.textContent='';
  if(!ids.length){sum.textContent='まだ、記録がありません。走ったら、「コース」のタブの詳細で、「走ったので記録する」を押します。'}
  else{
    var b=document.createElement('b');b.textContent=ids.length;sum.appendChild(b);
    sum.appendChild(document.createTextNode(' 回。往復の合計は、約'+total+'kmです。'));
  }
  var ul=document.getElementById('ran-list');ul.textContent='';
  ids.sort(function(a,b){return String(ran[b]).localeCompare(String(ran[a]))}).slice(0,ranAll?999:8).forEach(function(id){
    var c=courses.filter(function(k){return k.id===id})[0];
    var li=document.createElement('li');var d=document.createElement('b');var ds=String(ran[id]);d.textContent=(ds.slice(0,4)===String(new Date().getFullYear())?'':ds.slice(2,4)+'/')+ds.slice(5).replace('-','/');
    var t=document.createElement('span');t.textContent='約'+kmNum(c)+'km';
    var nm=document.createElement('span');nm.className='rname';nm.textContent=String(c.name).replace(/コース$/,'');
    li.appendChild(d);li.appendChild(nm);li.appendChild(t);ul.appendChild(li);
  });
  var mb=document.getElementById('ran-more');
  if(!mb){mb=document.createElement('button');mb.id='ran-more';mb.type='button';mb.className='btn sm ghost';mb.style.margin='8px 0 0';ul.insertAdjacentElement('afterend',mb);mb.addEventListener('click',function(){ranAll=!ranAll;renderRan();})}
  mb.hidden=ids.length<=8;mb.textContent=ranAll?'少なくする':'もっと見る(あと'+(ids.length-8)+'件)';
}
function updRanBtn(){
  var b=document.getElementById('d-ran'),on=ran[current.id]===todayStr(),old=!on&&!!ran[current.id];
  b.textContent=on?'✓ 記録ずみ':(old?'今日も走ったので記録する(前回 '+String(ran[current.id]).slice(5).replace('-','/')+')':'走ったので記録する');
  b.className=on?'btn sm':'btn sm ghost';
  b.style.background=on?'#4fb586':'';b.style.borderColor=on?'#4fb586':'';b.style.color=on?'#0a0e10':'';
  var c=document.getElementById('d-rancancel');
  if(!c){c=document.createElement('button');c.id='d-rancancel';c.type='button';c.className='btn sm ghost';c.textContent='取り消す';b.parentNode.appendChild(c);
    c.addEventListener('click',function(){
      if(!ran[current.id])return;
      if(ranPrev[current.id]){ran[current.id]=ranPrev[current.id];delete ranPrev[current.id]}else{delete ran[current.id]}saveRan();renderRan();updRanBtn();
      var m=document.getElementById('d-ranmsg');if(m)m.textContent='記録を取り消しました。';
      try{pushMine()}catch(e){}
    })}
  c.hidden=!on;b.dataset.old=old?'1':'';
}
document.getElementById('d-ran').addEventListener('click',function(){
  var msg=document.getElementById('d-ranmsg');
  if(!msg){msg=document.createElement('p');msg.id='d-ranmsg';msg.className='wxsub';msg.style.margin='0 20px 8px';document.getElementById('d-ran').parentNode.insertAdjacentElement('afterend',msg)}
  try{
    if(ran[current.id]===todayStr()){msg.textContent='今日は、もう記録ずみです。';return}
    var before=ran[current.id];if(before){ranPrev[current.id]=before}
    ran[current.id]=todayStr();
    if(!saveRan()){if(before){ran[current.id]=before}else{delete ran[current.id]}delete ranPrev[current.id];msg.textContent='スマホの保存場所がいっぱいで、記録できませんでした。「一言・写真」の写真を減らしてから、もう一度押してください。';return}
    renderRan();updRanBtn();
    msg.textContent=ran[current.id]?'記録しました。ホームの「走った記録」に出ます。':'記録を取り消しました。';
  }catch(e){msg.textContent='うまく動きませんでした。('+(e&&e.message?e.message:e)+')'}
  try{pushMine()}catch(e){}
});
var MEMO_KEY='tour_ranmemo_v1',memo={};
try{memo=JSON.parse(localStorage.getItem(MEMO_KEY)||'{}')||{}}catch(e){memo={}}
function saveMemo(){try{localStorage.setItem(MEMO_KEY,JSON.stringify(memo));return true}catch(e){return false}}
var calY=new Date().getFullYear(),calM=new Date().getMonth();
function ranIds(){if(!ran||typeof ran!=='object'||Array.isArray(ran))return [];return Object.keys(ran).filter(function(id){return /^\d{4}-\d{2}-\d{2}$/.test(String(ran[id]))&&courses.some(function(c){return c.id===id})})}
function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function renderCal(){
  var box=document.getElementById('cal');if(!box)return;box.textContent='';
  var ids=ranIds(),pre=calY+'-'+('0'+(calM+1)).slice(-2)+'-',days={},tot=0,cnt=0;
  ids.forEach(function(id){var d=String(ran[id]);if(d.indexOf(pre)===0){days[parseInt(d.slice(8,10),10)]=1;cnt++;tot+=kmNum(courses.filter(function(c){return c.id===id})[0])}});
  var h=mk('div','calh'),pb=mk('button','btn sm ghost','前の月'),nb=mk('button','btn sm ghost','次の月'),tt=mk('b','',calY+'年'+(calM+1)+'月 '+cnt+'回 約'+tot+'km');
  pb.type='button';nb.type='button';
  pb.onclick=function(){calM--;if(calM<0){calM=11;calY--}renderCal()};
  nb.onclick=function(){calM++;if(calM>11){calM=0;calY++}renderCal()};
  h.appendChild(pb);h.appendChild(tt);h.appendChild(nb);box.appendChild(h);
  var g=mk('div','calg');
  '日月火水木金土'.split('').forEach(function(w){g.appendChild(mk('b','',w))});
  var first=new Date(calY,calM,1).getDay(),dim=new Date(calY,calM+1,0).getDate(),now=new Date();
  for(var i=0;i<first;i++)g.appendChild(mk('span'));
  for(var d=1;d<=dim;d++){var s=mk('span','',String(d));if(days[d])s.className='on';if(now.getFullYear()===calY&&now.getMonth()===calM&&now.getDate()===d)s.className+=' today';g.appendChild(s)}
  box.appendChild(g);
}
function shrinkPhoto(file,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',0.7))};im.onerror=function(){cb('')};im.src=r.result};r.onerror=function(){cb('')};r.readAsDataURL(file)}
function renderMemos(){
  var ids=ranIds().sort(function(a,b){return String(ran[b]).localeCompare(String(ran[a]))}).slice(0,ranAll?999:8),lis=document.querySelectorAll('#ran-list li');
  ids.forEach(function(id,i){
    var li=lis[i];if(!li)return;li.style.flexWrap='wrap';li.style.alignItems='center';var mm=memo[id]||{};
    if(mm.p&&/^data:image\/jpeg;base64,/.test(mm.p)){var im=mk('img','rthumb');im.src=mm.p;im.alt='';li.appendChild(im)}
    if(mm.m)li.appendChild(mk('span','',mm.m));
    var eb=mk('button','btn sm ghost','一言・写真');eb.type='button';li.appendChild(eb);
    var ed=mk('div','rmemo'),inp=mk('input');ed.hidden=true;inp.type='text';inp.maxLength=60;inp.placeholder='一言';inp.value=mm.m||'';
    var fl=mk('input');fl.type='file';fl.accept='image/*';
    var sv=mk('button','btn sm','保存'),ms=mk('span','wxsub'),pend='';sv.type='button';
    ed.appendChild(inp);ed.appendChild(fl);ed.appendChild(sv);ed.appendChild(ms);
    eb.onclick=function(){ed.hidden=!ed.hidden};
    fl.onchange=function(){if(fl.files&&fl.files[0]){shrinkPhoto(fl.files[0],function(u){pend=u;ms.textContent=u?'写真を選びました。保存を押します。':'写真を読めませんでした。'})}};
    sv.onclick=function(){var o=memo[id]||{};o.m=inp.value.slice(0,60);if(pend)o.p=pend;memo[id]=o;if(!saveMemo()){ms.textContent='保存できませんでした。';return}renderRan()};
    li.appendChild(ed);
  });
}
(function(){
  var ul=document.getElementById('ran-list');if(!ul||document.getElementById('ran-reset'))return;
  var w=mk('div','');w.id='ran-reset';w.style.cssText='display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px';
  var rb=mk('button','btn sm ghost','リセット');rb.type='button';rb.style.cssText='font-size:12px;opacity:.7';
  var q=mk('span','wxsub','本当に、全部消しますか?');q.hidden=true;
  var yes=mk('button','btn sm','消す');yes.type='button';yes.hidden=true;yes.style.background='#ec5f3f';yes.style.borderColor='#ec5f3f';yes.style.color='#fff';
  var no=mk('button','btn sm ghost','やめる');no.type='button';no.hidden=true;
  function ask(on){q.hidden=!on;yes.hidden=!on;no.hidden=!on;rb.hidden=on}
  rb.onclick=function(){ask(true)};no.onclick=function(){ask(false)};
  yes.onclick=function(){ran={};memo={};saveRan();saveMemo();ask(false);renderRan();updRanBtn();try{pushMine()}catch(e){}};
  var ln=mk('a','btn sm','LINEで友達に送る');ln.id='ran-line';ln.target='_blank';ln.rel='noopener';ln.href='#';ln.style.marginRight='auto';ln.hidden=true;w.appendChild(ln);
  [q,yes,no,rb].forEach(function(x){w.appendChild(x)});
  ul.parentNode.insertBefore(w,ul.nextSibling);
})();
/* 「LINEでこのアプリを友達に送る」は 管理画面へ移した */
