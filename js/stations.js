/* 俺の道: 道の駅の全道一覧 */
(function(){
  /* ひらがな・カタカナ・半角・全角・空白のちがいを、同じにして探す */
  function knorm(t){t=String(t||'');if(t.normalize)t=t.normalize('NFKC');return t.toLowerCase().replace(/[\u30a1-\u30f6]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-0x60)}).replace(/\s+/g,'')}
  var list=document.getElementById('st-list');if(!list||document.getElementById('eki-all-btn'))return;
  var ALL={"道央":[["みかさ","三笠市"],["スタープラザ芦別","芦別市"],["望羊中山","喜茂別町"],["いわない","岩内町"],["サンフラワー北竜","北竜町"],["みついし","新ひだか町"],["よってけ!島牧","島牧村"],["ハウスヤルビ奈井江","奈井江町"],["オスコイ!かもえない","神恵内村"],["マオイの丘公園","長沼町"],["樹海ロード日高","日高町"],["そうべつ情報館i(アイ)","壮瞥町"],["ニセコビュープラザ","ニセコ町"],["サラブレッドロード新冠","新冠町"],["田園の里うりゅう","雨竜町"],["みたら室蘭","室蘭市"],["スペース・アップルよいち","余市町"],["うたしないチロルの湯","歌志内市"],["くろまつない","黒松内町"],["たきかわ","滝川市"],["つるぬま","浦臼町"],["だて歴史の杜","伊達市"],["ライスランドふかがわ","深川市"],["230ルスツ","留寿都村"],["らんこし・ふるさとの丘","蘭越町"],["とようら","豊浦町"],["むかわ四季の館","むかわ町"],["サーモンパーク千歳","千歳市"],["花ロードえにわ","恵庭市"],["シェルプラザ・港","蘭越町"],["真狩フラワーセンター","真狩村"],["鐘のなるまち・ちっぷべつ","秩父別町"],["あぷた","洞爺湖町"],["名水の郷きょうごく","京極町"],["みなとま〜れ寿都","寿都町"],["とうや湖","洞爺湖町"],["ウトナイ湖","苫小牧市"],["しんしのつ","新篠津村"],["夕張メロード","夕張市"],["あかいがわ","赤井川村"],["北欧の風 道の駅とうべつ","当別町"],["石狩「あいろーど厚田」","石狩市"],["あびら D51ステーション","安平町"],["275つきがた","月形町"],["ふるびらたらこミュージアム","古平町"]],"道南":[["江差","江差町"],["あっさぶ","厚沢部町"],["てっくいランド大成","せたな町"],["YOU・遊・もり","森町"],["ルート229元和台","乙部町"],["上ノ国もんじゅ","上ノ国町"],["しりうち","知内町"],["横綱の里ふくしま","福島町"],["なとわ・えさん","函館市"],["つど〜る・プラザ・さわら","森町"],["北前船 松前","松前町"],["縄文ロマン 南かやべ","函館市"],["みそぎの郷 きこない","木古内町"],["しかべ間歇泉公園","鹿部町"],["なないろ・ななえ","七飯町"]],"道北":[["南ふらの","南富良野町"],["びふか","美深町"],["えんべつ富士見","遠別町"],["おといねっぷ","音威子府村"],["おびら鰊番屋","小平町"],["マリーンアイランド岡島","枝幸町"],["ピンネシリ","中頓別町"],["とうま","当麻町"],["ほっと♡はぼろ","羽幌町"],["さるふつ公園","猿払村"],["森と湖の里ほろかない","幌加内町"],["あさひかわ","旭川市"],["自然体感しむかっぷ","占冠村"],["なかがわ","中川町"],["てしお","天塩町"],["ひがしかわ「道草館」","東川町"],["えほんのさとけんぶち","剣淵町"],["風Wとままえ","苫前町"],["びえい「丘のくら」","美瑛町"],["☆ロマン街道しょさんべつ","初山別村"],["もち米の里☆なよろ","名寄市"],["わっかない","稚内市"],["びえい「白金ビルケ」","美瑛町"],["北オホーツクはまとんべつ","浜頓別町"],["るもい","留萌市"],["羊のまち 侍・しべつ","士別市"]],"オホーツク":[["かみゆうべつ温泉チューリップの湯","湧別町"],["まるせっぷ","遠軽町"],["オホーツク紋別","紋別市"],["おんねゆ温泉","北見市"],["おこっぺ","興部町"],["香りの里たきのうえ","滝上町"],["サロマ湖","佐呂間町"],["愛ランド湧別","湧別町"],["おうむ","雄武町"],["にしおこっぺ花夢","西興部村"],["はなやか(葉菜野花)小清水","小清水町"],["ぐるっとパノラマ美幌峠","美幌町"],["メルヘンの丘めまんべつ","大空町"],["あいおい","津別町"],["しらたき","遠軽町"],["うとろ・シリエトク","斜里町"],["しゃり","斜里町"],["パパスランドさっつる","清里町"],["流氷街道網走","網走市"],["ノンキーランド ひがしもこと","大空町"],["遠軽 森のオホーツク","遠軽町"]],"十勝":[["忠類","幕別町"],["おとふけ","音更町"],["なかさつない","中札内村"],["ピア21しほろ","士幌町"],["さらべつ","更別村"],["オーロラタウン93りくべつ","陸別町"],["コスモール大樹","大樹町"],["しかおい","鹿追町"],["あしょろ銀河ホール21","足寄町"],["うりまく","鹿追町"],["しほろ温泉","士幌町"],["ステラ★ほんべつ","本別町"],["うらほろ","浦幌町"],["かみしほろ","上士幌町"],["ガーデンスパ十勝川温泉","音更町"]],"釧路・根室":[["しらぬか恋問","白糠町"],["摩周温泉","弟子屈町"],["厚岸グルメパーク","厚岸町"],["阿寒丹頂の里","釧路市"],["スワン44ねむろ","根室市"],["知床・らうす","羅臼町"],["おだいとう","別海町"]]};
  var wrap=document.createElement('div');wrap.style.cssText='padding:0 20px 12px';
  var btn=document.createElement('button');btn.type='button';btn.id='eki-all-btn';btn.className='btn';btn.style.width='100%';
  var total=0;Object.keys(ALL).forEach(function(k){total+=ALL[k].length});
  btn.textContent='道の駅を、全道ぜんぶ見る('+total+'駅)';btn.setAttribute('aria-expanded','false');
  var panel=document.createElement('div');panel.hidden=false;btn.style.display='none';panel.style.cssText='margin-top:10px';
  var inp=document.createElement('input');inp.type='search';inp.placeholder='名前や町で、しぼる';inp.style.cssText='width:100%;box-sizing:border-box;padding:12px 16px;border-radius:999px;border:1px solid #2e3a3f;background:#0a0e10;color:#eef1ee;font-size:15px;margin-bottom:8px';
  inp.setAttribute('aria-label','道の駅を名前や町でしぼる');inp.autocomplete='off';inp.spellcheck=false;inp.setAttribute('enterkeyhint','search');inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();inp.blur()}});panel.appendChild(inp);
  var rows=[],heads=[];var TW={"三笠市":[43.24,141.87],"芦別市":[43.52,142.19],"喜茂別町":[42.8,140.98],"岩内町":[42.98,140.52],"北竜町":[43.72,141.87],"新ひだか町":[42.34,142.37],"島牧村":[42.7,140.08],"奈井江町":[43.4,141.87],"神恵内村":[43.17,140.47],"長沼町":[43.0,141.67],"日高町":[42.55,142.07],"壮瞥町":[42.55,140.93],"ニセコ町":[42.8,140.68],"新冠町":[42.35,142.47],"雨竜町":[43.7,141.9],"室蘭市":[42.32,140.98],"余市町":[43.19,140.79],"歌志内市":[43.48,142.05],"黒松内町":[42.67,140.3],"滝川市":[43.57,141.9],"浦臼町":[43.45,141.8],"伊達市":[42.47,140.87],"深川市":[43.72,142.05],"留寿都村":[42.76,140.84],"蘭越町":[42.81,140.52],"豊浦町":[42.58,140.72],"むかわ町":[42.58,141.93],"千歳市":[42.82,141.65],"恵庭市":[42.88,141.57],"真狩村":[42.78,140.8],"秩父別町":[43.78,141.92],"洞爺湖町":[42.58,140.8],"京極町":[42.87,140.92],"寿都町":[42.8,140.23],"苫小牧市":[42.63,141.6],"新篠津村":[43.21,141.64],"夕張市":[43.06,141.97],"赤井川村":[43.09,140.84],"当別町":[43.22,141.52],"石狩市":[43.17,141.32],"安平町":[42.88,141.8],"月形町":[43.33,141.65],"古平町":[43.27,140.57],"江差町":[41.87,140.13],"厚沢部町":[41.93,140.23],"せたな町":[42.35,139.95],"森町":[42.1,140.58],"乙部町":[41.95,140.12],"上ノ国町":[41.8,140.1],"知内町":[41.52,140.47],"福島町":[41.48,140.25],"函館市":[41.77,140.73],"松前町":[41.43,140.11],"木古内町":[41.68,140.43],"鹿部町":[41.97,140.98],"七飯町":[41.88,140.69],"南富良野町":[43.23,142.46],"美深町":[44.47,142.33],"遠別町":[44.72,141.78],"音威子府村":[44.73,142.27],"小平町":[44.02,141.65],"枝幸町":[44.94,142.58],"中頓別町":[44.98,142.28],"当麻町":[43.83,142.48],"羽幌町":[44.36,141.7],"猿払村":[45.33,142.12],"幌加内町":[44.02,142.43],"旭川市":[43.77,142.37],"占冠村":[43.0,142.4],"中川町":[44.81,142.08],"天塩町":[44.88,141.73],"東川町":[43.7,142.52],"剣淵町":[44.1,142.38],"苫前町":[44.32,141.65],"美瑛町":[43.59,142.47],"初山別村":[44.55,141.8],"名寄市":[44.35,142.47],"稚内市":[45.42,141.67],"浜頓別町":[45.1,142.36],"留萌市":[43.93,141.63],"士別市":[44.18,142.4],"湧別町":[44.2,143.55],"遠軽町":[44.03,143.53],"紋別市":[44.35,143.35],"北見市":[43.8,143.89],"興部町":[44.47,143.1],"滝上町":[44.12,143.08],"佐呂間町":[44.02,143.83],"雄武町":[44.58,142.96],"西興部村":[44.35,142.93],"小清水町":[43.85,144.45],"美幌町":[43.83,144.1],"大空町":[43.91,144.15],"津別町":[43.68,144.02],"斜里町":[43.91,144.67],"清里町":[43.83,144.72],"網走市":[44.02,144.27],"幕別町":[42.9,143.33],"音更町":[43.0,143.17],"中札内村":[42.69,143.15],"士幌町":[43.17,143.23],"更別村":[42.59,143.18],"陸別町":[43.47,143.73],"大樹町":[42.5,143.16],"鹿追町":[43.1,143.08],"足寄町":[43.25,143.55],"本別町":[43.12,143.62],"浦幌町":[42.81,143.67],"上士幌町":[43.25,143.3],"白糠町":[43.05,144.08],"弟子屈町":[43.49,144.46],"厚岸町":[43.05,144.85],"釧路市":[42.98,144.38],"根室市":[43.33,145.58],"羅臼町":[44.02,145.18],"別海町":[43.39,145.12]},OV={"望羊中山":[42.86,141.1],"みついし":[42.22,142.64],"樹海ロード日高":[42.88,142.44],"サラブレッドロード新冠":[42.36,142.32],"シェルプラザ・港":[42.88,140.37],"ウトナイ湖":[42.7,141.69],"しんしのつ":[43.21,141.64],"夕張メロード":[42.94,142.04],"南ふらの":[43.17,142.57],"おびら鰊番屋":[44.14,141.66],"森と湖の里ほろかない":[44.12,142.14],"香りの里たきのうえ":[44.2,143.09],"愛ランド湧別":[44.13,143.72],"コスモール大樹":[42.49,143.27],"うりまく":[43.17,143.03],"石狩「あいろーど厚田」":[43.34,141.43],"なとわ・えさん":[41.8,141.17],"縄文ロマン 南かやべ":[41.93,140.98],"びえい「白金ビルケ」":[43.46,142.62],"おんねゆ温泉":[43.75,143.52],"ぐるっとパノラマ美幌峠":[43.66,144.13],"ノンキーランド ひがしもこと":[43.78,144.3],"うとろ・シリエトク":[44.07,144.99],"忠類":[42.62,143.28],"ガーデンスパ十勝川温泉":[43.05,143.31],"阿寒丹頂の里":[43.12,144.12],"おだいとう":[43.58,145.28]};function co(n,t){return OV[n]||TW[t]||null}
  Object.keys(ALL).forEach(function(k){
    var h=document.createElement('div');h.textContent=k+'('+ALL[k].length+')';h.style.cssText='font-weight:700;color:var(--accent);margin:22px 0 2px;font-size:12px;letter-spacing:.18em';panel.appendChild(h);
    var g={h:h,items:[]};heads.push(g);
    ALL[k].forEach(function(x){
      var a=document.createElement('a');a.target='_blank';a.rel='noopener';
      var q='道の駅 '+x[0].replace(/[☆★♡]/g,'')+' '+x[1];
      a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
      a.style.cssText='display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:13px 2px;margin:0;background:transparent;border:0;border-bottom:1px solid var(--line);border-radius:0;color:var(--ink);text-decoration:none;font-size:15px;font-weight:500';
      var n=document.createElement('span');n.textContent=x[0];var t=document.createElement('span');t.textContent=x[1];t.style.color='#8e9a9c';t.style.flex='none';var ds=document.createElement('b');ds.style.cssText='margin-left:8px;color:var(--ink);font-family:var(--num);font-weight:600;font-size:15px;letter-spacing:.04em';t.appendChild(ds);
      a.appendChild(n);a.appendChild(t);panel.appendChild(a);
      var r={a:a,s:knorm(x[0]+x[1]+k),c:co(x[0],x[1]),ds:ds,km:1e9,k:k};rows.push(r);g.items.push(r);
    });
  });
  /* 道の駅ごとの、いまの天気・気温・風(町の中心あたりの値。Open-Meteo) */
  (function(){
    var WK='tour_ekiwx_v4',got=false;
    rows.forEach(function(r){var w=document.createElement('small');w.className='ekiwx';r.w=w;r.a.firstChild.appendChild(w)});
    function col(v,y,rd){return v>=rd?'#ec5f3f':(v>=y?'#e7bf55':'')}
    function paint(d){rows.forEach(function(r){if(r.w.style.color==='rgb(142, 154, 156)'||r.w.style.color==='#8e9a9c'){r.w.textContent='';r.w.style.color=''}});rows.forEach(function(r){var x=r.c&&d[r.c[0]+','+r.c[1]];r.w.textContent='';if(!x)return;
      var t=document.createElement('b');t.textContent=x[0]+'℃';var tc=x[0]<=0?'#ec5f3f':(x[0]<=5?'#e7bf55':'');if(tc)t.style.color=tc;
      var k=document.createElement('span');k.textContent=((typeof WXC!=='undefined'&&WXC[x[1]])||'');
      var hl=document.createElement('span');if(x[4]!=null&&x[5]!=null){var hx=document.createElement('i');hx.textContent='最高'+x[4]+'℃';var hn=document.createElement('i');hn.textContent='最低'+x[5]+'℃';var nc=x[5]<=0?'#ec5f3f':(x[5]<=5?'#e7bf55':'');if(nc)hn.style.color=nc;hl.appendChild(hx);hl.appendChild(document.createTextNode(' / '));hl.appendChild(hn)}
      var wd=document.createElement('span');wd.textContent='風 '+x[2]+'m/s'+(x[6]!=null&&x[6]>=10?'(突風'+x[6]+')':'');var wc=col(Math.max(x[2],x[6]!=null?x[6]-5:0),10,15);if(wc)wd.style.color=wc;
      var rn=document.createElement('span');rn.textContent=((x[1]>=71&&x[1]<=77)||x[1]===85||x[1]===86||x[0]<=0?'雨・雪 ':'雨 ')+x[3]+'%';var rc=col(x[3],30,60);if(rc)rn.style.color=rc;
      [t,k,hl,wd,rn].forEach(function(e,i){if(!e.textContent)return;if(i)r.w.appendChild(document.createTextNode(i===1?' ':'  '));r.w.appendChild(e)})})}
    function load(){
      if(got)return;got=true;
      rows.forEach(function(r){if(!r.w.firstChild){r.w.textContent='天気を取っています…';r.w.style.color='#8e9a9c'}});
      try{var c=JSON.parse(localStorage.getItem(WK)||'null');if(c&&Date.now()-c.t<30*60000&&c.d){paint(c.d);return}}catch(e){}
      var pts=[],seen={};rows.forEach(function(r){if(r.c){var k=r.c[0]+','+r.c[1];if(!seen[k]){seen[k]=1;pts.push(r.c)}}});
      var parts=[];for(var i=0;i<pts.length;i+=60)parts.push(pts.slice(i,i+60));
      Promise.all(parts.map(function(p){
        var u='https://api.open-meteo.com/v1/forecast?latitude='+p.map(function(x){return x[0]}).join(',')+'&longitude='+p.map(function(x){return x[1]}).join(',')+'&current=temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m&daily=temperature_2m_max,temperature_2m_min&hourly=precipitation_probability&forecast_hours=6&wind_speed_unit=ms&timezone=Asia%2FTokyo&forecast_days=1';
        var ac=window.AbortController?new AbortController():null;if(ac)setTimeout(function(){ac.abort()},15000);return fetch(u,ac?{signal:ac.signal}:{}).then(function(r){if(!r.ok)throw new Error('http');return r.json()}).then(function(j){if(!Array.isArray(j))j=[j];return j.map(function(x,i){return [p[i],x]})});
      })).then(function(all){
        var d={};all.forEach(function(l){l.forEach(function(e){var x=e[1];if(!x||!x.current)return;var pr=null;(x.hourly&&x.hourly.precipitation_probability||[]).forEach(function(v){if(v!=null&&(pr==null||v>pr))pr=v});var dl=x.daily||{},mx=dl.temperature_2m_max?dl.temperature_2m_max[0]:null,mn=dl.temperature_2m_min?dl.temperature_2m_min[0]:null;d[e[0][0]+','+e[0][1]]=[Math.round(x.current.temperature_2m),x.current.weather_code,Math.round(x.current.wind_speed_10m),pr==null?'-':pr,mx==null?null:Math.round(mx),mn==null?null:Math.round(mn),x.current.wind_gusts_10m==null?null:Math.round(x.current.wind_gusts_10m)]})});
        paint(d);try{localStorage.setItem(WK,JSON.stringify({t:Date.now(),d:d}))}catch(e){}
      }).catch(function(){got=false;rows.forEach(function(r){r.w.textContent=''});if(rows[0])rows[0].w.textContent='天気を取れませんでした。電波のよい所で、もう一度ひらいてください。'});
    }
    if(window.IntersectionObserver){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){load()}});io.observe(panel)}else{load()}
  })();
  var nt=document.createElement('p');nt.textContent='名前を押すと、地図が開きます。天気は、駅のある町の「いま」の気温・天気・風です。最高・最低は今日の予報、雨・雪はこれから6時間でいちばん高い確率です。駅の数や名前は、変わることがあります。';nt.style.cssText='font-size:12px;color:#8e9a9c;margin:8px 0 0';panel.appendChild(nt);
  inp.addEventListener('input',function(){
    var v=knorm(inp.value).replace(/道の駅|みちのえき/g,'');
    var hit=function(r,ur){return (!ur||!reg||r.k===reg)&&(!v||r.s.indexOf(v)>=0)};
    /* えらんだ地域に無いときは、ぜんぶの地域から探す(しぼり込みで0件にならないように) */
    var useReg=!(v&&reg&&!rows.some(function(r){return hit(r,true)})&&rows.some(function(r){return hit(r,false)}));
    rows.forEach(function(r){r.a.style.display=hit(r,useReg)?'flex':'none'});
    heads.forEach(function(g){var any=g.items.some(function(r){return r.a.style.display!=='none'});g.h.style.display=(any&&!byDist)?'':'none'});
    var none=!rows.some(function(r){return r.a.style.display!=='none'});
    if(!nt.dataset.t)nt.dataset.t=nt.textContent;
    nt.textContent=none?'見つかりませんでした。町の名前か、駅の名前を、ひらがなか漢字で入れてみてください。':(!useReg?'えらんだ地域には無かったので、ぜんぶの地域から出しています。':nt.dataset.t);nt.style.color=(none||!useReg)?'#e7bf55':'#8e9a9c';
  });
  btn.addEventListener('click',function(){panel.hidden=false;btn.setAttribute('aria-expanded','true');btn.style.display='none'});
  var here=null,byDist=false,want=false,sb=document.createElement('button');sb.type='button';sb.className='btn sm ghost';sb.textContent='近い順に並べる';sb.style.cssText='margin-bottom:8px';sb.hidden=false;
  var msg=document.createElement('div');msg.style.cssText='font-size:12px;color:#8e9a9c;margin-bottom:8px';
  panel.insertBefore(sb,inp.nextSibling);panel.insertBefore(msg,sb);
  var reg='',chipBox=document.createElement('div');chipBox.id='st-chips';chipBox.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px';var chipBtns=[];
  [['','ぜんぶ']].concat(Object.keys(ALL).map(function(k){return [k,k+'('+ALL[k].length+')']})).forEach(function(p){
    var c=document.createElement('button');c.type='button';c.textContent=p[1];c.style.cssText='padding:9px 16px;border-radius:999px;border:1px solid #2e3a3f;background:transparent;color:#eef1ee;font-size:14px;font-weight:700;min-height:44px;font-family:inherit;cursor:pointer';
    c.addEventListener('click',function(){reg=p[0];chipBtns.forEach(function(b){var on=b.k===reg;b.el.style.background=on?'#eef1ee':'transparent';b.el.style.borderColor=on?'#eef1ee':'#2e3a3f';b.el.style.color=on?'#0a0e10':'#eef1ee'});inp.dispatchEvent(new Event('input'))});
    chipBtns.push({k:p[0],el:c});chipBox.appendChild(c);
  });
  chipBtns[0].el.style.background='#eef1ee';chipBtns[0].el.style.borderColor='#eef1ee';chipBtns[0].el.style.color='#0a0e10';
  sb.style.cssText='margin:0 0 10px;width:100%;padding:12px;font-size:15px;min-height:46px';
  panel.insertBefore(chipBox,msg);
  function hav(a,b,c,d){var p=Math.PI/180,dl=(d-b)*p,dp=(c-a)*p,h=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(a*p)*Math.cos(c*p)*Math.sin(dl/2)*Math.sin(dl/2);return 2*6371*Math.asin(Math.sqrt(h))}
  function showD0(){rows.forEach(function(r){if(here&&r.c){r.km=Math.round(hav(here.la,here.lo,r.c[0],r.c[1])*1.3);r.ds.textContent='約'+r.km+'km'}else{r.km=1e9;r.ds.textContent=''}})}
  /* 道で走る距離(OSRM・地図データ OpenStreetMap)。取れないときは、まっすぐの距離の約1.3倍の目安のまま */
  var roadTok=0,roadCache={},roadBusy={},locating=false;
  function showD(){showD0();roadD()}
  function roadD(){
    if(!here||!window.fetch)return;var tok=++roadTok,la=Math.round(here.la*100)/100,lo=Math.round(here.lo*100)/100,key=la+','+lo;
    var dst=rows.filter(function(r){return r.c});if(!dst.length)return;
    function apply(km){if(tok!==roadTok)return;var n=0;dst.forEach(function(r,i){var v=km[i];if(v!=null&&isFinite(v)){r.km=Math.max(1,Math.round(v));r.ds.textContent='約'+r.km+'km';n++}});
      if(n){msg.textContent=msg.textContent.replace(/道のりの目安です\(まっすぐの距離の約1\.3倍\)。?/,'道で走る距離(片道)です。');if(byDist)layout()}}
    if(roadCache[key]){apply(roadCache[key]);return}
    if(roadBusy[key]){roadTok=roadBusy[key];return}roadBusy[key]=tok;
    var out=new Array(dst.length),jobs=[];
    for(var i=0;i<dst.length;i+=80)(function(st){var part=dst.slice(st,st+80);
      var url='https://router.project-osrm.org/table/v1/driving/'+lo+','+la+';'+part.map(function(r){return r.c[1].toFixed(4)+','+r.c[0].toFixed(4)}).join(';')+'?sources=0&annotations=distance';
      var ac=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(ac)ac.abort()},12000);
      jobs.push(fetch(url,ac?{signal:ac.signal}:{}).then(function(res){return res.json()}).then(function(j){clearTimeout(tm);var d=j&&j.distances&&j.distances[0];if(!d)throw 0;part.forEach(function(r,k){var v=d[k+1];out[st+k]=v==null?null:v/1000})}))})(i);
    Promise.all(jobs).then(function(){roadBusy[key]=0;roadCache[key]=out;apply(out)}).catch(function(){roadBusy[key]=0});
  }
  function layout(){
    if(byDist){heads.forEach(function(g){g.h.style.display='none'});rows.slice().sort(function(a,b){return a.km-b.km}).forEach(function(r){panel.insertBefore(r.a,nt)})}
    else{heads.forEach(function(g){g.h.style.display='';panel.insertBefore(g.h,nt);g.items.forEach(function(r){panel.insertBefore(r.a,nt)})})}
    inp.dispatchEvent(new Event('input'));
  }
  function locate(){
    if(!navigator.geolocation){msg.textContent='この端末では、現在地が使えません。';return}
    if(locating)return;locating=true;
    msg.textContent='現在地を調べています…';
    navigator.geolocation.getCurrentPosition(function(p){locating=false;here={la:p.coords.latitude,lo:p.coords.longitude};showD();sb.hidden=false;msg.textContent='現在地から、道のりの目安です(まっすぐの距離の約1.3倍)。町の中心からの、おおよその値です。';if(byDist||want){want=false;byDist=true;sb.textContent='地域ごとに戻す';layout()}},function(){locating=false;msg.textContent='現在地が取れません。下の町を押すと、そこからの距離が出ます。';mp(msg.parentNode,function(la,lo){here={la:la,lo:lo};showD();sb.hidden=false;msg.textContent='選んだ町からの、道のりの目安です(まっすぐの距離の約1.3倍)。';if(byDist||want){want=false;byDist=true;sb.textContent='地域ごとに戻す';layout()}},msg)},{enableHighAccuracy:false,timeout:8000,maximumAge:300000});
  }
  sb.addEventListener('click',function(){if(!here){want=true;locate();return}byDist=!byDist;sb.textContent=byDist?'地域ごとに戻す':'近い順に並べる';layout()});
  btn.addEventListener('click',function(){if(!panel.hidden&&!here)locate()});
  wrap.appendChild(btn);wrap.appendChild(panel);list.parentNode.insertBefore(wrap,list);
})();

