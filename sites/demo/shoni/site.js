(function(){var d=document,W=window,still=function(){return W.__still||matchMedia('(prefers-reduced-motion: reduce)').matches};
function cl(v){return Math.min(1,Math.max(0,v))}
function prog(el){var r=el.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))}

// ticket builder
var tk=d.querySelector('.tk'),msg=d.getElementById('msg'),go=d.getElementById('send');
function u(){var v={};tk.querySelectorAll('.grp').forEach(function(g){v[g.dataset.k]=g.querySelector('[aria-pressed=true]').textContent});
 var t='היי שוני, אשמח לקבוע שיעור נהיגה.\nמה צריך: '+v.t+'\nמתי נוח: '+v.w+'\nאיפה אני עומד/ת: '+v.l;msg.textContent=t;go.href=tk.dataset.link+encodeURIComponent(t)}
function pick(g,b){g.querySelectorAll('.opt').forEach(function(x){x.setAttribute('aria-pressed',x===b)});u()}
tk.querySelectorAll('.grp').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('.opt');if(b)pick(g,b)})});u();

// three starts: swatches swap the big photo and preset the ticket
var sw=d.querySelectorAll('.sw button'),big=d.querySelectorAll('.big-ph img'),lg=tk.querySelector('[data-k=l]');
sw.forEach(function(b){b.addEventListener('click',function(){var i=+b.dataset.i;sw.forEach(function(x){x.setAttribute('aria-pressed',x===b)});big.forEach(function(m,j){m.classList.toggle('on',j===i)});pick(lg,lg.querySelectorAll('.opt')[i])})});

// gear selector
var G=[['חונים','הרכב עומד. כאן מתחילים ומסיימים כל שיעור.'],['רוורס','חניה לאחור, לאט ובלי לחץ. מתרגלים עד שזה טבעי.'],['ניוטרל','רגע לנשום. עוצרים, מסתכלים, ממשיכים.'],['נוסעים','רגל על הגז, שתי ידיים על ההגה. זה כל מה שצריך.']];
var gb=d.querySelectorAll('.gear button'),gv=d.getElementById('gv'),gd=d.getElementById('gd'),gearTouched=0;
function gear(i){gb.forEach(function(x,j){x.setAttribute('aria-pressed',j===i)});gv.textContent=G[i][0];gd.textContent=G[i][1]}
gb.forEach(function(b){b.addEventListener('click',function(){gearTouched=1;gear(+b.dataset.g)})});

// signature: scroll-scrubbed real footage (115 frames) growing from card to full bleed
var xp=d.getElementById('xp'),cv=d.getElementById('seq'),cx=cv.getContext('2d'),N=115,F=[],last=-1,mob=innerWidth<900;
function src(i){return 'frames/'+String(i+1).padStart(3,'0')+'.webp'}
function load(i){if(F[i])return;var im=new Image();im.decoding='async';im.src=src(i);F[i]=im;im.onload=function(){if(i===0||Math.abs(i-want)<3)draw(want,1)}}
var want=0;
function draw(i,force){if(i===last&&!force)return;var im=F[i];if(!im||!im.complete||!im.naturalWidth){for(var k=i;k>=0;k--){if(F[k]&&F[k].complete&&F[k].naturalWidth){im=F[k];break}}if(!im)return}
 var w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(2,W.devicePixelRatio||1);if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 var s=Math.max(cv.width/im.naturalWidth,cv.height/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;cx.drawImage(im,(cv.width-iw)/2,(cv.height-ih)/2,iw,ih);last=i}
load(0);
var pre=function(){for(var i=1;i<N;i++)load(i)};
if('requestIdleCallback' in W)requestIdleCallback(pre,{timeout:1500});else setTimeout(pre,600);
function xpTick(){var p=prog(xp),st=xp.querySelector('.stage');
 var g=cl(p/.55),e=1-Math.pow(1-g,3);
 st.style.setProperty('--iy',((mob?22:14)*(1-e)).toFixed(2)+'%');st.style.setProperty('--ix',((mob?6:16)*(1-e)).toFixed(2)+'%');st.style.setProperty('--r',(28*(1-e)).toFixed(1)+'px');
 st.style.setProperty('--g',(1-e).toFixed(3));st.style.setProperty('--t',cl((p-.55)/.25).toFixed(3));
 want=still()?40:Math.min(N-1,Math.round(p*(N-1)));draw(want)}

// numbers: 12 -> 5 -> 4.97
var nums=d.getElementById('nums'),sts=nums.querySelectorAll('.st'),phs=nums.querySelectorAll('.ph img'),dots=nums.querySelectorAll('.dots i'),ph=nums.querySelector('.ph'),
 GC=['rgba(255,107,26,.5)','rgba(47,107,255,.5)','rgba(255,170,90,.45)'],cur=-1;
function numTick(){var k=Math.min(2,Math.floor(prog(nums)*3*.999));if(k===cur)return;cur=k;
 sts.forEach(function(s,i){s.classList.toggle('on',i===k)});phs.forEach(function(s,i){s.classList.toggle('on',i===k)});dots.forEach(function(s,i){s.classList.toggle('on',i===k)});ph.style.setProperty('--gc',GC[k])}

// areas light up as they pass the middle of the screen
var ar=d.querySelectorAll('.areas .list span');
function arTick(){var m=innerHeight*.62;ar.forEach(function(s){s.classList.toggle('on',s.getBoundingClientRect().top<m)})}

var tick=0;function on(){if(tick)return;tick=requestAnimationFrame(function(){tick=0;xpTick();numTick();arTick()})}
addEventListener('scroll',on,{passive:true});addEventListener('resize',function(){mob=innerWidth<900;last=-1;on()});on();

// in view: gear walks P -> D once; videos play only when visible
if('IntersectionObserver' in W){
 var gio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;gio.disconnect();if(still()||gearTouched)return;gear(0);[1,2,3].forEach(function(i){setTimeout(function(){if(!gearTouched)gear(i)},i*700)})})},{threshold:.6});gio.observe(d.querySelector('.dash'));
 var vs=d.querySelectorAll('video');var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!still()){var pr=e.target.play();pr&&pr.catch(function(){})}else e.target.pause()})},{threshold:.2});vs.forEach(function(v){io.observe(v)})}

// accessibility widget
var ab=d.getElementById('a11yBtn'),ap=d.getElementById('a11yPanel'),H=d.documentElement,st={};try{st=JSON.parse(localStorage.getItem('shoni-a11y')||'{}')}catch(e){}
function ap1(){['big','contrast','links','still','readable'].forEach(function(k){H.classList.toggle('a-'+k,!!st[k]);var b=ap.querySelector('[data-a="'+k+'"]');b&&b.setAttribute('aria-pressed',!!st[k])});W.__still=st.still?1:0;if(st.still)d.querySelectorAll('video').forEach(function(v){v.pause()});try{localStorage.setItem('shoni-a11y',JSON.stringify(st))}catch(e){};on()}
ab.addEventListener('click',function(){var o=ap.hidden;ap.hidden=!o;ab.setAttribute('aria-expanded',o);if(o)ap.querySelector('button').focus()});
ap.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.a;if(k==='reset')st={};else st[k]=!st[k];ap1()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ap.hidden){ap.hidden=true;ab.setAttribute('aria-expanded',false);ab.focus()}});ap1();
})();
