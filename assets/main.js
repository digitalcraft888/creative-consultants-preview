(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var WA='https://wa.me/919825164305?text=';
  /* conversion events: sent only when analytics is switched on */
  var track=function(name,extra){if(window.gtag)window.gtag('event',name,Object.assign({page_path:location.pathname},extra||{}))};
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
    if(h.indexOf('tel:')===0)track('click_call');else if(h.indexOf('wa.me/91')>-1)track('click_whatsapp');else if(h.indexOf('mailto:')===0)track('click_email')},true);

  /* footer year follows the calendar; the number in the page is the fallback */
  $$('.yr').forEach(function(y){y.textContent=new Date().getFullYear()});

  var d=$('.drawer'),b=$('.burger');
  if(b){var open=function(o){var was=d.classList.contains('on');d.classList.toggle('on',o);b.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';
      if(o)setTimeout(function(){$('.x',d).focus({preventScroll:true})},60);else if(was)b.focus({preventScroll:true})};
    b.onclick=function(){open(true)};$('.x',d).onclick=function(){open(false)};
    d.addEventListener('click',function(e){if(e.target===d)open(false)});
    matchMedia('(min-width:1021px)').addEventListener('change',function(m){if(m.matches)open(false)});
    $$('a',d).forEach(function(a){a.addEventListener('click',function(){open(false)})});
    addEventListener('keydown',function(e){if(e.key==='Escape')open(false)})}

  /* hero: 6.5s, pauses on hover, touch and focus */
  var hero=$('.hero');
  if(hero){var sl=$$('.slide',hero),dt=$$('.dots button',hero),i=0,t,held=false;
    var go=function(n){i=(n+sl.length)%sl.length;sl.forEach(function(s,k){s.classList.toggle('on',k===i)});dt.forEach(function(x,k){x.setAttribute('aria-current',k===i)})};
    var run=function(){clearInterval(t);if(!held&&!matchMedia('(prefers-reduced-motion:reduce)').matches)t=setInterval(function(){go(i+1)},6500)};
    var hold=function(h){held=h;run()};
    dt.forEach(function(x,k){x.onclick=function(){go(k);run()}});
    hero.addEventListener('mouseenter',function(){hold(true)});hero.addEventListener('mouseleave',function(){hold(false)});
    hero.addEventListener('focusin',function(){hold(true)});hero.addEventListener('focusout',function(){hold(false)});
    var x0=null;hero.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;hold(true)},{passive:true});
    hero.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)go(i+(dx<0?1:-1))},{passive:true});
    run()}

  /* services columns: all open on desktop, accordion (Plan open) on small screens */
  var cols=$$('details.col');
  if(cols.length){var mq=matchMedia('(min-width:1021px)'),set=function(){cols.forEach(function(c,k){c.open=mq.matches||k===0})};set();mq.addEventListener('change',set)}

  /* header shadow once the page moves */
  var bar=$('.nav');
  if(bar){var up=function(){bar.classList.toggle('up',scrollY>8)};addEventListener('scroll',up,{passive:true});up()}

  /* sections ease in as they arrive; anything already on screen is left alone */
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting&&en.boundingClientRect.top>0)return;var el=en.target;io.unobserve(el);el.classList.add('in');setTimeout(function(){el.classList.remove('rv','in');el.style.transitionDelay=''},1200)})},{rootMargin:'0px 0px -6% 0px'});
    $$('main section:not(.hero):not(.phead) .head, main .grid>*, main .split>*, main .items>li, main .steps>li, main .tiles>div, main .plans>li').forEach(function(el){
      if(el.getBoundingClientRect().top<innerHeight)return;
      var i=Array.prototype.indexOf.call(el.parentNode.children,el);el.style.transitionDelay=(i%4)*80+'ms';el.classList.add('rv');io.observe(el)})}

  /* footer social icons without a link yet stay put */
  $$('.foot__social a[href="#"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});

  /* blog list: topic buttons and search */
  var posts=$('#posts');
  if(posts){var items=$$('.post',posts),none=$('.blog__none',posts),bq=$('#bq'),tags=$$('.side__tags button'),topic=new URLSearchParams(location.search).get('cat')||'';
    var filter=function(){var words=bq.value.trim().toLowerCase().split(/\s+/),n=0;
      items.forEach(function(c){var ok=(!topic||c.dataset.cat===topic)&&words.every(function(w){return c.dataset.words.indexOf(w)>-1});c.hidden=!ok;if(ok)n++});
      posts.classList.toggle('filtered',!!(topic||bq.value.trim()));none.hidden=n>0;
      tags.forEach(function(t){t.setAttribute('aria-pressed',t.dataset.cat===topic)})};
    tags.forEach(function(t){t.onclick=function(){topic=t.dataset.cat;filter();if(matchMedia('(max-width:1020px)').matches)posts.scrollIntoView()}});
    bq.addEventListener('input',filter);filter()}

  /* article: mark the section being read */
  var toc=$$('.side__toc a');
  if(toc.length){var heads=toc.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))}),tick=function(){var k=0;heads.forEach(function(h,i){if(h.getBoundingClientRect().top<160)k=i});toc.forEach(function(a,i){a.classList.toggle('on',i===k)})};
    addEventListener('scroll',tick,{passive:true});tick()}

  /* services menu: show the group being pointed at or focused */
  var grps=$$('.mega__grp');
  if(grps.length){var pick=function(g){grps.forEach(function(x){x.classList.toggle('on',x===g)})},wait;
    grps.forEach(function(g){var tab=$('.mega__tab',g);
      tab.addEventListener('mouseenter',function(){clearTimeout(wait);wait=setTimeout(function(){pick(g)},90)});
      tab.addEventListener('mouseleave',function(){clearTimeout(wait)});
      tab.addEventListener('focus',function(){pick(g)})});
    var cur=$('.mega a[aria-current]');if(cur)pick(cur.closest('.mega__grp'))}

  /* blog share: use the address the reader is on */
  var shares=$$('.share');
  if(shares.length){var url=location.href.split('#')[0],title=$('h1').textContent,u=encodeURIComponent(url),tt=encodeURIComponent(title),
      to={wa:'https://wa.me/?text='+tt+'%20'+u,fb:'https://www.facebook.com/sharer/sharer.php?u='+u,'in':'https://www.linkedin.com/sharing/share-offsite/?url='+u,x:'https://twitter.com/intent/tweet?text='+tt+'&url='+u};
    shares.forEach(function(box){
      $$('a[data-share]',box).forEach(function(a){a.href=to[a.dataset.share]});
      var msg=$('small',box),say=function(m){msg.textContent=m;setTimeout(function(){msg.textContent=''},2500)};
      $('[data-copy]',box).onclick=function(){
        var fail=function(){say('Copy the address from your browser bar')};
        if(!navigator.clipboard)return fail();
        navigator.clipboard.writeText(url).then(function(){say('Link copied')},fail)};
      var nat=$('[data-native]',box);
      if(navigator.share){nat.hidden=false;nat.onclick=function(){navigator.share({title:title,url:url}).catch(function(){})}}
    })}

  /* planner */
  var plan=$('#plan');
  if(plan){var steps=$$('fieldset',plan),at=0,lab=$('#stepN'),back=$('#pBack'),next=$('#pNext');
    var show=function(n){at=Math.max(0,Math.min(n,steps.length-1));steps.forEach(function(s,k){s.classList.toggle('on',k===at)});lab.textContent='Step '+(at+1)+' of '+steps.length;$('#pBar').style.width=(at+1)/steps.length*100+'%';next.textContent=$('input:checked',steps[at])?'Next':'Skip';back.style.visibility=at?'visible':'hidden';next.style.visibility=at<steps.length-1?'visible':'hidden'};
    back.onclick=function(){show(at-1)};next.onclick=function(){show(at+1)};show(0);
    var upd=function(){plan.classList.toggle('has',!!$('input:checked',plan));next.textContent=$('input:checked',steps[at])?'Next':'Skip';var q=[],m='Hi Creative Consultants, I would like to discuss an interior project.';
      [['type','Space'],['help','Help needed'],['budget','Budget'],['start','Start']].forEach(function(p){var c=$('input[name='+p[0]+']:checked',plan);if(c){q.push(p[0]+'='+encodeURIComponent(c.value));m+='\n'+p[1]+': '+c.value}});
      $('#pForm').href='contact.html'+(q.length?'?'+q.join('&'):'')+'#enquiry';$('#pWa').href=WA+encodeURIComponent(m)};
    /* move on after a click or tap; arrow keys only change the answer, so keyboard users are not thrown forward */
    var ptr=false;plan.addEventListener('pointerdown',function(){ptr=true});plan.addEventListener('keydown',function(){ptr=false});
    plan.addEventListener('change',function(e){upd();if(ptr&&at<steps.length-1)setTimeout(function(){show(at+1)},260)});
    upd()}

  /* project filters, load more, gallery */
  var list=$('#projects');
  if(list){var cards=$$('.proj',list),more=$('#more'),f='all',n=9;
    var draw=function(){var c=0,total=0;cards.forEach(function(el){var ok=f==='all'||el.dataset.cat===f;if(ok)total++;el.hidden=!(ok&&++c<=n)});more.hidden=total<=n};
    $$('.filters button').forEach(function(x){x.onclick=function(){f=x.dataset.f;n=9;$$('.filters button').forEach(function(y){y.setAttribute('aria-pressed',y===x)});draw()}});
    more.onclick=function(){n+=9;draw()};draw();
    var lb=$('.lb'),img=$('img',lb),ttl=$('b',lb),cnt=$('small',lb),set=[],j=0,from;
    var paint=function(){img.src='img/'+set[j]+'.jpg';cnt.textContent=(j+1)+' / '+set.length;$$('.nx',lb).forEach(function(x){x.style.visibility=set.length>1?'visible':'hidden'})};
    var close=function(){lb.classList.remove('on');document.body.style.overflow='';if(from)from.focus()};
    cards.forEach(function(el){el.onclick=function(){from=el;set=el.dataset.set.split(' ');j=0;ttl.textContent=$('h3',el).textContent;img.alt=ttl.textContent+', 3D design';paint();lb.classList.add('on');document.body.style.overflow='hidden';$('.cl',lb).focus()}});
    $('.cl',lb).onclick=close;$('.pv',lb).onclick=function(){j=(j-1+set.length)%set.length;paint()};$('.nt',lb).onclick=function(){j=(j+1)%set.length;paint()};
    addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')$('.nt',lb).click();if(e.key==='ArrowLeft')$('.pv',lb).click()})}

  /* enquiry form */
  var form=$('#enq');
  if(form){var q=new URLSearchParams(location.search),extra=[];
    if(q.get('type'))form.type.value=q.get('type');
    [['help','Help needed'],['budget','Budget'],['start','Start']].forEach(function(p){var v=q.get(p[0]);if(v){extra.push(p[1]+': '+v);if(form[p[0]])form[p[0]].value=v}});
    if(extra.length)form.message.value=extra.join('\n')+'\n';
    var R={name:function(v){return v.trim().length<2?'Please enter your name.':''},
      phone:function(v){return /^[6-9]\d{9}$/.test(v.replace(/[\s\-()]/g,'').replace(/^(\+?91|0)(?=\d{10}$)/,''))?'':'Please enter a 10-digit mobile number.'},
      city:function(v){return v.trim().length<2?'Please enter your city or area.':''},
      type:function(v){return v?'':'Please choose what you are designing.'},
      email:function(v){return !v.trim()||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?'':'Please check the email address.'},
      consent:function(v,el){return el.checked?'':'Please tick the box so we can contact you.'}};
    var check=function(el){var m=R[el.id](el.value,el),e=$('#e-'+el.id);e.textContent=m;el.setAttribute('aria-invalid',!!m);el.closest('.f').classList.toggle('bad',!!m);return !m};
    Object.keys(R).forEach(function(k){var el=$('#'+k);el.addEventListener('change',function(){check(el)});el.addEventListener('input',function(){if(el.getAttribute('aria-invalid')==='true')check(el)})});
    var st=$('#status'),btn=$('button[type=submit]',form);
    form.addEventListener('submit',function(e){e.preventDefault();var bad=null;
      Object.keys(R).forEach(function(k){var el=$('#'+k);if(!check(el)&&!bad)bad=el});
      st.className='status';st.textContent='';if(bad){bad.focus();return}
      var data={};new FormData(form).forEach(function(v,k){data[k]=v});data.page=location.href;data.sent_at=new Date().toISOString();
      var ok=function(note){st.textContent='Thank you, '+data.name.trim().split(/\s+/)[0]+'. We have your enquiry and will contact you within one working day.'+(note||'');btn.disabled=true};
      var fail=function(){btn.disabled=false;st.classList.add('bad');st.textContent='Sorry, we couldn’t send your enquiry. Please try again, or message us on WhatsApp.'};
      if(data.website)return ok();
      btn.disabled=true;
      if(!/(^|\.)creativeconsultant\.co\.in$/.test(location.hostname))return ok(' (Preview: this message was not sent.)');
      fetch(form.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(r.ok&&j.ok!==false){track('generate_lead',{method:'form',space_type:data.type});ok()}else fail()})}).catch(fail)})}
})();

/* Escape closes the services menu until the pointer or focus leaves it */
(function(){var d=document.querySelector('.nav__dd');if(!d)return;
  addEventListener('keydown',function(e){if(e.key!=='Escape')return;d.classList.add('shut');if(d.contains(document.activeElement))document.activeElement.blur()});
  ['mouseleave','focusin'].forEach(function(n){d.addEventListener(n,function(){d.classList.remove('shut')})});
})();
