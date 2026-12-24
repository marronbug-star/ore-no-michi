/* 俺の道: ホームの写真・折りたたみの箱 */
(function(){
  var img=document.getElementById('hero-img'),f=document.getElementById('ph-file'),
      chg=document.getElementById('ph-change'),rst=document.getElementById('ph-reset'),msg=document.getElementById('ph-msg');
  var ORIG=img.getAttribute('src'),KEY='tour_photo_v1';
  function say(t){msg.textContent=t||''}
  function apply(u){img.src=u;img.removeAttribute('width');img.removeAttribute('height');rst.hidden=false}
  try{var sv=localStorage.getItem(KEY);if(sv&&sv.indexOf('data:image/')===0)apply(sv)}catch(e){}
  chg.addEventListener('click',function(){f.click()});
  rst.addEventListener('click',function(){
    img.src=ORIG;rst.hidden=true;say('');
    try{localStorage.removeItem(KEY)}catch(e){}
  });
  f.addEventListener('change',function(){
    var file=f.files&&f.files[0];f.value='';
    if(!file)return;
    if(!/^image\//.test(file.type)){say('写真のファイルを選んでください。');return}
    say('写真を読んでいます…');
    var fr=new FileReader();
    fr.onerror=function(){say('写真を読めませんでした。')};
    fr.onload=function(){
      var im=new Image();
      im.onerror=function(){say('この写真は、開けませんでした。ほかの写真を選んでください。')};
      im.onload=function(){
        var W=900,sc=Math.min(1,W/im.naturalWidth),w=Math.round(im.naturalWidth*sc),h=Math.round(im.naturalHeight*sc);
        var c=document.createElement('canvas');c.width=w;c.height=h;
        c.getContext('2d').drawImage(im,0,0,w,h);
        var u=c.toDataURL('image/jpeg',0.82);
        apply(u);
        try{localStorage.setItem(KEY,u);say('変えました。この端末に、保存しました。')}
        catch(e){say('変えました。ただ、保存できないので、開き直すと、もとに戻ります。')}
      };
      im.src=fr.result;
    };
    fr.readAsDataURL(file);
  });
})();

(function(){
  var ids=['runbox','gobox','hwx','ran-box'];
  ids.forEach(function(id){
    var box=document.getElementById(id);if(!box)return;
    var h=box.querySelector('h3');if(!h)return;
    var title=h.textContent;
    var body=document.createElement('div');body.className='bbody';body.hidden=true;body.id=id+'-body';
    var n=h.nextSibling;while(n){var nx=n.nextSibling;body.appendChild(n);n=nx}
    box.appendChild(body);
    var b=document.createElement('button');b.type='button';b.className='bhead';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',body.id);
    var t=document.createElement('span');t.className='bt';t.textContent=title;
    var sm=document.createElement('span');sm.className='bs';sm.id=id+'-sum';
    var c=document.createElement('span');c.className='bc';c.setAttribute('aria-hidden','true');
    b.appendChild(t);b.appendChild(sm);b.appendChild(c);
    h.textContent='';h.appendChild(b);box.classList.add('fold');
    if(id==='ran-box'){
      if(typeof renderRan==='function')renderRan();
      body.hidden=false;b.setAttribute('aria-expanded','true');
      c.style.display='none';b.style.cursor='default';b.removeAttribute('aria-controls');var hr0=document.querySelector('.hero');if(hr0&&hr0.parentNode){var rf=hr0;['gobox','runbox','grp-box','ran-box'].forEach(function(i2){var b2=document.getElementById(i2);if(b2){hr0.parentNode.insertBefore(b2,rf.nextSibling);rf=b2}})}
    }
    if(id!=='ran-box')b.addEventListener('click',function(){
      var open=body.hidden;body.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false');
    });
  });
})();

