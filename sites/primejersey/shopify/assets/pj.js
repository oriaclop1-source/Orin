(function(){
var d=document,H=d.documentElement;H.classList.add('js');
var hdr=d.getElementById('hdr');if(hdr){var onS=function(){hdr.classList.toggle('sc',scrollY>10)};addEventListener('scroll',onS,{passive:true});onS()}
var menu=d.getElementById('menu'),bg=d.getElementById('burger');
if(menu&&bg){bg.onclick=function(){menu.classList.add('open')};[].forEach.call(menu.querySelectorAll('[data-close],a'),function(x){x.addEventListener('click',function(){menu.classList.remove('open')})})}
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
[].forEach.call(d.querySelectorAll('.pj [data-rv]'),function(el){io?io.observe(el):el.classList.add('in')});
function wrap(node){[].slice.call(node.childNodes).forEach(function(n){if(n.nodeType===3){var f=d.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(d.createTextNode(w));return}var o=d.createElement('span');o.className='wd';var i=d.createElement('span');i.textContent=w;o.appendChild(i);f.appendChild(o)});n.parentNode.replaceChild(f,n)}else if(n.nodeType===1)wrap(n)})}
[].forEach.call(d.querySelectorAll('.pj [data-split]'),function(h){wrap(h);[].forEach.call(h.querySelectorAll('.wd>span'),function(s,k){s.style.transitionDelay=k*70+'ms'});
 if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){h.classList.add('go');o.disconnect()}},{rootMargin:'0px 0px -10% 0px'});o.observe(h)}else h.classList.add('go')});
window.pjRail=function(g,pv,nx,pr){if(!g)return;
 function step(){var c=g.querySelector('.card,figure');return c?c.getBoundingClientRect().width+18:300}
 var rtl=getComputedStyle(g).direction==='rtl',sgn=rtl?-1:1;
 if(pv)pv.onclick=function(){g.scrollBy({left:-step()*sgn,behavior:'smooth'})};if(nx)nx.onclick=function(){g.scrollBy({left:step()*sgn,behavior:'smooth'})};
 function upd(){var m=g.scrollWidth-g.clientWidth,s=Math.abs(g.scrollLeft),f=m>0?s/m:0,w=g.clientWidth/g.scrollWidth;if(pr){pr.style.width=Math.min(100,w*100)+'%';pr.style.transform='translateX('+(sgn*f*(1/w-1)*100)+'%)'}if(pv)pv.disabled=s<4;if(nx)nx.disabled=s>m-4}
 g.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
 var down=false,sx=0,sl=0;
 g.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;sx=e.clientX;sl=g.scrollLeft});
 addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>6)g.classList.add('drag');g.scrollLeft=sl-dx});
 addEventListener('pointerup',function(){if(!down)return;down=false;setTimeout(function(){g.classList.remove('drag')},0)});
};
[].forEach.call(d.querySelectorAll('.pj [data-rail]'),function(s){pjRail(s.querySelector('.grid'),s.querySelector('.pv'),s.querySelector('.nx'),s.querySelector('.prog i'))});
(function(){var h=d.getElementById('hero'),ph=d.getElementById('ph');if(!h||!ph||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var tx=0,ty=0,x=0,y=0,raf;
addEventListener('pointermove',function(e){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
function loop(){raf=0;x+=(tx-x)*.08;y+=(ty-y)*.08;var p=Math.min(1,scrollY/innerHeight);ph.style.transform='translate3d('+(x*-18)+'px,'+(y*-12+p*60)+'px,0)';
 if(h.getAnimations&&h.getAnimations().some(function(a){return a.playState==='running'})){raf=requestAnimationFrame(loop);return}
 h.style.animation='none';h.style.transform='scale('+(1-p*.06)+')';h.style.borderRadius=(26+p*20)+'px';
 if(Math.abs(tx-x)>.002||Math.abs(ty-y)>.002)raf=requestAnimationFrame(loop)}})();
var cq=d.getElementById('cq');if(cq)cq.addEventListener('input',function(){var v=cq.value.trim().toLowerCase();[].forEach.call(d.querySelectorAll('#cgrid .card'),function(el){el.hidden=v.length>1&&(el.dataset.t||'').toLowerCase().indexOf(v)<0})});
})();
