(function(){
var d=document,H=d.documentElement;H.classList.add('js');
var FREE=300,KEY='sheket-bag';
var hdr=d.getElementById('hdr');
function onS(){hdr.classList.toggle('sc',scrollY>10)}addEventListener('scroll',onS,{passive:true});onS();
var els=[].slice.call(d.querySelectorAll('[data-rv]'));
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var el=e.target,sib=[].slice.call(el.parentNode.children).filter(function(x){return x.hasAttribute('data-rv')});el.style.transitionDelay=Math.min(6,Math.max(0,sib.indexOf(el)))*80+'ms';el.classList.add('in');io.unobserve(el)}})},{rootMargin:'0px 0px -8% 0px'});els.forEach(function(el){io.observe(el)})}else els.forEach(function(el){el.classList.add('in')});

var menu=d.getElementById('menu');
d.getElementById('burger').onclick=function(){menu.classList.add('open')};
[].forEach.call(menu.querySelectorAll('nav a'),function(a){a.addEventListener('click',function(){menu.classList.remove('open')})});

/* toast */
var toastEl=d.getElementById('toast'),tt;
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('on')},2600)}

/* filters */
var fb=[].slice.call(d.querySelectorAll('#filters button')),cards=[].slice.call(d.querySelectorAll('#grid .card'));
function filt(f){fb.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===f)});
 var any=false;cards.forEach(function(c){var on=f==='all'||c.dataset.cat===f;c.hidden=!on;if(on){any=true;c.classList.add('in')}});}
fb.forEach(function(b){b.onclick=function(){filt(b.dataset.f)}});
[].forEach.call(d.querySelectorAll('[data-filter-go]'),function(a){a.addEventListener('click',function(){var f=a.dataset.filterGo;filt(fb.some(function(b){return b.dataset.f===f})?f:'all')})});

/* bag */
var bag=[];try{bag=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(bag))}catch(e){}}
function money(n){return '₪'+Math.round(n).toLocaleString('en-US')}
function lineTotal(l){return l.price*l.q}
function render(){
 var n=bag.reduce(function(s,l){return s+l.q},0),tot=bag.reduce(function(s,l){return s+lineTotal(l)},0);
 var bn=d.getElementById('bagN');bn.textContent=n;bn.classList.toggle('on',n>0);
 var left=FREE-tot,ship=d.getElementById('ship');
 ship.innerHTML=(left>0?money(left)+' away from <b>free shipping</b>':'<b>Free shipping unlocked</b> ✓')+'<div class="bar"><i style="width:'+Math.min(100,tot/FREE*100)+'%"></i></div>';
 var it=d.getElementById('items');
 it.innerHTML=bag.length?bag.map(function(l,i){return '<div class="it"><img src="img/'+l.img+'.jpg" alt=""><div><b>'+l.n+'</b><small>Size '+l.size+(l.set?' · in a set (−15%)':'')+'</small><div class="q"><button data-q="'+i+'" data-d="-1" aria-label="Less">−</button><span>'+l.q+'</span><button data-q="'+i+'" data-d="1" aria-label="More">+</button></div></div><span>'+money(lineTotal(l))+'</span></div>'}).join(''):'<p class="empty">Your bag is empty. A heavyweight tee, maybe?</p>';
 d.getElementById('total').textContent=money(tot);
}
function add(id,size,opts){opts=opts||{};var c=CAT[id];var price=opts.set?c.p*0.85:c.p;
 var ex=bag.filter(function(l){return l.id===id&&l.size===size&&!!l.set===!!opts.set})[0];
 if(ex)ex.q++;else bag.push({id:id,n:c.n,img:c.img,price:price,size:size,q:1,set:!!opts.set});
 save();render();}
d.addEventListener('click',function(e){
 var a=e.target.closest('[data-add]');if(a){add(a.dataset.add,a.dataset.size);toast(CAT[a.dataset.add].n+' · '+a.dataset.size+' added to bag');}
 var q=e.target.closest('[data-q]');if(q){var l=bag[+q.dataset.q];l.q+=+q.dataset.d;if(l.q<1)bag.splice(+q.dataset.q,1);save();render();}
 if(e.target.closest('[data-close]'))closeD();
});
var dr=d.getElementById('drawer'),sc=d.getElementById('scrim');
function openD(){render();dr.classList.add('open');sc.classList.add('on');dr.setAttribute('aria-hidden','false')}
function closeD(){dr.classList.remove('open');sc.classList.remove('on');dr.setAttribute('aria-hidden','true');menu.classList.remove('open')}
d.getElementById('bagBtn').onclick=openD;sc.onclick=closeD;addEventListener('keydown',function(e){if(e.key==='Escape')closeD()});
d.getElementById('checkout').onclick=function(){toast(bag.length?'This is a demo store, so no order was placed.':'Your bag is empty')};
d.getElementById('news').addEventListener('submit',function(e){e.preventDefault();toast('You are in! (Demo) Your code would arrive by email.');e.target.reset()});

/* set builder */
var top='tee-heavy',bot='linen-wide',size='M';
function pick(group,attr,cb){[].forEach.call(d.querySelectorAll('#'+group+' .opt'),function(b){b.onclick=function(){[].forEach.call(d.querySelectorAll('#'+group+' .opt'),function(x){x.setAttribute('aria-pressed',x===b)});cb(b.getAttribute(attr));upd()}})}
pick('tops','data-top',function(v){top=v});pick('bots','data-bot',function(v){bot=v});
[].forEach.call(d.querySelectorAll('#sSize button'),function(b){b.onclick=function(){[].forEach.call(d.querySelectorAll('#sSize button'),function(x){x.setAttribute('aria-pressed',x===b)});size=b.textContent}});
function swap(el,src){if(el.getAttribute('src')===src)return;el.style.opacity=0;setTimeout(function(){el.src=src;el.style.opacity=1},180)}
function upd(){var a=CAT[top],b=CAT[bot],full=a.p+b.p;
 swap(d.getElementById('sTop'),'img/'+a.img+'.jpg');swap(d.getElementById('sBot'),'img/'+b.img+'.jpg');
 d.getElementById('sNames').textContent=a.n+' + '+b.n;
 d.getElementById('sTot').textContent=money(full*0.85);d.getElementById('sWas').textContent=money(full);}
[d.getElementById('sTop'),d.getElementById('sBot')].forEach(function(i){i.style.transition='opacity .18s'});
upd();
d.getElementById('sAdd').onclick=function(){add(top,size,{set:true});add(bot,size,{set:true});toast('Set added to bag · you saved '+money((CAT[top].p+CAT[bot].p)*0.15));setTimeout(openD,500)};
render();
})();
/* split headings into words and reveal on scroll */
(function(){var d=document;
function wrap(node){[].slice.call(node.childNodes).forEach(function(n){
 if(n.nodeType===3){var f=d.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(d.createTextNode(w));return}var o=d.createElement('span');o.className='wd';var i=d.createElement('span');i.textContent=w;o.appendChild(i);f.appendChild(o)});n.parentNode.replaceChild(f,n)}
 else if(n.nodeType===1){wrap(n)}})}
var hs=[].slice.call(d.querySelectorAll('[data-split]'));hs.forEach(function(h){wrap(h);[].forEach.call(h.querySelectorAll('.wd>span'),function(s,k){s.style.transitionDelay=k*70+'ms'})});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('go');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'});hs.forEach(function(h){io.observe(h)})}else hs.forEach(function(h){h.classList.add('go')});
})();
setTimeout(function(){var H=document.documentElement;if(!H.classList.contains('has3d'))H.classList.add('no3d')},3500);
/* hero: mouse parallax + card shrinks a little on scroll */
(function(){var h=document.getElementById('hero'),ph=document.getElementById('ph');if(!h||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var tx=0,ty=0,x=0,y=0,raf;
addEventListener('pointermove',function(e){tx=(e.clientX/innerWidth-.5);ty=(e.clientY/innerHeight-.5);if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
function loop(){raf=0;x+=(tx-x)*.08;y+=(ty-y)*.08;var p=Math.min(1,scrollY/innerHeight);
 ph.style.transform='translate3d('+(x*-18)+'px,'+(y*-12+p*60)+'px,0)';
 if(h.getAnimations&&h.getAnimations().some(function(a){return a.playState==='running'})){raf=requestAnimationFrame(loop);return}
 h.style.animation='none';h.style.transform='scale('+(1-p*.06)+')';h.style.borderRadius=(26+p*20)+'px';
 if(Math.abs(tx-x)>.002||Math.abs(ty-y)>.002)raf=requestAnimationFrame(loop)}
})();
/* product rail: arrows, drag to scroll, progress */
(function(){var g=document.getElementById('grid'),pv=document.getElementById('rPrev'),nx=document.getElementById('rNext'),pr=document.getElementById('prog');if(!g)return;
function step(){var c=g.querySelector('.card:not([hidden])');return c?c.getBoundingClientRect().width+18:300}
pv.onclick=function(){g.scrollBy({left:-step(),behavior:'smooth'})};nx.onclick=function(){g.scrollBy({left:step(),behavior:'smooth'})};
function upd(){var m=g.scrollWidth-g.clientWidth;var f=m>0?g.scrollLeft/m:0;var w=g.clientWidth/g.scrollWidth;pr.style.width=Math.min(100,w*100)+'%';pr.style.transform='translateX('+(f*(1/w-1)*100)+'%)';pv.disabled=g.scrollLeft<4;nx.disabled=g.scrollLeft>m-4}
g.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);new MutationObserver(function(){g.scrollLeft=0;upd()}).observe(g,{subtree:true,attributes:true,attributeFilter:['hidden']});upd();
var down=false,sx=0,sl=0,moved=0;
g.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=0;sx=e.clientX;sl=g.scrollLeft});
addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5){moved=1;g.classList.add('drag')}g.scrollLeft=sl-dx});
addEventListener('pointerup',function(){if(!down)return;down=false;if(moved){var c=step();g.classList.remove('drag');g.scrollTo({left:Math.round(g.scrollLeft/c)*c,behavior:'smooth'})}});
})();
