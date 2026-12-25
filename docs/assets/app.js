// Mobile menu
var menuBtn=document.getElementById('menuBtn'),mainNav=document.getElementById('mainNav');
if(menuBtn){menuBtn.addEventListener('click',function(){var o=mainNav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o);});}
// Download panel: hidden until click, animated options, Esc/outside closes
document.querySelectorAll('.dl-wrap').forEach(function(wrap){
  var btn=wrap.querySelector('.dl-toggle'),panel=wrap.querySelector('.dl-panel');
  function close(){panel.hidden=true;panel.setAttribute('aria-hidden','true');btn.setAttribute('aria-expanded','false');}
  btn.addEventListener('click',function(e){e.stopPropagation();
    if(panel.hidden){panel.hidden=false;panel.setAttribute('aria-hidden','false');btn.setAttribute('aria-expanded','true');}
    else close();});
  document.addEventListener('click',function(e){if(!panel.hidden&&!wrap.contains(e.target))close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)close();});
});
// Scroll reveal (fallback: everything visible if observer unsupported)
var reveals=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});},{threshold:.12});
reveals.forEach(function(el){io.observe(el);});}else{reveals.forEach(function(el){el.classList.add('in');});}
// Animated counters
document.querySelectorAll('.count').forEach(function(el){
  var target=+el.dataset.count,start=null;
  function step(ts){if(!start)start=ts;var p=Math.min((ts-start)/1600,1);
    el.textContent=Math.floor(target*(1-Math.pow(1-p,3))).toLocaleString('en-US');
    if(p<1)requestAnimationFrame(step);}requestAnimationFrame(step);});
// Twinkling stars
var cv=document.getElementById('stars');
if(cv&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  var ctx=cv.getContext('2d'),stars=[];
  function size(){cv.width=innerWidth;cv.height=innerHeight;
    stars=Array.from({length:innerWidth<760?24:48},function(){return{x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.9+.4,p:Math.random()*6.28,vx:(Math.random()-.5)*.16,vy:-(.06+Math.random()*.28),ox:0,oy:0};});}
  size();addEventListener('resize',size);
  var mx=-999,my=-999;
  addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;},{passive:true});
  (function draw(t){if(document.hidden){requestAnimationFrame(draw);return;}ctx.clearRect(0,0,cv.width,cv.height);
    stars.forEach(function(s){s.x+=s.vx+Math.sin(t/1600+s.p)*.08;s.y+=s.vy;
      if(s.y<-4){s.y=cv.height+4;s.x=Math.random()*cv.width;}
      if(s.x<-4)s.x=cv.width+4;if(s.x>cv.width+4)s.x=-4;
      var dx=s.x-mx,dy=s.y-my,d2=dx*dx+dy*dy;
      if(d2<19600){var d=Math.sqrt(d2)||1,f=(140-d)/140*1.6;s.ox+=dx/d*f;s.oy+=dy/d*f;}
      s.ox*=.92;s.oy*=.92;
      ctx.globalAlpha=.35+.55*Math.abs(Math.sin(t/900+s.p));
      ctx.fillStyle='#bff5ec';ctx.beginPath();ctx.arc(s.x+s.ox,s.y+s.oy,s.r,0,6.28);ctx.fill();});
    requestAnimationFrame(draw);})(0);}
// Cursor movement: eyes follow, glow trail/sparkles, aurora shift, parallax, tilt (desktop, motion-safe, rAF lerp)
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||matchMedia('(pointer: coarse)').matches)return;
var root=document.documentElement,stage=document.querySelector('.orb-stage'),heroText=document.querySelector('.hero-text'),heroShot=document.querySelector('.hero-shot');
var glow=document.createElement('div');glow.className='cursor-glow';document.body.appendChild(glow);
var sparks=[],si=0;
for(var i=0;i<10;i++){var sp=document.createElement('span');sp.className='cursor-spark';sp.textContent='✦';sp.style.opacity='0';document.body.appendChild(sp);sparks.push({el:sp,x:0,y:0,vx:0,vy:0,life:0,size:8});}
var tx=innerWidth/2,ty=innerHeight/2,cx=tx,cy=ty,gx=tx,gy=ty,lastSpark=0,lastX=tx,lastY=ty,seen=false;
addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;seen=true;
  var now=performance.now(),d=Math.hypot(tx-lastX,ty-lastY);
  if(now-lastSpark>110&&d>14){lastSpark=now;lastX=tx;lastY=ty;var s=sparks[si++%sparks.length];
    s.x=tx;s.y=ty;s.vx=(Math.random()-.5)*.7;s.vy=-.35-Math.random()*.65;s.life=1;s.size=7+Math.random()*9;}
},{passive:true});
document.querySelectorAll('.btn-big,.nav-cta').forEach(function(b){var bx=0,by=0,tx2=0,ty2=0,raf=0;
  function loop(){bx+=(tx2-bx)*.18;by+=(ty2-by)*.18;b.style.transform='translate('+bx+'px,'+by+'px)';
    if(Math.abs(tx2-bx)>.1||Math.abs(ty2-by)>.1)raf=requestAnimationFrame(loop);else raf=0;}
  b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();tx2=(e.clientX-r.left-r.width/2)*.16;ty2=(e.clientY-r.top-r.height/2)*.26;if(!raf)loop();});
  b.addEventListener('pointerleave',function(){tx2=0;ty2=0;if(!raf)loop();});});
document.querySelectorAll('.card,.dl-opt,.shot-card,.hero-shot,.shot').forEach(function(c){
  c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    c.style.setProperty('--mx',(x/r.width*100)+'%');c.style.setProperty('--my',(y/r.height*100)+'%');
    c.style.transform='perspective(800px) rotateX('+((.5-y/r.height)*5)+'deg) rotateY('+((x/r.width-.5)*6)+'deg) translateY(-4px)';});
  c.addEventListener('pointerleave',function(){c.style.transform='';});});
var sy=0;addEventListener('scroll',function(){sy=scrollY;},{passive:true});
(function frame(){if(document.hidden){requestAnimationFrame(frame);return;}cx+=(tx-cx)*.075;cy+=(ty-cy)*.075;gx+=(tx-gx)*.16;gy+=(ty-gy)*.16;
  var nx=cx/innerWidth-.5,ny=cy/innerHeight-.5;
  if(seen){root.style.setProperty('--eye-x',(nx*9)+'px');root.style.setProperty('--eye-y',(ny*6)+'px');
    root.style.setProperty('--ax',(nx*7)+'%');root.style.setProperty('--ay',(ny*6)+'%');}
  glow.style.transform='translate('+(gx-170)+'px,'+(gy-170)+'px)';
  if(stage)stage.style.transform='translate('+(nx*18)+'px,'+(ny*13)+'px) rotateY('+(nx*11)+'deg) rotateX('+(-ny*8)+'deg)';
  if(heroText)heroText.style.transform='translate('+(nx*-7)+'px,'+(ny*-5)+'px)';
  if(heroShot)heroShot.style.transform='translate('+(nx*6)+'px,'+(ny*4)+'px)';
  if(cv)cv.style.transform='translate('+(nx*-12)+'px,'+(sy*.06+ny*-8)+'px)';
  sparks.forEach(function(s){if(s.life<=0)return;s.life-=.022;s.x+=s.vx;s.y+=s.vy;s.vy-=.008;
    s.el.style.opacity=Math.max(s.life,0)*.9;s.el.style.fontSize=s.size+'px';
    s.el.style.transform='translate('+s.x+'px,'+s.y+'px) rotate('+((1-s.life)*140)+'deg) scale('+s.life+')';});
  requestAnimationFrame(frame);})();
})();
// Static/cache fallback: never leave reveal/download dependent on observer timing
setTimeout(function(){document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});},350);
