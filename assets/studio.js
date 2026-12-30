(function(){
  var d=document, $=function(s){return d.querySelector(s)};
  d.querySelectorAll('.yr').forEach(function(x){x.textContent=new Date().getFullYear()});
  var menu=$('#menu'), open=$('.mn');
  function set(o){menu.hidden=!o;open.setAttribute('aria-expanded',o);d.body.style.overflow=o?'hidden':'';(o?$('.menu__x'):open).focus()}
  open.addEventListener('click',function(){set(true)});
  $('.menu__x').addEventListener('click',function(){set(false)});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden)set(false)});

  var f=$('#quiz'), steps=f.querySelectorAll('fieldset'), at=0, ptr=false;
  var keys={type:'type',help:'help',budget:'budget',start:'start'};
  function show(i){at=Math.max(0,Math.min(steps.length-1,i));
    steps.forEach(function(s,n){s.classList.toggle('on',n===at)});
    $('#qn').textContent=(at+1)+' of '+steps.length;
    $('#qb').style.visibility=at?'visible':'hidden';$('#qs').style.visibility=at<steps.length-1?'visible':'hidden'}
  function upd(){var qs=[],lines=[];
    f.querySelectorAll('input:checked').forEach(function(x){qs.push(keys[x.name]+'='+encodeURIComponent(x.value));lines.push(x.value)});
    f.classList.toggle('has',lines.length>0);
    $('#qf').href='contact.html'+(qs.length?'?'+qs.join('&'):'')+'#enquiry';
    $('#qw').href='https://wa.me/919825164305?text='+encodeURIComponent('Hi Creative Consultants, I am planning a project: '+lines.join(', ')+'.')}
  $('#qb').addEventListener('click',function(){show(at-1)});
  $('#qs').addEventListener('click',function(){show(at+1)});
  f.addEventListener('pointerdown',function(){ptr=true});f.addEventListener('keydown',function(){ptr=false});
  f.addEventListener('change',function(){upd();if(ptr&&at<steps.length-1)setTimeout(function(){show(at+1)},260)});
  show(0);

  if('IntersectionObserver' in window){
    d.documentElement.classList.add('js');
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{rootMargin:'0px 0px -8% 0px'});
    d.querySelectorAll('.sec h2,.intro__pics,.wk,.how__im').forEach(function(x){x.classList.add('rv');io.observe(x)});
  }
})();
