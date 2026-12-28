(function(){var d=document;
// ticket builder
var tk=d.querySelector('.tk'),msg=d.getElementById('msg'),go=d.getElementById('send');
function u(){var v={};tk.querySelectorAll('.grp').forEach(function(g){v[g.dataset.k]=g.querySelector('[aria-pressed=true]').textContent});
var t='היי שוני, אשמח לקבוע שיעור נהיגה.\nמה צריך: '+v.t+'\nמתי נוח: '+v.w+'\nאיפה אני עומד/ת: '+v.l;msg.textContent=t;go.href=tk.dataset.link+encodeURIComponent(t)}
tk.querySelectorAll('.grp').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('.opt');if(!b)return;g.querySelectorAll('.opt').forEach(function(x){x.setAttribute('aria-pressed',x===b)});u()})});u();
// story progress: drives the 3D camera (pano.js) and which beat is on screen
var story=d.querySelector('.story'),beats=[].slice.call(d.querySelectorAll('.beat')),bar=d.querySelector('.prog i'),hd=d.querySelector('.hd');
function act(){var r=story.getBoundingClientRect(),sp=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));window.__sp=sp;
 var k=Math.min(beats.length-1,Math.floor(sp*beats.length*.999));beats.forEach(function(b,i){b.classList.toggle('on',i===k)});
 if(bar)bar.style.transform='scaleX('+sp.toFixed(3)+')';hd.classList.toggle('solid',r.bottom<70)}
// video frame grows as it enters (Apple style)
var fr=d.getElementById('frame');
function grow(){var r=fr.getBoundingClientRect(),k=Math.min(1,Math.max(0,1-(r.top-innerHeight*.15)/(innerHeight*.7)));fr.style.setProperty('--s',(.86+.14*k).toFixed(3))}
var tick=0;function on(){if(tick)return;tick=requestAnimationFrame(function(){tick=0;act();grow()})}
addEventListener('scroll',on,{passive:true});addEventListener('resize',on);act();grow();
// videos only when visible
var vs=d.querySelectorAll('video');if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!window.__still){var pr=e.target.play();pr&&pr.catch(function(){})}else e.target.pause()})},{threshold:.2});vs.forEach(function(v){io.observe(v)})}
// accessibility widget
var ab=d.getElementById('a11yBtn'),ap=d.getElementById('a11yPanel'),H=d.documentElement,st={};try{st=JSON.parse(localStorage.getItem('shoni-a11y')||'{}')}catch(e){}
function ap1(){['big','contrast','links','still','readable'].forEach(function(k){H.classList.toggle('a-'+k,!!st[k]);var b=ap.querySelector('[data-a="'+k+'"]');b&&b.setAttribute('aria-pressed',!!st[k])});window.__still=st.still?1:0;if(st.still)vs.forEach(function(v){v.pause()});try{localStorage.setItem('shoni-a11y',JSON.stringify(st))}catch(e){}}
ab.addEventListener('click',function(){var o=ap.hidden;ap.hidden=!o;ab.setAttribute('aria-expanded',o);if(o)ap.querySelector('button').focus()});
ap.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.dataset.a;if(k==='reset')st={};else st[k]=!st[k];ap1()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ap.hidden){ap.hidden=true;ab.setAttribute('aria-expanded',false);ab.focus()}});ap1();
})();
