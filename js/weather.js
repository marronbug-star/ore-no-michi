/* 俺の道: 天気のデータと、Open-Meteo からの取得 */
var RAIN_URL='https://www.jma.go.jp/bosai/nowc/';
var WXLL={otaru:[43.33,140.35],shikotsu:[42.77,141.33],niseko:[42.80,140.69],toya:[42.60,140.83],shiraoi:[42.50,141.15],yubari:[43.06,141.97],yoichi:[43.14,140.80]};
var WXC={0:'快晴',1:'晴れ',2:'晴れ時々くもり',3:'くもり',45:'霧',48:'霧',51:'小雨',53:'小雨',55:'雨',56:'みぞれ',57:'みぞれ',61:'雨',63:'雨',65:'強い雨',66:'みぞれ',67:'みぞれ',71:'雪',73:'雪',75:'大雪',77:'雪',80:'にわか雨',81:'にわか雨',82:'激しい雨',85:'雪',86:'雪',95:'雷雨',96:'雷雨',99:'雷雨'};
var WXP={
 otaru:[['小樽',43.19,141.00],['余市',43.19,140.79],['積丹岬',43.33,140.35]],
 shikotsu:[['定山渓',42.97,141.16],['支笏湖',42.77,141.33]],
 niseko:[['中山峠',42.83,141.07],['京極(ふきだし公園)',42.86,140.90],['ニセコ',42.80,140.69]],
 toya:[['中山峠',42.83,141.07],['洞爺湖温泉',42.57,140.82]],
 shiraoi:[['苫小牧',42.63,141.61],['白老',42.55,141.35],['登別温泉',42.50,141.15]],
 yubari:[['長沼',42.99,141.67],['夕張',43.06,141.97],['シューパロ湖',43.07,142.00]],
 yoichi:[['余市',43.19,140.79],['赤井川',43.08,140.83]],
 takino:[['滝野すずらん丘陵公園',42.93,141.42]],
 ishikari:[['石狩',43.17,141.32],['厚田',43.40,141.43]],
 otarucity:[['小樽',43.19,141.00]],
 jozankei:[['定山渓',42.97,141.16]],
 moerenuma:[['モエレ沼公園',43.13,141.44]],
 nopporo:[['野幌森林公園',43.04,141.53]],
 kitahiroshima:[['北広島',42.99,141.56]],
 tobetsu:[['当別',43.22,141.52]],
 eniwa:[['恵庭',42.88,141.58]],
 naganuma:[['長沼',42.99,141.73]],
 asari:[['定山渓',42.97,141.16],['朝里峠',43.08,141.09]],
 nakayama:[['定山渓',42.97,141.16],['中山峠',42.83,141.07]],
 nanporo:[['南幌温泉',43.07,141.6]],
 shinshinotsu:[['新篠津',43.21,141.64]],
 ebetsu:[['江別',43.10,141.54]],
 chitose:[['千歳',42.83,141.65]],
 furano:[['富良野',43.34,142.38],['美瑛',43.59,142.47]],
 rumoi:[['石狩',43.17,141.32],['増毛',43.86,141.53],['留萌',43.94,141.64]],
 muroran:[['苫小牧',42.63,141.61],['登別',42.41,141.11],['地球岬',42.31,140.98]],
 obihiro:[['清水',43.00,142.89],['帯広',42.92,143.20]],
 sounkyo:[['旭川',43.77,142.36],['上川',43.85,142.77],['層雲峡',43.72,142.95]],
 erimo:[['苫小牧',42.63,141.61],['静内',42.34,142.37],['襟裳岬',41.93,143.25]]};
function wxPts(c){
  var l=WXP[c.id]||[[c.dest,43.06,141.35]];
  var r=[{n:'札幌(出発)',a:43.06,b:141.35}];
  l.forEach(function(x,i){r.push({n:x[0]+(i===l.length-1?'(ゴール)':''),a:x[1],b:x[2]})});
  return r;
}
function rainCol(n){return n>=60?'#ec5f3f':(n>=30?'#e7bf55':'#5fc89a')}
function wxShow(rows,note,srcs,outEl){
  var out=outEl;if(!out)return;out.textContent='';
  rows.forEach(function(r){
    var d=document.createElement('div');d.className='wxrow';
    var n=document.createElement('b');n.textContent=(r.at?r.at+' ':'')+r.place;
    var t=document.createElement('div');t.className='t';t.textContent=(r.now!=null&&r.now!==''?r.now+'℃':'-');
    var w=document.createElement('div');w.className='d';w.textContent=(r.weather||'')+'  最高'+(r.max==='-'||r.max==null||r.max===''?'-':r.max+'℃')+' / 最低'+(r.min==='-'||r.min==null||r.min===''?'-':r.min+'℃')+(r.est?'(近くの値から推定)':'');
    var q=document.createElement('div');q.className='r';q.textContent=(r.rain!=null&&r.rain!==''?'雨の確率 '+r.rain+'%':'');if(r.rain!=null&&r.rain!==''){q.className='r rc';q.style.color=rainCol(Number(r.rain))}
    d.appendChild(n);d.appendChild(t);d.appendChild(w);d.appendChild(q);out.appendChild(d);
  });
  var mx=-1;rows.forEach(function(r){var n=Number(r.rain);if(r.rain!=null&&r.rain!==''&&!isNaN(n)&&n>mx)mx=n});
  if(mx>=0){var rv=document.createElement('div');rv.className='rainv';rv.style.setProperty('--rc',rainCol(mx));
    var snw=rows.some(function(r){return /雪/.test(String(r.weather||''))});rv.textContent=mx>=60?'雨の心配が大きいです。日を変えるか、別のコースにすることも考えてください。(最大 '+mx+'%)':(snw?'雪の予報があります。路面がすべりやすく、凍るおそれがあります。(雨・雪 最大 '+mx+'%)':(mx>=30?'雨が降るかもしれません。雨具と、すべりやすい路面に備えてください。(最大 '+mx+'%)':'いまのところ、雨の心配は少ないです。(最大 '+mx+'%)'));
    out.appendChild(rv)}
  var cold=rows.some(function(r){return r.now!=null&&r.now!==''&&Number(r.now)<=3});
  if(cold){var wn=document.createElement('div');wn.className='src';wn.style.cssText='color:#ec5f3f;font-weight:700;font-size:14px;margin-top:10px';wn.textContent='3℃以下の場所があります。路面が凍るおそれがあります。この温度では、走らないでください。';out.appendChild(wn)}
  var p=document.createElement('div');p.className='src';p.textContent=note;out.appendChild(p);
  (srcs||[]).slice(0,3).forEach(function(x){
    if(!x||!/^https?:\/\//.test(x.url))return;
    var a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener';a.textContent=x.title||x.url;
    var l=document.createElement('div');l.className='src';l.appendChild(a);out.appendChild(l);
  });
}
function wxTimes(c,hour){
  var tot=parseFloat((c.time.match(/[0-9.]+/)||['5'])[0])||5,out=tot/2,n=wxPts(c).length;
  var r=[];for(var i=0;i<n;i++)r.push(hour+out*i/(n-1));return r;
}
function hm(h){var m=Math.round((h%1)*60/10)*10,hh=Math.floor(h);if(m>=60){hh++;m=0}return hh+':'+(m<10?'0':'')+m}
function wxDirect(pts,times,day){
  var ac=new AbortController(),tm=setTimeout(function(){ac.abort()},9000);
  var u='https://api.open-meteo.com/v1/forecast?latitude='+pts.map(function(x){return x.a}).join(',')+'&longitude='+pts.map(function(x){return x.b}).join(',')+'&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m&wind_speed_unit=ms&daily=temperature_2m_max,temperature_2m_min,wind_speed_10m_max,wind_gusts_10m_max,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=2';
  return fetch(u,{signal:ac.signal}).then(function(r){clearTimeout(tm);if(!r.ok)throw new Error('http');return r.json()}).then(function(j){
    if(!Array.isArray(j))j=[j];
    return j.map(function(x,i){
      var k=day*24+Math.min(23,Math.round(times[i]));
      return {place:pts[i].n,at:hm(times[i]),now:Math.round(x.hourly.temperature_2m[k]),weather:WXC[x.hourly.weather_code[k]]||'くもり',max:Math.round(x.daily.temperature_2m_max[day]),min:Math.round(x.daily.temperature_2m_min[day]),rain:x.hourly.precipitation_probability[k],wind:(x.hourly.wind_speed_10m?Math.round(x.hourly.wind_speed_10m[k]):null),windMax:(x.daily.wind_speed_10m_max?Math.round(x.daily.wind_speed_10m_max[day]):null),gustMax:(x.daily.wind_gusts_10m_max&&x.daily.wind_gusts_10m_max[day]!=null?Math.round(x.daily.wind_gusts_10m_max[day]):null),rainMax:(x.daily.precipitation_probability_max?x.daily.precipitation_probability_max[day]:null)};
    });
  });
}
function wxRunFor(c,day,hour,btn,out,place){
  var pts=place||wxPts(c),times=place?[hour]:wxTimes(c,hour);
  btn.disabled=true;out.textContent='調べています。少し待ってください。';
  wxDirect(pts,times,day).then(function(rows){
    wxShow(rows,'Open-Meteoの予報です。通る時刻は目安です。更新: '+new Date().toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}),[],out);
  }).catch(function(){
    out.textContent='いまは、天気を取ってこられませんでした。「雨雲の動きを見る」のボタンを使ってください。';
  }).then(function(){btn.disabled=false});
}
