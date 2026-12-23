/* 俺の道: 画面の切りかえと、地図・天気のリンク */
var views=['home','courses','detail','shop','safety'];
var tabOf={home:'home',courses:'courses',detail:'courses',shop:'shop',safety:'safety'};
var noHw=0;
function dirUrl(dest,origin){
  var u='https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+encodeURIComponent(dest);
  if(noHw===1){u+='&avoid=highways'}
  if(noHw===2){var l=(typeof WXP!=='undefined'&&WXP[current.id])||[];var w=l.slice(0,-1).map(function(x){return x[0].replace(/\(.*\)/,'')+' 北海道'});if(w.length){u+='&waypoints='+encodeURIComponent(w.join('|'))}}
  if(origin){u+='&origin='+encodeURIComponent(origin)}
  return u;
}
function mapUrl(q){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}
document.querySelectorAll('.mapq').forEach(function(a){
  a.href=mapUrl(a.dataset.q);a.target='_blank';a.rel='noopener';
});
function show(name){
  views.forEach(function(v){document.getElementById('v-'+v).hidden=(v!==name)});
  document.querySelectorAll('nav button').forEach(function(b){
    if(b.dataset.go===tabOf[name]){b.setAttribute('aria-current','page')}else{b.removeAttribute('aria-current')}
  });
  window.scrollTo(0,0);
}
function wxUrl(c){return 'https://www.google.com/search?q='+encodeURIComponent(c.dest+' 天気')}
