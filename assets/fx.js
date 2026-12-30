/* Line-drawn 3D backgrounds: a wireframe room on light headers, a perspective floor on blueprint panels. */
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
    var s=Math.min(w,h*1.15)/10, ox=w*(w>560?.66:.6), oy=h*(w>560?.76:.82), left=Math.ceil(age*LEN);
    function pr(p){
      var x=p[0]*cy+p[2]*sy, z=-p[0]*sy+p[2]*cy, y=p[1]-1.2;
      var y2=y*cp-z*sp, z2=y*sp+z*cp, f=14/(14+z2);
      return [ox+x*s*f, oy-y2*s*f];
    }
    c.lineWidth=1;c.globalAlpha=w>560?1:.6;
    for(var i=0;i<L.length&&left>0;i++){
      var p=L[i][0], n=Math.min(p.length-1,left); left-=n;
      c.strokeStyle=L[i][1]?'rgba(224,70,31,.3)':'rgba(27,48,110,.17)';
      c.beginPath();var a=pr(p[0]);c.moveTo(a[0],a[1]);
      for(var k=1;k<=n;k++){a=pr(p[k]);c.lineTo(a[0],a[1])}
      c.stroke();
    }
  }

  function floor(c,w,h,t,o){
    var hz=h*.42, vx=w/2+(still?0:mx*70), run=still?0:(t/2400)%1, i;
    c.lineWidth=1;
    for(i=-14;i<=14;i++){c.strokeStyle='rgba(255,255,255,.14)';c.beginPath();c.moveTo(vx+i*w*.012,hz);c.lineTo(vx+i*w*.16,h);c.stroke()}
    for(i=0;i<12;i++){var d=(i+run)/12,y=hz+(h-hz)*d*d;c.strokeStyle='rgba(255,255,255,'+(.03+d*.17)+')';c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    if(w<760)return;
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

  var items=[];
  function mount(sel,draw){
    [].forEach.call(document.querySelectorAll(sel),function(el){
      var cv=document.createElement('canvas');cv.className='fx';cv.setAttribute('aria-hidden','true');el.classList.add('has-fx');el.insertBefore(cv,el.firstChild);
      items.push({el:el,cv:cv,c:cv.getContext('2d'),draw:draw,seen:false,born:null,slide:el.closest('.slide')});
    });
  }
  mount('.slide__tx, .phead__txt, .phead--plain',room);
  mount('.blue, .cta__box',floor);
  if(!items.length)return;

  function paint(o,t){
    if(!o.seen||(o.slide&&!o.slide.classList.contains('on'))){o.born=null;return}
    var w=o.el.clientWidth,h=o.el.clientHeight,r=Math.min(devicePixelRatio||1,2);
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
  var io=new IntersectionObserver(function(es){es.forEach(function(e){items.forEach(function(o){if(o.el===e.target)o.seen=e.isIntersecting})});wake()});
  items.forEach(function(o){io.observe(o.el)});
  addEventListener('resize',wake,{passive:true});
})();
