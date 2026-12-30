(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var body=document.body, reduce=matchMedia('(prefers-reduced-motion:reduce)').matches, fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* nav: solid after scroll, hide on scroll down */
  var nav=$('#nav'),lastY=scrollY;
  if(document.getElementById('hero'))nav.classList.add('over');
  addEventListener('scroll',function(){var y=scrollY;nav.classList.toggle('solid',y>40);nav.classList.toggle('over',!!document.getElementById('hero')&&y<40);nav.classList.toggle('hide',y>lastY&&y>400&&!body.classList.contains('menu-open'));lastY=y},{passive:true});
  var bg=$('.burger');
  function setMenu(o){body.classList.toggle('menu-open',o);bg.setAttribute('aria-expanded',o)}
  bg.addEventListener('click',function(){setMenu(!body.classList.contains('menu-open'))});
  $$('.menu a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});

  /* fit big wordmarks to full container width at any screen size */
  function fit(){$$('[data-fit]').forEach(function(el){
    var s=el.firstElementChild;if(!s)return;
    el.style.fontSize='100px';s.style.display='inline-block';
    var cs=getComputedStyle(el),avail=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),w=s.offsetWidth;
    if(w>0&&avail>0)el.style.fontSize=(100*avail/w).toFixed(2)+'px';
  })}
  fit();addEventListener('resize',fit);addEventListener('load',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);

  /* reveal */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  $$('.rv').forEach(function(el){io.observe(el)});

  /* cursor ring with label */
  if(fine&&!reduce){
    var cur=$('.cursor'),dot=$('.c-dot'),ring=$('.c-ring'),mx=0,my=0,rx=0,ry=0;
    body.classList.add('has-cursor');
    addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;cur.classList.add('on');dot.style.transform='translate('+mx+'px,'+my+'px) translate(-50%,-50%)'},{passive:true});
    (function loop(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.transform='translate('+rx+'px,'+ry+'px) translate(-50%,-50%)';requestAnimationFrame(loop)})();
    /* adapt colour: cream ring over dark areas, ink ring over light areas */
    var DARK='.foot,.reviews,.cta,.price__c--hi,.btn-dark,.mbar a:last-child',dTick=0,lastDark=null;
    var isDark=function(el){
      if(!el)return false;if(el.closest(DARK))return true;
      for(var a=el;a&&a.nodeType===1;a=a.parentElement){
        var m=getComputedStyle(a).backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
        if(m&&(m[4]===undefined||parseFloat(m[4])>.5))return (.299*m[1]+.587*m[2]+.114*m[3])<110}
      return false};
    var tone=function(){dTick=0;var d=isDark(document.elementFromPoint(mx,my));if(d!==lastDark){lastDark=d;cur.classList.toggle('inv',d)}};
    var qtone=function(){if(!dTick)dTick=setTimeout(tone,60)};
    addEventListener('mousemove',qtone,{passive:true});addEventListener('scroll',qtone,{passive:true});
    var lab=$('.c-ring em');
    document.addEventListener('mouseover',function(e){
      var t=e.target.closest('[data-cur],a,button,summary,.ch__list li,.btn');
      cur.classList.remove('label','link');
      if(!t)return;
      if(t.dataset&&t.dataset.cur){lab.textContent=t.dataset.cur;cur.classList.add('label')}
      else cur.classList.add('link');
    });
  }

if($('#hero')){
  /* hero: spotlight glow follows pointer, photo drifts, word parallax on scroll */
  var hero=$('#hero'),stage=$('#stage'),tx=62,ty=46,cx=62,cy=46,vis=true,hRad=210,hTar=230,mob=matchMedia('(max-width:980px)').matches;
  hero.addEventListener('pointerenter',function(){hTar=mob?260:380});hero.addEventListener('pointerleave',function(){hTar=230});
  hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*100;ty=(e.clientY-r.top)/r.height*100});
  /* touch devices: no cursor, so the light drifts on its own, follows a finger, and tracks scroll */
  var touch=!fine,hold=0,t0=performance.now();
  if(touch){
    hTar=Math.min(innerWidth*.62,300);hRad=hTar*.8;
    var tp=function(e){var t=e.touches?e.touches[0]:e,r=hero.getBoundingClientRect();tx=(t.clientX-r.left)/r.width*100;ty=(t.clientY-r.top)/r.height*100;hold=performance.now()+2600;hTar=Math.min(innerWidth*.72,340)};
    hero.addEventListener('touchstart',tp,{passive:true});hero.addEventListener('touchmove',tp,{passive:true});
    hero.addEventListener('touchend',function(){hTar=Math.min(innerWidth*.62,300)},{passive:true});
    var hint=$('.hero__hint');if(hint)hint.innerHTML='<i></i>Touch &amp; drag<br>to reveal the room';
  }
  new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(hero);
  (function frame(){
    if(vis&&!reduce){
      if(touch&&performance.now()>hold){var tt=(performance.now()-t0)/1000,sp=Math.min(scrollY/innerHeight,1);tx=50+30*Math.sin(tt*.55);ty=46+16*Math.sin(tt*.8+1.3)+sp*20}
      cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
      hero.style.setProperty('--lx',cx.toFixed(1)+'%');hero.style.setProperty('--ly',cy.toFixed(1)+'%');hRad+=(hTar-hRad)*.07;hero.style.setProperty('--r',hRad.toFixed(0)+'px');
      var sy=Math.min(scrollY,innerHeight*1.2);
      if(stage)stage.style.transform='translate('+((50-cx)*.35).toFixed(2)+'px,'+(sy*.14).toFixed(1)+'px)';
    }
    requestAnimationFrame(frame);
  })();


}
if($('#mf')){
  /* manifesto: words fill as you scroll */
  var mf=$('#mf'),txt=mf.textContent.trim().split(/\s+/),hl={studio:1,people:1,render:1};
  mf.innerHTML=txt.map(function(w,i){return '<span class="w'+(hl[w.replace(/[^a-z]/gi,'').toLowerCase()]?' hl':'')+'">'+w+'</span>'}).join(' ');
  var ws=$$('.w',mf);
  function fill(){
    var r=mf.getBoundingClientRect(),p=(innerHeight*.85-r.top)/(r.height+innerHeight*.35);p=Math.max(0,Math.min(1,p));
    var n=Math.round(p*ws.length);ws.forEach(function(w,i){w.classList.toggle('on',i<n)});
  }
  addEventListener('scroll',fill,{passive:true});fill();


}
if($('#chList')){
  /* services chapters: hover to select, auto-advance */
  var items=$$('#chList li'),imgs=$$('#chStage img'),tag=$('#chTag'),pg=$('#chProg'),cur_i=0,timer,paused=false,tags=['Residential','Office','Space planning','3D visuals','Joinery','Turnkey'],T=5200,t0=0,raf;
  function go(i){cur_i=i;items.forEach(function(l,k){l.classList.toggle('on',k===i)});imgs.forEach(function(m,k){m.classList.toggle('on',k===i)});tag.textContent=tags[i];t0=performance.now()}
  function tick(now){
    if(!paused&&!reduce){var p=(now-t0)/T;pg.style.width=Math.min(p,1)*100+'%';if(p>=1)go((cur_i+1)%items.length)}
    raf=requestAnimationFrame(tick)
  }
  items.forEach(function(l,k){
    l.addEventListener('click',function(){go(k)});
    l.addEventListener('mouseenter',function(){if(fine){paused=true;pg.style.width='0';go(k)}});
    l.addEventListener('mouseleave',function(){paused=false;t0=performance.now()});
  });
  t0=performance.now();raf=requestAnimationFrame(tick);


}
if($('#track')){
  /* projects: drag rail + arrows + progress */
  var tr=$('#track'),prog=$('#prog'),down=false,sx=0,sl=0,moved=0;
  function upd(){var max=tr.scrollWidth-tr.clientWidth,w=Math.max(.12,tr.clientWidth/tr.scrollWidth);prog.style.width=w*100+'%';prog.style.left=(max?tr.scrollLeft/max*(1-w)*100:0)+'%'}
  tr.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  function step(d){var c=$('.pc',tr);tr.scrollBy({left:d*(c.offsetWidth+22),behavior:'smooth'})}
  $('#prev').addEventListener('click',function(){step(-1)});$('#next').addEventListener('click',function(){step(1)});
  if(fine){
    tr.addEventListener('pointerdown',function(e){down=true;moved=0;sx=e.clientX;sl=tr.scrollLeft});
    addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));if(moved>4)tr.classList.add('drag');tr.scrollLeft=sl-dx});
    addEventListener('pointerup',function(){down=false;setTimeout(function(){tr.classList.remove('drag')},0)});
  }


}
  /* magnetic pill buttons */
  if(fine&&!reduce)$$('.btn').forEach(function(b){
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.14)+'px,'+((e.clientY-r.top-r.height/2)*.22)+'px)'});
    b.addEventListener('mouseleave',function(){b.style.transform=''});
  });

  /* reviews carousel */
  var rvw=$('.rv2');if(rvw){var sl=$$('.rv2__s',rvw),dt=$$('.rv2__dots button',rvw),ri=0,rt;
    var go=function(n){ri=(n+sl.length)%sl.length;sl.forEach(function(e,k){e.classList.toggle('on',k===ri)});dt.forEach(function(e,k){e.classList.toggle('on',k===ri)})};
    var auto=function(){clearInterval(rt);if(!reduce)rt=setInterval(function(){go(ri+1)},6500)};
    $('.rv2__n',rvw).addEventListener('click',function(){go(ri+1);auto()});$('.rv2__p',rvw).addEventListener('click',function(){go(ri-1);auto()});
    dt.forEach(function(b,k){b.addEventListener('click',function(){go(k);auto()})});
    rvw.addEventListener('mouseenter',function(){clearInterval(rt)});rvw.addEventListener('mouseleave',auto);auto()}
  /* mobile bar: appears after the hero so it never duplicates hero CTAs */
  var mb=$('.mbar'),wab=$('.wa');if(mb){var mbs=function(){var o=scrollY>innerHeight*.7;mb.classList.toggle('on',o);if(wab)wab.classList.toggle('on',o)};addEventListener('scroll',mbs,{passive:true});mbs()}
  /* contact form: validation, honeypot, submit */
  if($('#enq')){(function(){
    var f=$('#enq'),btn=$('button[type=submit]',f),status=$('#enqStatus'),endpoint=f.dataset.endpoint;
    var demo=!/(^|\.)creativeconsultant\.co\.in$/.test(location.hostname);
    var R={
      name:function(v){return v.trim().length<2?'Please enter your full name.':''},
      phone:function(v){var d=v.replace(/[\s\-()]/g,'').replace(/^(\+?91|0)/,'');return /^[6-9]\d{9}$/.test(d)?'':'Enter a valid 10-digit mobile number.'},
      email:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?'':'Enter a valid email address.'},
      city:function(v){return v.trim().length<2?'Tell us where the project is.':''},
      type:function(v){return v?'':'Please choose a project type.'},
      consent:function(v,el){return el.checked?'':'Please tick to let us contact you.'}
    };
    function check(el){
      var r=R[el.id];if(!r)return true;
      var msg=r(el.value,el),box=el.closest('.f')||el.closest('.chk-wrap'),err=$('#e-'+el.id);
      if(err)err.textContent=msg;
      el.setAttribute('aria-invalid',msg?'true':'false');
      if(box)box.classList.toggle('bad',!!msg);
      return !msg;
    }
    $$('input,select,textarea',f).forEach(function(el){
      if(!R[el.id])return;
      el.addEventListener('blur',function(){if(el.value||el.dataset.touched)check(el);el.dataset.touched=1});
      el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true')check(el)});
      el.addEventListener('change',function(){check(el)});
    });
    function done(name,note){
      $('#thName').textContent=name?', '+name.trim().split(/\s+/)[0]:'';
      $('#thNote').textContent=note||'';
      f.classList.add('sent');var t=$('.thanks',f);t.focus({preventScroll:true});
      f.scrollIntoView({behavior:'smooth',block:'center'});
    }
    f.addEventListener('submit',function(e){
      e.preventDefault();status.textContent='';status.className='form__status';
      var bad=null;
      $$('input,select,textarea',f).forEach(function(el){if(R[el.id]&&!check(el)&&!bad)bad=el});
      if(bad){status.textContent='Please fix the highlighted fields.';status.classList.add('is-err');bad.focus();return}
      var data={};new FormData(f).forEach(function(v,k){data[k]=v});
      data.page=location.href;data.sent_at=new Date().toISOString();
      if(data.website){done(data.name);return}
      btn.disabled=true;f.classList.add('busy');
      var finish=function(ok,note){
        btn.disabled=false;f.classList.remove('busy');
        if(ok)done(data.name,note);
        else{status.innerHTML='Sorry, we could not send your enquiry. Please try again, or email <a class="mail" href="mailto:info@creativeconsultant.co.in">info@creativeconsultant.co.in</a>.';status.classList.add('is-err')}
      };
      if(demo){setTimeout(function(){finish(true,'Preview mode: this message was not sent. On the live website, enquiries are emailed to the studio.')},900);return}
      fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.json().catch(function(){return {}}).then(function(j){finish(r.ok&&j.ok!==false)})})
        .catch(function(){finish(false)});
    });
  })()}


  /* services rail */
  (function(){var t=document.getElementById('svTrack');if(!t)return;
    var step=function(){var c=t.querySelector('.sv2__c');return c?c.getBoundingClientRect().width+16:320};
    var p=document.getElementById('svPrev'),n=document.getElementById('svNext');
    if(p)p.addEventListener('click',function(){t.scrollBy({left:-step(),behavior:'smooth'})});
    if(n)n.addEventListener('click',function(){t.scrollBy({left:step(),behavior:'smooth'})});
    var down=false,sx=0,sl=0,moved=0;
    t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=0;sx=e.clientX;sl=t.scrollLeft;t.classList.add('drag')});
    window.addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-sx;moved=Math.max(moved,Math.abs(d));t.scrollLeft=sl-d});
    window.addEventListener('pointerup',function(){down=false;t.classList.remove('drag')});
    t.addEventListener('click',function(e){if(moved>6){e.preventDefault();moved=0}},true);
  })();
  /* count-up */
  (function(){var els=document.querySelectorAll('[data-count]');if(!els.length||!('IntersectionObserver' in window))return;
    var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var t=+e.target.dataset.count;if(rm){e.target.textContent=t;return}var s=null;function f(ts){if(s===null)s=ts;var k=Math.min((ts-s)/1400,1);e.target.textContent=Math.round(t*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)})},{threshold:.6});
    els.forEach(function(el){io.observe(el)})})();
  /* projects filter chips */
  if($('.chips')){var cards=$$('.pgrid .pc');cards.forEach(function(c){var b=$('.pc__badge',c);c.dataset.cat=b?b.textContent.trim():''});
    $$('.chip').forEach(function(ch){ch.addEventListener('click',function(){$$('.chip').forEach(function(x){x.classList.toggle('on',x===ch)});var f=ch.dataset.f;cards.forEach(function(c){c.classList.toggle('off',f!=='all'&&c.dataset.cat!==f)})})})}
})();(function(){var hs=document.querySelector('.hs');if(!hs)return;var sl=[].slice.call(hs.querySelectorAll('.hs__s')),n=document.getElementById('hsN'),i=0,t,paused=false,reduce=false,D=6000;
function pad(x){return (x<10?'0':'')+x}
function go(k){sl[i].classList.remove('on');i=(k+sl.length)%sl.length;sl[i].classList.add('on');n.textContent=pad(i+1);hs.classList.remove('run');void hs.offsetWidth;if(!reduce)hs.classList.add('run');clearTimeout(t);if(!reduce)t=setTimeout(tick,D)}
function tick(){if(paused||document.hidden){t=setTimeout(tick,600);return}go(i+1)}
document.getElementById('hsNext').addEventListener('click',function(){go(i+1)});
document.getElementById('hsPrev').addEventListener('click',function(){go(i-1)});

var x0=null;hs.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});hs.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)go(i+(d<0?1:-1));x0=null},{passive:true});
go(0)})();
(function(){var go=document.getElementById('plGo'),wa=document.getElementById('plWa');if(go){var st={};document.querySelectorAll('.pl__chips').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('.pl__c');if(!b)return;var was=b.getAttribute('aria-pressed')==='true';g.querySelectorAll('.pl__c').forEach(function(x){x.setAttribute('aria-pressed','false')});if(!was){b.setAttribute('aria-pressed','true');st[g.dataset.k]=b.textContent}else delete st[g.dataset.k];upd()})});
function upd(){var q=[];['type','budget','start'].forEach(function(k){if(st[k])q.push(k+'='+encodeURIComponent(st[k]))});go.href='contact.html'+(q.length?'?'+q.join('&'):'')+'#contact';var m="Hi Creative Consultants, I'd like to plan an interior project.";if(st.type)m+=' Type: '+st.type+'.';if(st.budget)m+=' Budget: '+st.budget+'.';if(st.start)m+=' Start: '+st.start+'.';wa.href='https://wa.me/919825164305?text='+encodeURIComponent(m)}upd()}
var p=new URLSearchParams(location.search);['type','budget','start'].forEach(function(k){var s=document.getElementById(k),v=p.get(k);if(!s||s.tagName!=='SELECT'||!v)return;[].slice.call(s.options).forEach(function(o){if(o.text===v||o.value===v){s.value=o.value||o.text;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}})})})();
(function(){var tb=document.querySelector('.tb');if(!tb)return;var b=tb.querySelectorAll('.tb__b'),p=tb.querySelectorAll('.tb__p');b.forEach(function(x,i){x.addEventListener('click',function(){b.forEach(function(y,j){y.classList.toggle('on',i===j);y.setAttribute('aria-selected',i===j)});p.forEach(function(y,j){y.classList.toggle('on',i===j)})})})})();
/* planner: live summary */
(function(){var s=document.querySelector('.pl__sum');if(!s)return;document.querySelectorAll('.pl__chips').forEach(function(g){g.addEventListener('click',function(){setTimeout(function(){var k=g.getAttribute('data-k'),on=g.querySelector('[aria-pressed=true]'),d=s.querySelector('[data-s="'+k+'"]');if(d){d.textContent=on?on.textContent:'Not chosen yet';d.classList.toggle('set',!!on)}},0)})})})();

/* videos: respect reduced motion, play only while visible */
(function(){var v=[].slice.call(document.querySelectorAll('video.vid'));if(!v.length)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){v.forEach(function(x){x.removeAttribute('autoplay');x.pause();x.controls=true});return}
if(!('IntersectionObserver'in window))return;var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=e.target.play();if(p)p.catch(function(){})}else e.target.pause()})},{threshold:.2});v.forEach(function(x){o.observe(x)})})();

/* Services mega menu: Escape closes it */
(function(){var w=document.querySelector('.mgw');if(!w)return;addEventListener('keydown',function(e){if(e.key==='Escape'){w.classList.add('shut');if(w.contains(document.activeElement))document.activeElement.blur()}});w.addEventListener('mouseleave',function(){w.classList.remove('shut')});w.addEventListener('focusin',function(){w.classList.remove('shut')})})();
