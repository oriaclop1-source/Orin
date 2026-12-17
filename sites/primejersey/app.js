(function(){
var d=document,H=d.documentElement;H.classList.add('js');
var cfg=window.SITE_CONFIG||{};
var WA=cfg.whatsappNumber||'972502174441';
var PROMO={title:'3+1 מתנה',buy:3,collections:['רטרו','חליפות-ילדים','מיסטרי-בוקס','עונת-25-26','מונדיאל-2026','נבחרות','מוצרים-נוספים','ליגיונרים','stussy','שאר-העולם','nike-mind','nba']};
// order of the rails + english accent for each title
var ORDER=[['winter','Winter 2027'],['עונת-2026-2027','Season 26/27'],['מונדיאל-2026','World Cup 2026'],['רטרו','Retro'],['premier-league','Premier League'],['spanish-league','La Liga'],['italian-league','Serie A'],['ליגה-ישראלית','Ligat Ha\'Al'],['נבחרות','National Teams'],['ספיישל','Specials'],['ליגיונרים','Legionnaires'],['שאר-העולם','Rest of the World'],['חליפות-ילדים','Kids'],['חליפות-אימון','Training'],['מכנסי-כדורגל','Shorts'],['עונת-25-26','Season 25/26'],['nba','NBA'],['stussy','Stüssy'],['nike-mind','Nike Mind'],['מיסטרי-בוקס','Mystery Box'],['מוצרים-נוספים','Extras']];
var P={},COLS={},promo={},cart=[];
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function money(n){return '₪'+(Math.round(n*100)/100).toString()}
function im(u,w){if(!u)return '';return u+(u.indexOf('?')<0?'?':'&')+'width='+(w||500)}
function minP(p){return Math.min.apply(null,p.var.map(function(v){return v.p}))}
function maxP(p){return Math.max.apply(null,p.var.map(function(v){return v.p}))}
function lower(s){return String(s||'').toLowerCase()}
function kind(n){var l=lower(n);if(n.indexOf('פאץ')>-1||n.indexOf('פאצ')>-1||l.indexOf('patch')>-1)return 'patch';if(n.indexOf('שרוול')>-1||l.indexOf('sleeve')>-1)return 'sleeve';if(n.indexOf('מיד')>-1||l.indexOf('size')>-1)return 'size';return 'other'}
function optLabel(n){var k=kind(n);return k==='size'?'מידה':k==='patch'?'פאץ׳':k==='sleeve'?'שרוול':n}

/* ---------- ui basics ---------- */
var hdr=d.getElementById('hdr');function onS(){hdr.classList.toggle('sc',scrollY>10)}addEventListener('scroll',onS,{passive:true});onS();
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
function reveal(root){[].forEach.call((root||d).querySelectorAll('[data-rv]:not(.in)'),function(el){io?io.observe(el):el.classList.add('in')})}
var menu=d.getElementById('menu');d.getElementById('burger').onclick=function(){menu.classList.add('open')};
var toastEl=d.getElementById('toast'),tt;function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('on')},2600)}
var ann=(cfg.announcements||['משלוח חינם לכל הארץ','על כל האתר 3+1']);d.querySelector('#ann>div').innerHTML=ann.concat(ann,ann,ann).map(function(a){return '<span>'+esc(a)+'</span>'}).join('');
var phones=cfg.phones||[];
d.getElementById('contact').innerHTML='<a href="https://wa.me/'+WA+'" target="_blank" rel="noopener"><span>וואטסאפ להזמנות</span><b>'+esc(phones[0]||'')+'</b><span>לחצו לשיחה בוואטסאפ</span></a>'+phones.map(function(p){return '<a href="tel:'+p.replace(/-/g,'')+'"><span>טלפון</span><b>'+esc(p)+'</b><span>לשאלות והזמנות</span></a>'}).join('');
d.getElementById('fwa').href='https://wa.me/'+WA;

/* ---------- cart ---------- */
try{cart=JSON.parse(localStorage.getItem('pj2_cart'))||[]}catch(e){}
function save(){try{localStorage.setItem('pj2_cart',JSON.stringify(cart))}catch(e){}render()}
function variantOf(p,o){for(var i=0;i<p.var.length;i++){var v=p.var[i];if(v.o.join('|')===o.join('|'))return v}return null}
function lines(){return cart.map(function(c){var p=P[c.h];if(!p)return null;var v=variantOf(p,c.o)||{p:minP(p)};return {c:c,p:p,v:v}}).filter(Boolean)}
function totals(){var L=lines(),sub=0,n=0,pu=[];L.forEach(function(l){sub+=l.v.p*l.c.q;n+=l.c.q;if(promo[l.p.h])for(var i=0;i<l.c.q;i++)pu.push(l.v.p)});var disc=pu.length>=PROMO.buy+1?Math.min.apply(null,pu):0;return {L:L,sub:sub,disc:disc,tot:sub-disc,n:n,pu:pu.length}}
function add(h,o,name,num){var k=[h,o.join('|'),name,num].join('§');var ex=cart.filter(function(c){return c.k===k})[0];if(ex)ex.q++;else cart.push({k:k,h:h,o:o,name:name,num:num,q:1});save()}
var saved={};try{saved=JSON.parse(localStorage.getItem('pj2_ship'))||{}}catch(e){}
function render(){
 var t=totals();var bn=d.getElementById('bagN');bn.textContent=t.n;
 var left=PROMO.buy+1-t.pu,ship=d.getElementById('ship');
 ship.innerHTML=(t.disc>0?'<b>3+1 הופעל</b>: הזול ביותר במתנה ✓':(t.pu>0?'עוד <b>'+left+'</b> '+(left===1?'פריט':'פריטים')+' מהמבצע וקבלתם אחד במתנה':'<b>3+1 מתנה</b> על פריטים מהמבצע'))+'<div class="bar"><i style="width:'+Math.min(100,t.pu/(PROMO.buy+1)*100)+'%"></i></div>';
 var it=d.getElementById('items');
 it.innerHTML=t.L.length?t.L.map(function(l,i){var c=l.c;return '<div class="it"><img src="'+esc(im(l.p.img[0],160))+'" alt=""><div><b>'+esc(l.p.t)+'</b><small>'+esc(c.o.join(' · '))+'</small>'+(c.name||c.num?'<small>על הגב: '+esc([c.name,c.num].filter(Boolean).join(' '))+'</small>':'')+'<div class="q"><button data-q="'+i+'" data-d="-1" aria-label="פחות">−</button><span>'+c.q+'</span><button data-q="'+i+'" data-d="1" aria-label="עוד">+</button></div></div><span>'+money(l.v.p*c.q)+'</span></div>'}).join(''):'<p class="empty">הסל ריק. אולי החולצה של העונה?</p>';
 var df=d.getElementById('df');
 if(!t.L.length){df.innerHTML='';return}
 df.innerHTML=(t.disc>0?'<div class="disc"><span>'+PROMO.title+'</span><span>−'+money(t.disc)+'</span></div>':'')+
  '<div style="display:flex;justify-content:space-between;font-weight:600"><span>סה״כ (משלוח חינם)</span><span>'+money(t.tot)+'</span></div>'+
  '<form class="co" id="co" novalidate><input name="fullName" placeholder="שם מלא" autocomplete="name" value="'+esc(saved.fullName||'')+'"><input name="phone" type="tel" inputmode="tel" placeholder="טלפון" autocomplete="tel" value="'+esc(saved.phone||'')+'"><input name="city" placeholder="עיר" autocomplete="address-level2" value="'+esc(saved.city||'')+'"><input name="address" placeholder="רחוב ומספר בית" autocomplete="street-address" value="'+esc(saved.address||'')+'"><textarea name="notes" placeholder="הערות (לא חובה)">'+esc(saved.notes||'')+'</textarea>'+
  '<div class="pay">'+['Bit','PayBox','העברה בנקאית'].map(function(m,i){return '<label><input type="radio" name="pay" value="'+m+'"'+((saved.pay?saved.pay===m:i===0)?' checked':'')+'> '+m+'</label>'}).join('')+'</div>'+
  '<p class="err" id="coErr" role="alert"></p><button class="btn wa" type="submit">שליחת ההזמנה בוואטסאפ</button><p class="hint">ייפתח וואטסאפ עם כל פרטי ההזמנה. שולחים, ואנחנו חוזרים עם פרטי התשלום.</p></form>';
 d.getElementById('co').addEventListener('submit',function(e){e.preventDefault();var f=e.target,data={};['fullName','phone','city','address','notes'].forEach(function(k){data[k]=f[k].value.trim()});data.pay=(f.querySelector('[name=pay]:checked')||{}).value||'Bit';
  if(!data.fullName||!data.phone||!data.city||!data.address){d.getElementById('coErr').textContent='צריך למלא שם, טלפון, עיר וכתובת.';return}
  try{localStorage.setItem('pj2_ship',JSON.stringify(data))}catch(_){}saved=data;
  window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg(data)),'_blank','noopener')});
}
function msg(data){var t=totals(),L=['הזמנה חדשה מהאתר '+(cfg.shopName||'primejersey.il'),''];
 t.L.forEach(function(l,i){L.push((i+1)+'. '+l.p.t);if(l.c.o.length)L.push('   '+l.c.o.join(' / '));if(l.c.name)L.push('   שם על החולצה: '+l.c.name);if(l.c.num)L.push('   מספר על החולצה: '+l.c.num);L.push('   '+l.c.q+' × '+money(l.v.p)+' = '+money(l.v.p*l.c.q))});
 L.push('');L.push('סכום ביניים: '+money(t.sub));if(t.disc>0)L.push(PROMO.title+': −'+money(t.disc));L.push('סה״כ לתשלום: '+money(t.tot)+' (משלוח חינם)');L.push('');
 L.push('שם: '+data.fullName);L.push('טלפון: '+data.phone);L.push('כתובת: '+data.address+', '+data.city);L.push('תשלום: '+data.pay);if(data.notes)L.push('הערות: '+data.notes);return L.join('\n')}
var dr=d.getElementById('drawer'),sc=d.getElementById('scrim');
function openD(){render();dr.classList.add('open');sc.classList.add('on');dr.setAttribute('aria-hidden','false')}
function closeAll(){dr.classList.remove('open');sc.classList.remove('on');dr.setAttribute('aria-hidden','true');menu.classList.remove('open');closeSheet()}
d.getElementById('bagBtn').onclick=openD;sc.onclick=closeAll;addEventListener('keydown',function(e){if(e.key==='Escape'){closeAll();d.getElementById('lb').classList.remove('on')}});

/* ---------- product sheet ---------- */
var sheet=d.getElementById('sheet'),sbox=d.getElementById('sbox'),cur=null,sel=[];
function closeSheet(){sheet.classList.remove('open');if(!dr.classList.contains('open'))sc.classList.remove('on')}
function openSheet(h){var p=P[h];if(!p)return;cur=p;
 sel=p.opt.map(function(o){var k=kind(o.n);if(k==='patch'){var np=o.v.filter(function(v){return v.indexOf('ללא')>-1||v.indexOf('בלי')>-1||lower(v).indexOf('no patch')>-1})[0];return np||null}if(k==='sleeve'){var s=o.v.filter(function(v){return v.indexOf('קצר')>-1||lower(v).indexOf('short')>-1})[0];return s||o.v[0]}return o.v.length===1?o.v[0]:null});
 var jersey=p.opt.some(function(o){var k=kind(o.n);return k==='patch'||k==='sleeve'});
 var imgs=p.img.length?p.img:[''];
 sbox.innerHTML='<button class="x" data-sclose aria-label="סגירה"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'+
  '<div class="gal"><img id="sMain" src="'+esc(im(imgs[0],900))+'" alt="'+esc(p.t)+'">'+(imgs.length>1?'<div class="thumbs">'+imgs.map(function(u,i){return '<img src="'+esc(im(u,160))+'" data-src="'+esc(im(u,900))+'" class="'+(i?'':'on')+'" alt="">'}).join('')+'</div>':'')+'</div>'+
  '<div class="info">'+(promo[p.h]?'<span class="tag">3+1 מתנה</span>':'')+'<h3>'+esc(p.t)+'</h3><div class="price" id="sPrice"></div>'+
  p.opt.map(function(o,i){return '<div class="og" data-i="'+i+'"><span>'+esc(optLabel(o.n))+'</span><div class="vals">'+o.v.map(function(v){return '<button type="button" data-v="'+esc(v)+'" aria-pressed="'+(sel[i]===v)+'">'+esc(v)+'</button>'}).join('')+'</div></div>'}).join('')+
  (jersey?'<div class="sz"><button type="button" data-chart="mature.png">טבלת מידות מבוגרים</button><button type="button" data-chart="kids.png">טבלת מידות ילדים</button></div><div class="og"><span>שם ומספר על הגב (לא חובה)</span><div class="cf"><input id="sName" maxlength="20" placeholder="לדוגמה: Messi"><input id="sNum" maxlength="3" inputmode="numeric" placeholder="10"></div><p class="hint">רוצים חולצה חלקה? משאירים ריק.</p></div>':'')+
  '<button class="btn" id="sAdd" type="button">הוספה לסל</button>'+
  (p.d?'<div class="desc">'+p.d+'</div>':'')+'<p class="hint">משלוח חינם · 7–15 ימי עסקים</p></div>';
 price();sheet.classList.add('open');sc.classList.add('on');sbox.scrollTop=0}
function price(){if(!cur)return;var full=sel.every(function(x){return x!=null});var v=full?variantOf(cur,sel):null;
 d.getElementById('sPrice').innerHTML=v?money(v.p):(minP(cur)===maxP(cur)?money(minP(cur)):'מ־'+money(minP(cur)))}
sbox.addEventListener('click',function(e){
 if(e.target.closest('[data-sclose]')){closeSheet();return}
 var b=e.target.closest('.og button');if(b){var g=b.closest('.og'),i=+g.dataset.i;sel[i]=b.dataset.v;[].forEach.call(g.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b)});g.classList.remove('err');price();return}
 var t=e.target.closest('.thumbs img');if(t){d.getElementById('sMain').src=t.dataset.src;[].forEach.call(sbox.querySelectorAll('.thumbs img'),function(x){x.classList.toggle('on',x===t)});return}
 var ch=e.target.closest('[data-chart]');if(ch){var lb=d.getElementById('lb');lb.querySelector('img').src=(cfg.themeAssetBase||'')+ch.dataset.chart;lb.classList.add('on');return}
 if(e.target.closest('#sAdd')){var miss=sel.map(function(x,i){return x==null?i:-1}).filter(function(i){return i>-1});
  if(miss.length){miss.forEach(function(i){sbox.querySelector('.og[data-i="'+i+'"]').classList.add('err')});toast('צריך לבחור '+cur.opt.filter(function(o,i){return miss.indexOf(i)>-1}).map(function(o){return optLabel(o.n)}).join(' ו'));return}
  var nm=d.getElementById('sName'),nu=d.getElementById('sNum');add(cur.h,sel.slice(),nm?nm.value.trim():'',nu?nu.value.trim():'');toast(cur.t+' נוסף לסל');closeSheet();setTimeout(openD,350)}
});
sheet.addEventListener('click',function(e){if(e.target===sheet)closeSheet()});
d.getElementById('lb').onclick=function(){this.classList.remove('on')};
d.addEventListener('click',function(e){
 var c=e.target.closest('[data-h]');if(c&&!c.closest('.grid.drag')){e.preventDefault();openSheet(c.dataset.h);return}
 var q=e.target.closest('[data-q]');if(q){var c2=cart[+q.dataset.q];c2.q+=+q.dataset.d;if(c2.q<1)cart.splice(+q.dataset.q,1);save();return}
 if(e.target.closest('[data-close]'))closeAll();
 if(e.target.closest('#mnav a'))menu.classList.remove('open');
});

/* ---------- rails ---------- */
function card(p){var mn=minP(p);return '<a class="card" href="#" data-h="'+esc(p.h)+'"><div class="im"><img src="'+esc(im(p.img[0],500))+'" alt="'+esc(p.t)+'" loading="lazy" width="500" height="500">'+((BEST[p.h]||promo[p.h])?'<span class="bd">'+(BEST[p.h]?'<i>מבוקש 🔥</i>':'')+(promo[p.h]?'<i class="k">3+1</i>':'')+'</span>':'')+'</div><div class="meta"><b>'+esc(p.t)+'</b><span>'+(mn===maxP(p)?'':'<small>החל מ־</small>')+money(mn)+'</span></div></a>'}
function railNav(g,pv,nx,pr){
 function step(){var c=g.querySelector('.card,figure');return c?c.getBoundingClientRect().width+18:300}
 var rtl=getComputedStyle(g).direction==='rtl',sgn=rtl?-1:1;
 pv.onclick=function(){g.scrollBy({left:-step()*sgn,behavior:'smooth'})};nx.onclick=function(){g.scrollBy({left:step()*sgn,behavior:'smooth'})};
 function upd(){var m=g.scrollWidth-g.clientWidth,s=Math.abs(g.scrollLeft),f=m>0?s/m:0,w=g.clientWidth/g.scrollWidth;if(pr){pr.style.width=Math.min(100,w*100)+'%';pr.style.transform='translateX('+(sgn*f*(1/w-1)*100)+'%)'}pv.disabled=s<4;nx.disabled=s>m-4}
 g.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
 var down=false,sx=0,sl=0;
 g.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;sx=e.clientX;sl=g.scrollLeft});
 addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>6)g.classList.add('drag');g.scrollLeft=sl-dx});
 addEventListener('pointerup',function(){if(!down)return;down=false;setTimeout(function(){g.classList.remove('drag')},0)});
}
var ARR='<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',ARL='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
function build(cat){
 cat.products.forEach(function(p){P[p.h]=p});
 cat.collections.forEach(function(c){COLS[c.h]=c});
 PROMO.collections.forEach(function(h){(COLS[h]&&COLS[h].p||[]).forEach(function(x){promo[x]=true})});
 var best=(cfg.bestSellers||[]).filter(function(h){return P[h]&&P[h].img.length});BEST={};best.forEach(function(h){BEST[h]=1});
 function items(h){return (COLS[h]?COLS[h].p:[]).filter(function(x){return P[x]&&P[x].img.length})}
 var ALL=ORDER.filter(function(o){return COLS[o[0]]&&items(o[0]).length});
 ENG={};ALL.forEach(function(o){ENG[o[0]]=o[1]});
 // home: only a few rails, everything else lives on the category pages
 var bl=best.concat(items('עונת-2026-2027')).filter(function(h,i,a){return a.indexOf(h)===i}).slice(0,16);var rails=[['best','הנמכרים ביותר','',bl]];
 var out='';
 rails.forEach(function(r){if(!r[3].length)return;var all=r[0]!=='best';
  out+='<section class="rail-sec" id="r-'+esc(r[0])+'"><div class="w"><div class="shead ctr"><div><h2 class="d2">'+esc(r[1])+'</h2><p class="sub">מה שכולם לובשים עכשיו</p></div><div class="rnav">'+(all?'<a class="btn lt sm" href="#/c/'+esc(r[0])+'">לכל ה־'+r[3].length+'</a>':'')+'<button type="button" class="pv" aria-label="הקודם">'+ARR+'</button><button type="button" class="nx" aria-label="הבא">'+ARL+'</button></div></div>'+
   '<div class="grid">'+r[3].slice(0,16).map(function(h){return card(P[h])}).join('')+(all&&r[3].length>16?'<a class="card more-card" href="#/c/'+esc(r[0])+'"><div class="im"><span>לכל '+esc(r[1])+'<br><small>עוד '+(r[3].length-16)+' מוצרים</small></span></div></a>':'')+'</div><div class="prog"><i></i></div></div></section>'});
 d.getElementById('rails').innerHTML=out;
 [].forEach.call(d.querySelectorAll('#rails .rail-sec'),function(s){railNav(s.querySelector('.grid'),s.querySelector('.pv'),s.querySelector('.nx'),s.querySelector('.prog i'))});
 d.getElementById('chips').innerHTML=ALL.map(function(o){return '<a href="#/c/'+esc(o[0])+'">'+esc(COLS[o[0]].t)+' <small>'+items(o[0]).length+'</small></a>'}).join('');
 d.getElementById('mnav').innerHTML='<a href="#cats">כל הקטגוריות</a>'+ALL.slice(0,8).map(function(o){return '<a href="#/c/'+esc(o[0])+'">'+esc(COLS[o[0]].t)+'</a>'}).join('')+'<a href="#faq">שאלות נפוצות</a>';
 var f1=['winter','עונת-2026-2027','מונדיאל-2026','רטרו','נבחרות','חליפות-ילדים','ספיישל'],f2=['premier-league','spanish-league','italian-league','ליגה-ישראלית','שאר-העולם'];
 function fl(a){return a.filter(function(h){return COLS[h]}).map(function(h){return '<li><a href="#/c/'+esc(h)+'">'+esc(COLS[h].t)+'</a></li>'}).join('')}
 d.getElementById('fcol1').innerHTML=fl(f1);d.getElementById('fcol2').innerHTML=fl(f2);
 // category tiles with photos
 TILE=function(o,k){var h=o[0],c=COLS[h],L=items(h),n=L.length,wd=k>=0&&(h==='מיסטרי-בוקס'||h==='מוצרים-נוספים');
  if(PH[h])return '<a class="ft2 ph'+(wd?' wd':'')+'" href="#/c/'+esc(h)+'"><img src="img/p-'+PH[h]+'.jpg" alt="'+esc(c.t)+'" loading="lazy"><small>'+n+' פריטים</small></a>';var pick=[0,1,2,3,4].map(function(i){return L[Math.floor(i*L.length/5)]}).filter(Boolean);pick=pick.filter(function(x,i,a){return a.indexOf(x)===i});
  return '<a class="ft2'+(wd?' wd':'')+'" style="--h:'+((k<0?7:k)*47%360)+'" href="#/c/'+esc(h)+'"><b>'+esc(SHORT[h]||c.t)+'</b><span class="fan">'+pick.map(function(x){return '<img src="'+esc(im(P[x].img[0],wd?360:300))+'" alt="" loading="lazy">'}).join('')+'</span><small>'+n+' פריטים</small></a>'};
 ALLC=ALL.filter(function(o){return CI[o[0]]});ITEMS=items;
 ALLC=ALL;d.getElementById('catGrid').innerHTML=ALLC.map(function(o,k){return TILE(o,k)}).join('');
 // customer photos
 var base=cfg.customerPhotoBase||'';var u=d.getElementById('ugc');
 u.innerHTML=(cfg.customerPhotos||[]).map(function(n){return '<figure><img src="'+esc(im(base+n,600))+'" alt="לקוח עם חולצה מ־primejersey" loading="lazy"></figure>'}).join('');
 if(!u.children.length)d.getElementById('happy').remove();
 // ring data for the 3D module
 window.PJ_RING=best.concat(items('עונת-2026-2027')).filter(function(h,i,a){return a.indexOf(h)===i}).slice(0,14).map(function(h){return {h:h,u:im(P[h].img[0],600)}});
 d.dispatchEvent(new Event('pj-ring'));
 d.getElementById('ringFb').innerHTML=window.PJ_RING.slice(0,3).map(function(r){return '<img src="'+esc(r.u)+'" alt="">'}).join('');
 render();reveal();ready=true;route();
}
var CI={'winter':'b-winter','עונת-2026-2027':'b-season','מונדיאל-2026':'cat-wc','רטרו':'b-retro','premier-league':'b-epl','spanish-league':'b-spain','italian-league':'b-italy','ליגה-ישראלית':'b-israel','נבחרות':'cat-nations','ספיישל':'b-special','ליגיונרים':'b-legion','שאר-העולם':'b-world','חליפות-ילדים':'b-kids','חליפות-אימון':'cat-training','מכנסי-כדורגל':'cat-extras','עונת-25-26':'cat-season','nba':'cat-nba','stussy':'b-stussy','nike-mind':'cat-nikemind','מיסטרי-בוקס':'b-mystery','מוצרים-נוספים':'cat-special'};
function isBan(h){return /^b-/.test(CI[h]||'')&&h!=='winter'}
var PH={"רטרו": "retro", "nba": "nba", "חליפות-ילדים": "kids", "מיסטרי-בוקס": "mystery", "עונת-2026-2027": "season", "winter": "winter", "stussy": "stussy", "ספיישל": "special"},SHORT={"winter": "חורף", "עונת-2026-2027": "עונה 26/27", "מונדיאל-2026": "מונדיאל", "רטרו": "רטרו", "premier-league": "אנגליה", "spanish-league": "ספרד", "italian-league": "איטליה", "ליגה-ישראלית": "ליגת העל", "נבחרות": "נבחרות", "ספיישל": "ספיישל", "ליגיונרים": "ליגיונרים", "שאר-העולם": "שאר העולם", "חליפות-ילדים": "ילדים", "חליפות-אימון": "אימון", "מכנסי-כדורגל": "מכנסיים", "עונת-25-26": "עונה 25/26", "nba": "NBA", "stussy": "STÜSSY", "nike-mind": "NIKE MIND", "מיסטרי-בוקס": "מיסטרי בוקס", "מוצרים-נוספים": "עוד מוצרים"},BEST={},ENG={},TILE,ALLC=[],ITEMS,ready=false,curCat=null,sortBy='rec';
var DESC={'winter':'קולקציית החורף: חליפות קפוצ׳ון ואימון חמות של הקבוצות הגדולות.','מכנסי-כדורגל':'מכנסי כדורגל של קבוצות ונבחרות.','עונת-2026-2027':'החולצות החדשות של עונת 2026/2027: בית, חוץ ושלישית של הקבוצות הגדולות.','מונדיאל-2026':'החולצות של הנבחרות לקראת גביע העולם 2026 בארה״ב, קנדה ומקסיקו.','רטרו':'חולצות רטרו של קבוצות ונבחרות מכל הזמנים: עיצובים אייקוניים ורגעים גדולים.','נבחרות':'חולצות נבחרות מכל העולם: קלאסיות, עונתיות ומהמונדיאל.','premier-league':'מנצ׳סטר יונייטד, ליברפול, ארסנל, צ׳לסי, סיטי ועוד.','spanish-league':'ריאל מדריד, ברצלונה, אתלטיקו מדריד ועוד מהלה ליגה.','italian-league':'מילאן, אינטר, יובנטוס, נאפולי, רומא ועוד מהסרייה א׳.','ליגה-ישראלית':'מכבי חיפה, מכבי תל אביב, הפועל באר שבע, בית״ר ירושלים ועוד.','חליפות-ילדים':'חליפות כדורגל לילדים, נוחות וצבעוניות, לאוהדים הצעירים.','חליפות-אימון':'חליפות אימון של קבוצות ונבחרות, נוחות ליום־יום.','ספיישל':'עיצובים מיוחדים ודגמים שלא רואים בכל מקום.','ליגיונרים':'החולצות של השחקנים הישראלים מעבר לים.','שאר-העולם':'קבוצות ונבחרות מחוץ לליגות הגדולות, עם עיצובים מפתיעים.','nba':'גופיות כדורסל: רטרו, קלאסיקות וספיישלים.','stussy':'חולצות STUSSY בסטייל רחוב.','nike-mind':'נעלי NIKE MIND בצבעים בולטים.','מיסטרי-בוקס':'בוחרים סוג בוקס ומידה, ואנחנו בוחרים בשבילכם חולצה מפתיעה.','מוצרים-נוספים':'אקססוריז ופריטים משלימים לכל אוהד.'};
function catPage(h){var c=COLS[h];if(!c)return false;curCat=h;var L=ITEMS(h).map(function(x){return P[x]});
 if(sortBy==='low')L.sort(function(a,b){return minP(a)-minP(b)});else if(sortBy==='high')L.sort(function(a,b){return minP(b)-minP(a)});
 var others=ALLC.filter(function(o){return o[0]!==h});
 d.getElementById('catPage').innerHTML=
  (isBan(h)?'<div class="hero-wrap"><div class="cban"><img src="img/'+CI[h]+'.jpg" alt="'+esc(c.t)+'"></div></div><div class="w ctitle"><a class="back dk" href="#cats">→ כל הקטגוריות</a><h1 class="d2">'+esc(c.t)+'<em>'+esc(ENG[h]||'')+'</em></h1><p class="lead">'+esc(DESC[h]||'')+'</p></div>':'')+'<div class="hero-wrap"'+(isBan(h)?' hidden':'')+'><section class="chero"><img src="img/'+(CI[h]||'cat-season')+'.jpg" alt=""><div class="ctxt"><a class="back" href="#cats">→ כל הקטגוריות</a><h1 class="d1">'+esc(c.t)+'<em>'+esc(ENG[h]||'')+'</em></h1><p>'+esc(DESC[h]||'')+'</p><div class="cmeta"><span>'+L.length+' מוצרים</span>'+(PROMO.collections.indexOf(h)>-1?'<span>3+1 מתנה</span>':'')+'<span>משלוח חינם</span></div></div></section></div>'+
  '<section class="sec tt"><div class="w"><div class="ctools"><div class="filters" id="sortB" role="group" aria-label="מיון">'+[['rec','מומלץ'],['low','מחיר: מהזול'],['high','מחיר: מהיקר']].map(function(s){return '<button data-sort="'+s[0]+'" aria-pressed="'+(sortBy===s[0])+'">'+s[1]+'</button>'}).join('')+'</div><label class="search sm2"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="cq" type="search" placeholder="חיפוש בקטגוריה…"></label></div>'+
  '<div class="results cgrid" id="cgrid">'+L.map(card).join('')+'</div></div></section>'+
  '<section class="sec tt" style="padding-top:0"><div class="w"><div class="shead"><div><span class="tag">עוד קטגוריות</span><h2 class="d2">אולי גם <em>these.</em></h2></div></div><div class="grid ctiles">'+others.map(function(o){return TILE(o,-1)}).join('')+'</div></div></section>';
 var cq=d.getElementById('cq');cq.addEventListener('input',function(){var v=norm(cq.value);[].forEach.call(d.querySelectorAll('#cgrid .card'),function(el){var p=P[el.dataset.h];el.hidden=v.length>1&&norm(p.t+' '+p.h).indexOf(v)<0})});
 return true}
d.addEventListener('click',function(e){var s=e.target.closest('[data-sort]');if(s&&curCat){sortBy=s.dataset.sort;catPage(curCat)}});
function route(){if(!ready)return;var hs=decodeURIComponent(location.hash||'');var home=d.getElementById('home'),cp=d.getElementById('catPage');
 var m=hs.match(/^#\/c\/(.+)$/);
 if(m&&catPage(m[1])){home.hidden=true;cp.hidden=false;scrollTo(0,0);document.title=COLS[m[1]].t+' · primejersey.il';closeAll();return}
 var was=home.hidden;home.hidden=false;cp.hidden=true;curCat=null;document.title='primejersey.il — חולצות כדורגל · 3+1 מתנה · משלוח חינם';
 if(hs.length>1){var t=d.getElementById(hs.slice(1));if(t)setTimeout(function(){t.scrollIntoView()},was?60:30)}else if(was)scrollTo(0,0)}
addEventListener('hashchange',route);
window.PJ_OPEN=openSheet;

/* ---------- search ---------- */
var q=d.getElementById('q'),res=d.getElementById('res'),qt;
function norm(s){return lower(s).replace(/[׳'"״\-\/\.]/g,' ').replace(/\s+/g,' ').trim()}
q.addEventListener('input',function(){clearTimeout(qt);qt=setTimeout(function(){var v=norm(q.value);if(v.length<2){res.hidden=true;return}
 var words=v.split(' ');var hits=Object.keys(P).map(function(h){return P[h]}).filter(function(p){if(!p.img.length)return false;var s=norm(p.t+' '+p.h);return words.every(function(w){return s.indexOf(w)>-1})}).slice(0,60);
 d.getElementById('resT').textContent=hits.length?hits.length+' תוצאות ל"'+q.value.trim()+'"':'';d.getElementById('resG').innerHTML=hits.map(card).join('');res.hidden=false},160)});
d.getElementById('resX').onclick=function(){q.value='';res.hidden=true};

/* ---------- split headings ---------- */
function wrap(node){[].slice.call(node.childNodes).forEach(function(n){if(n.nodeType===3){var f=d.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(d.createTextNode(w));return}var o=d.createElement('span');o.className='wd';var i=d.createElement('span');i.textContent=w;o.appendChild(i);f.appendChild(o)});n.parentNode.replaceChild(f,n)}else if(n.nodeType===1)wrap(n)})}
[].forEach.call(d.querySelectorAll('[data-split]'),function(h){wrap(h);[].forEach.call(h.querySelectorAll('.wd>span'),function(s,k){s.style.transitionDelay=k*70+'ms'});
 if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){h.classList.add('go');o.disconnect()}},{rootMargin:'0px 0px -10% 0px'});o.observe(h)}else h.classList.add('go')});
reveal();

/* ---------- hero parallax ---------- */
(function(){var h=d.getElementById('hero'),ph=d.getElementById('ph');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var tx=0,ty=0,x=0,y=0,raf;
addEventListener('pointermove',function(e){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
function loop(){raf=0;x+=(tx-x)*.08;y+=(ty-y)*.08;var p=Math.min(1,scrollY/innerHeight);ph.style.transform='translate3d('+(x*-18)+'px,'+(y*-12+p*60)+'px,0)';
 if(h.getAnimations&&h.getAnimations().some(function(a){return a.playState==='running'})){raf=requestAnimationFrame(loop);return}
 h.style.animation='none';h.style.transform='scale('+(1-p*.06)+')';h.style.borderRadius=(26+p*20)+'px';
 if(Math.abs(tx-x)>.002||Math.abs(ty-y)>.002)raf=requestAnimationFrame(loop)}})();

/* ---------- load catalog ---------- */
fetch('catalog.json').then(function(r){return r.json()}).then(build).catch(function(){toast('טעינת המוצרים נכשלה, נסו לרענן')});
setTimeout(function(){if(!H.classList.contains('has3d'))H.classList.add('no3d')},4000);
})();
