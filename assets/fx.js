/* Line-drawn 3D backgrounds, one system on every page:
   a wireframe room behind each page's opening heading, a perspective floor along the foot of each tinted or dark band,
   and slowly turning wireframe furniture in the corners of each plain section. */
(function(){
  if(!window.HTMLCanvasElement||!window.IntersectionObserver)return;
  var still=matchMedia('(prefers-reduced-motion:reduce)').matches, mx=0, my=0;
  addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});

  /* room model: [points, accent] polylines, in metres, centred on the floor */
  var L=[];
  function line(p,a){L.push([p,a])}
  function box(x,y,z,w,h,d,a){
    var X=x+w,Y=y+h,Z=z+d;
    line([[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],[x,y,z]],a);line([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],[x,Y,z]],a);
    [[x,z],[X,z],[X,Z],[x,Z]].forEach(function(c){line([[c[0],y,c[1]],[c[0],Y,c[1]]],a)});
  }
  line([[-3,0,3],[-3,3,3],[-3,3,-3],[3,3,-3],[3,0,-3]]);line([[-3,0,-3],[-3,3,-3]]);
  box(-1.2,0,-2.9,2.4,.45,2.7,1);box(-1.2,.45,-2.9,2.4,.8,.15,1);box(-.95,.45,-2.6,.8,.18,.5,1);box(.15,.45,-2.6,.8,.18,.5,1);
  box(-2,0,-2.9,.6,.55,.55,1);box(1.4,0,-2.9,.6,.55,.55,1);
  box(-3,0,.2,.65,2.6,2.2,1);line([[-2.35,0,1.3],[-2.35,2.6,1.3]],1);
  line([[-3,1,-2.2],[-3,2.4,-2.2],[-3,2.4,-.6],[-3,1,-.6],[-3,1,-2.2]],1);line([[-3,1,-1.4],[-3,2.4,-1.4]],1);
  line([[1.7,3,-2.4],[1.7,2.1,-2.4]],1);box(1.55,1.85,-2.55,.3,.25,.3,1);
  for(var i=-3;i<=3;i++){line([[i,0,-3],[i,0,3]]);line([[-3,0,i],[3,0,i]])}
  var LEN=L.reduce(function(n,l){return n+l[0].length-1},0);

  function room(c,w,h,t,o){
    var age=still?1:Math.min(1,(t-o.born)/2600), yaw=.72+(still?0:Math.sin(t/5200)*.12+mx*.35), pit=.5+(still?0:my*.12);
    var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
    var s=Math.min(w,h*1.15)/10, ox=w*(o.side&&w>900?.9:w>560?.66:.6), oy=h*(w>560?.76:.82), left=Math.ceil(age*LEN);
    function pr(p){
      var x=p[0]*cy+p[2]*sy, z=-p[0]*sy+p[2]*cy, y=p[1]-1.2;
      var y2=y*cp-z*sp, z2=y*sp+z*cp, f=14/(14+z2);
      return [ox+x*s*f, oy-y2*s*f];
    }
    c.lineWidth=1;c.globalAlpha=w>560?1:.6;
    for(var i=0;i<L.length&&left>0;i++){
      var p=L[i][0], n=Math.min(p.length-1,left); left-=n;
      c.strokeStyle=L[i][1]?'rgba(224,70,31,.3)':'rgba(52,55,61,.17)';
      c.beginPath();var a=pr(p[0]);c.moveTo(a[0],a[1]);
      for(var k=1;k<=n;k++){a=pr(p[k]);c.lineTo(a[0],a[1])}
      c.stroke();
    }
  }

  function floor(c,w,h,t,o){
    var fh=Math.min(h*.6,320), hz=h-fh, vx=w/2+(still?0:mx*70), run=still?0:(t/2400)%1, i;
    var rgb=o.tint?'52,55,61':'255,255,255', k=o.tint?.62:1;
    c.lineWidth=1;
    var fade=c.createLinearGradient(0,hz,0,h);fade.addColorStop(0,'rgba('+rgb+',0)');fade.addColorStop(1,'rgba('+rgb+','+.16*k+')');
    c.strokeStyle=fade;
    for(i=-14;i<=14;i++){c.beginPath();c.moveTo(vx+i*w*.012,hz);c.lineTo(vx+i*w*.16,h);c.stroke()}
    for(i=0;i<12;i++){var d=(i+run)/12,y=hz+fh*d*d;c.strokeStyle='rgba('+rgb+','+d*.18*k+')';c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    if(w<760||!o.cubes)return;
    var mid=o.el.classList.contains('cta__box');
    cube(c,w*(mid?.09:.76),h*(mid?.26:.17),Math.min(40,w*.04),still?.6:t/3800);
    cube(c,w*.92,h*(mid?.34:.24),Math.min(28,w*.03),still?2:-t/3000);
  }
  function cube(c,x,y,r,a){
    var v=[],i,j;
    for(i=0;i<8;i++){
      var px=i&1?1:-1,py=i&2?1:-1,pz=i&4?1:-1, X=px*Math.cos(a)+pz*Math.sin(a), Z=-px*Math.sin(a)+pz*Math.cos(a);
      var Y=py*.87-Z*.49, Z2=py*.49+Z*.87, f=5/(5+Z2);
      v.push([x+X*r*f,y+Y*r*f]);
    }
    c.strokeStyle='rgba(255,156,127,.55)';
    for(i=0;i<8;i++)for(j=1;j<8;j*=2)if(!(i&j)){c.beginPath();c.moveTo(v[i][0],v[i][1]);c.lineTo(v[i|j][0],v[i|j][1]);c.stroke()}
  }

  /* furniture models for plain sections: centred on 0,0,0, about two units across */
  function model(parts){var m=[];parts(
    function(x,y,z,W,H,D,a){var X=x+W,Y=y+H,Z=z+D;
      m.push([[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],[x,y,z]],a],[[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],[x,Y,z]],a]);
      [[x,z],[X,z],[X,Z],[x,Z]].forEach(function(q){m.push([[[q[0],y,q[1]],[q[0],Y,q[1]]],a])})},
    function(pts,a){m.push([pts,a])});return m}
  function ring(y,r){var p=[],i;for(i=0;i<=16;i++)p.push([Math.cos(i*Math.PI/8)*r,y,Math.sin(i*Math.PI/8)*r]);return p}
  var MODELS=[
    /* armchair */ model(function(b){b(-.7,-.35,-.6,1.4,.3,1.2);b(-.7,-.05,-.6,1.4,.95,.22,1);b(-.95,-.35,-.6,.25,.65,1.2);b(.7,-.35,-.6,.25,.65,1.2);
      [[-.85,-.5],[.75,-.5],[-.85,.45],[.75,.45]].forEach(function(q){b(q[0],-.75,q[1],.1,.4,.1)})}),
    /* pendant lamp */ model(function(b,l){var lo=ring(-.25,.85),hi=ring(.35,.32),i;l([[0,1.3,0],[0,.35,0]]);l(lo,1);l(hi,1);
      for(i=0;i<16;i+=2)l([hi[i],lo[i]],1);l(ring(-.7,.55));l(ring(-1,.85));}),
    /* wardrobe */ model(function(b,l){b(-.85,-1,-.4,1.7,2,.8);l([[-.28,-1,.4],[-.28,1,.4]]);l([[.28,-1,.4],[.28,1,.4]]);
      l([[-.4,-.1,.4],[-.4,.25,.4]],1);l([[-.16,-.1,.4],[-.16,.25,.4]],1);l([[.4,-.1,.4],[.4,.25,.4]],1);b(-.85,.55,-.4,1.7,0,.8,1)}),
    /* table and two stools */ model(function(b){b(-1,.1,-.6,2,.1,1.2,1);[[-.9,-.5],[.8,-.5],[-.9,.4],[.8,.4]].forEach(function(q){b(q[0],-.7,q[1],.1,.8,.1)});
      b(-.55,-.3,.75,.45,.08,.45);b(-.55,-.7,.75,.08,.4,.08);b(-.18,-.7,1.1,.08,.4,.08);b(.2,.2,-.25,.3,.45,.3,1)})
  ];
  function furniture(c,w,h,t,o){
    var small=w<760, side=Math.max(0,(w-1280)/2);
    var r=small?24:Math.min(o.split?48:62,w*.043), edge=small?38:side+Math.max(84,w*.075);
    function one(n,x,y,dir){
      var m=MODELS[n%MODELS.length], yaw=.7*dir+(still?0:t/5200*dir+mx*.5), pit=.42+(still?0:my*.15);
      y+=still?0:Math.sin(t/1700+n)*(small?3:7);
      var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
      function pr(p){var X=p[0]*cy+p[2]*sy, Z=-p[0]*sy+p[2]*cy, Y=p[1]*cp-Z*sp, Z2=p[1]*sp+Z*cp, f=9/(9+Z2);return [x+X*r*f,y-Y*r*f]}
      c.lineWidth=1;
      for(var i=-3;i<=3;i++){c.strokeStyle='rgba(52,55,61,.12)';
        [[[i*.5,-1.15,-1.5],[i*.5,-1.15,1.5]],[[-1.5,-1.15,i*.5],[1.5,-1.15,i*.5]]].forEach(function(l){var a=pr(l[0]),b=pr(l[1]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()})}
      m.forEach(function(l){c.strokeStyle=l[1]?'rgba(224,70,31,.62)':'rgba(52,55,61,.38)';c.beginPath();
        l[0].forEach(function(p,k){var a=pr(p);if(k)c.lineTo(a[0],a[1]);else c.moveTo(a[0],a[1])});c.stroke()});
    }
    one(o.n,w-edge,small?46:o.split?70:108,1);
    if(!small&&o.both)one(o.n+1,edge,h-(o.split?72:112),-1);
  }

  var items=[];
  function mount(sel,draw,opt){
    [].forEach.call(typeof sel==='string'?document.querySelectorAll(sel):sel,function(el){
      var cv=document.createElement('canvas');cv.className='fx';cv.setAttribute('aria-hidden','true');el.classList.add('has-fx');el.insertBefore(cv,el.firstChild);
      var o={el:el,cv:cv,c:cv.getContext('2d'),draw:draw,seen:false,born:null,slide:el.closest('.slide')};
      for(var k in opt)o[k]=opt[k];
      items.push(o);
    });
  }
  mount('.slide__tx, .phead__txt, .phead--plain, .visit',room);
  mount('.art:not(.art--side), main>section:only-child:not([class]):not(#enquiry)',room,{side:true});
  mount('.blue, .cta__box',floor,{cubes:true});
  mount('.dark, .foot',floor);
  mount('.sand',floor,{tint:true});
  [].filter.call(document.querySelectorAll('main>section'),function(s){return !s.getAttribute('class')&&!s.querySelector(':scope>canvas.fx')})
    .forEach(function(s,i){mount([s],furniture,{n:i,both:!!s.querySelector('.head--c,.split,.whywrap,.faqwrap'),split:!!s.querySelector('.split,.whywrap,.faqwrap')});s.firstChild.classList.add('fx--obj')});
  if(!items.length)return;

  function paint(o,t){
    if(!o.seen||(o.slide&&!o.slide.classList.contains('on'))){o.born=null;return}
    var w=o.cv.clientWidth,h=o.cv.clientHeight,r=Math.min(devicePixelRatio||1,2);
    if(!w||!h)return;
    if(o.cv.width!==Math.round(w*r)||o.cv.height!==Math.round(h*r)){o.cv.width=Math.round(w*r);o.cv.height=Math.round(h*r)}
    if(o.born===null)o.born=t;
    o.c.setTransform(r,0,0,r,0,0);o.c.clearRect(0,0,w,h);o.draw(o.c,w,h,t,o);
  }
  var raf=0,last=0;
  function loop(t){
    raf=0;
    if(t-last>32){last=t;items.forEach(function(o){paint(o,t)})}
    if(!still&&items.some(function(o){return o.seen}))raf=requestAnimationFrame(loop);
  }
  function wake(){if(!raf){last=0;raf=requestAnimationFrame(loop)}}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){items.forEach(function(o){if(o.cv===e.target)o.seen=e.isIntersecting})});wake()});
  items.forEach(function(o){io.observe(o.cv)});
  addEventListener('resize',wake,{passive:true});
})();
