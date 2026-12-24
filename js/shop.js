/* 俺の道: 補給・道の駅の並べ方 */
(function(){
  var MAPQ='https://www.google.com/maps/search/?api=1&query=';
  var ST=[
   {k:'eki',area:'当別町',name:'北欧の風 道の駅とうべつ',park:'あり(道の駅には、駐車場があります)',sum:'札幌の市街地から、いちばん近い道の駅です。',pts:['国道337号ぞいです。','北欧風の建物が目じるしです。','カフェや、持ち帰りのお店、パンやお菓子があります。'],q:'道の駅 北欧の風 とうべつ'},
   {k:'eki',area:'石狩市',name:'道の駅 あいろーど厚田',park:'あり(無料)',sum:'日本海が見わたせる、3階建ての道の駅です。',adr:'石狩市厚田区厚田98-2',pts:['国道231号(オロロンライン)ぞいです。','上の階の展望から、日本海が見えます。夕日がきれいと言われています。','厚田産のそば粉の十割そばや、ニシンそばが名物です。','冬は、一部のお店が休みです。'],q:'道の駅 石狩 あいろーど厚田'},
   {k:'eki',area:'千歳市',name:'道の駅 サーモンパーク千歳',park:'あり(道の駅には、駐車場があります)',sum:'サケが帰ってくる川のそばにある道の駅です。',pts:['サケのふるさと千歳水族館が、となりにあります。','レストランやフードコート、野菜の直売所があります。','新千歳空港から、車で10分ほどです。'],q:'道の駅 サーモンパーク千歳'},
   {k:'eki',area:'苫小牧市',name:'道の駅 ウトナイ湖',park:'あり(約80台)',sum:'ウトナイ湖のほとりにある道の駅です。野鳥が集まります。',pts:['展望台から、湖と野鳥が見えます。','シマエナガのグッズが、300種類以上あります。','新千歳空港から、車で15分ほどです。'],q:'道の駅 ウトナイ湖'},
   {k:'eki',area:'喜茂別町',name:'道の駅 望羊中山',park:'あり(道の駅には、駐車場があります)',sum:'中山峠のてっぺんにある道の駅です。羊蹄山が見えます。',adr:'虻田郡喜茂別町字川上345',pts:['国道230号ぞいです。札幌の市街地から、約45kmです。','展望台から、羊蹄山が見えます。','名物は「あげいも」です。あんドーナツや、中山チキンもあります。'],q:'道の駅 望羊中山'},
   {k:'eki',area:'留寿都村',name:'道の駅 230ルスツ',park:'あり(道の駅には、駐車場があります)',sum:'地元の野菜が、たくさん並ぶ道の駅です。',adr:'虻田郡留寿都村留寿都127',pts:['国道230号ぞいです。','農産物の直売所と、ピザのお店があります。','ルスツ豚の豚丼が食べられます。長いもが人気です。'],q:'道の駅 230ルスツ'},
   {k:'eki',area:'夕張市',name:'道の駅 夕張メロード',park:'あり(道の駅には、駐車場があります)',sum:'新夕張駅のとなりにある道の駅です。',adr:'夕張市紅葉山526-19',pts:['夕張ICから、約1.5kmです。','夕張メロンのバウムクーヘンや、「たんどら」が名物です。'],q:'道の駅 夕張メロード'}
  ];
  var KN={eki:'道の駅',gas:'ガソリン',shop:'お店'};
  var list=document.getElementById('st-list');
  if(!list)return;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  ST.forEach(function(d,i){
    var it=el('div','sti');it.setAttribute('data-k',d.k);
    var h=el('button','sth');h.type='button';h.setAttribute('aria-expanded','false');h.setAttribute('aria-controls','stb'+i);
    h.appendChild(el('span','k '+d.k,KN[d.k]));
    var tt=el('span','tt');tt.appendChild(el('div','ar',d.area+(d.park&&d.park.indexOf('あり')===0?'  P あり':'')));tt.appendChild(el('div','nm',d.name));h.appendChild(tt);
    var c=el('span','bc');c.setAttribute('aria-hidden','true');h.appendChild(c);
    var b=el('div','stb');b.id='stb'+i;b.hidden=true;
    b.appendChild(el('p','',d.sum));
    if(d.pts&&d.pts.length){var ul=el('ul');d.pts.forEach(function(x){ul.appendChild(el('li','',x))});b.appendChild(ul)}
    if(d.adr)b.appendChild(el('div','adr','住所: '+d.adr));
    if(d.park){var pk=el('div','pk');pk.appendChild(el('b','','駐車場: '));pk.appendChild(document.createTextNode(d.park));b.appendChild(pk)}
    var ac=el('div','actions');
    var m=el('a','btn sm',d.k==='gas'?'現在地の近くを探す':'地図を開く');m.href=d.map||(MAPQ+encodeURIComponent(d.q));m.target='_blank';m.rel='noopener';ac.appendChild(m);
    if(d.tel){var t=el('a','btn sm ghost','電話する');t.href='tel:'+d.tel;ac.appendChild(t)}
    b.appendChild(ac);
    h.addEventListener('click',function(){var o=b.hidden;b.hidden=!o;h.setAttribute('aria-expanded',o?'true':'false')});
    it.appendChild(h);it.appendChild(b);list.appendChild(it);
  });
})();

(function(){
  var MAPQ='https://www.google.com/maps/search/?api=1&query=';
  var parkOn=document.getElementById('near-park');
  var links=[];
  function fill(id,arr,park){
    var box=document.getElementById(id);if(!box)return;
    arr.forEach(function(x){
      var a=document.createElement('a');a.className='btn sm ghost';a.textContent=x[0];
      a.target='_blank';a.rel='noopener';box.appendChild(a);links.push({a:a,q:x[1],park:park});
    });
  }
  function upd(){links.forEach(function(l){var q=l.q+(l.park&&parkOn&&parkOn.checked?' 駐車場あり':'');l.a.href=MAPQ+encodeURIComponent(q);l.a.setAttribute('data-nearq',q)})}
  fill('near-food',[['ラーメン','ラーメン'],['定食','定食'],['そば・うどん','そば うどん'],['カレー','カレー'],['海鮮・寿司','海鮮 寿司']],true);
  fill('near-food',[['カフェ','カフェ'],['お肉屋さん','精肉店'],['温泉','温泉'],['お土産','お土産'],['コンビニ','コンビニ'],['バイク屋','バイクショップ']],false);
  if(parkOn)parkOn.addEventListener('change',upd);
  upd();
})();

(function(){
  var sec=document.getElementById('v-safety');if(!sec)return;
  var boxes=sec.querySelectorAll('.box');var n=0;
  Array.prototype.forEach.call(boxes,function(box,i){
    if(box.getAttribute('data-nofold'))return;
    var h=box.querySelector('h3');if(!h||h.parentNode!==box)return;
    var title=h.textContent;n++;
    var body=document.createElement('div');body.className='bbody';body.id='sf-body'+i;
    var x=h.nextSibling;while(x){var nx=x.nextSibling;body.appendChild(x);x=nx}
    box.appendChild(body);
    var open=(title.indexOf('故障')===0);
    body.hidden=!open;
    var bt=document.createElement('button');bt.type='button';bt.className='bhead';bt.setAttribute('aria-expanded',open?'true':'false');bt.setAttribute('aria-controls',body.id);
    var t=document.createElement('span');t.className='bt';t.textContent=title;
    var c=document.createElement('span');c.className='bc';c.setAttribute('aria-hidden','true');
    bt.appendChild(t);bt.appendChild(c);h.textContent='';h.appendChild(bt);box.classList.add('fold');
    bt.addEventListener('click',function(){var o=body.hidden;body.hidden=!o;bt.setAttribute('aria-expanded',o?'true':'false')});
  });
})();

