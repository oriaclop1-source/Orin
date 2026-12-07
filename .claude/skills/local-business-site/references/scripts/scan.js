const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.argv[3];const urls=JSON.parse(fs.readFileSync('urls.json')).slice(0,200);
const probe=()=>{const cs=e=>e&&getComputedStyle(e);const px=v=>parseFloat(v)||0;
 const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
 const h1=[...document.querySelectorAll('h1')].find(vis)||[...document.querySelectorAll('h2')].find(vis);
 const ps=[...document.querySelectorAll('p')].filter(p=>vis(p)&&p.innerText.length>60);
 const p=ps[0];const btn=[...document.querySelectorAll('a,button')].filter(vis).find(b=>{const s=cs(b);return s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent'&&b.innerText.trim().length>1&&b.innerText.length<40});
 const H=h1&&cs(h1),P=p&&cs(p),B=btn&&cs(btn),body=cs(document.body),html=cs(document.documentElement);
 const secs=document.querySelectorAll('section, main > div, body > div > div').length;
 const nav=document.querySelector('nav, header');const navLinks=nav?nav.querySelectorAll('a').length:0;
 const imgs=[...document.images].filter(vis).length;
 const widths=[...document.querySelectorAll('p,h2')].filter(vis).map(e=>e.getBoundingClientRect().width);
 return {h1:h1?{text:h1.innerText.slice(0,80),font:H.fontFamily.split(',')[0].replace(/"/g,''),size:px(H.fontSize),weight:H.fontWeight,lh:px(H.lineHeight)/px(H.fontSize),ls:px(H.letterSpacing)/px(H.fontSize),tt:H.textTransform,words:h1.innerText.split(/\s+/).length}:null,
  p:p?{font:P.fontFamily.split(',')[0].replace(/"/g,''),size:px(P.fontSize),lh:px(P.lineHeight)/px(P.fontSize),color:P.color,width:p.getBoundingClientRect().width}:null,
  btn:B?{bg:B.backgroundColor,color:B.color,radius:px(B.borderRadius),h:btn.getBoundingClientRect().height,padX:px(B.paddingLeft),tt:B.textTransform,size:px(B.fontSize),text:btn.innerText.trim().slice(0,30)}:null,
  bg:body.backgroundColor!=='rgba(0, 0, 0, 0)'?body.backgroundColor:html.backgroundColor,color:body.color,secs,navLinks,imgs,docH:document.documentElement.scrollHeight,
  maxPW:widths.length?Math.max(...widths):0}};
(async()=>{const b=await chromium.launch();const out=[];let i=0;
 async function one(u,k){const r={u};try{
   const c=await b.newContext({viewport:{width:1440,height:900},javaScriptEnabled:true,userAgent:'Mozilla/5.0 (X11; Linux x86_64) Chrome/120 Safari/537.36'});const pg=await c.newPage();
   await pg.goto(u,{timeout:25000,waitUntil:'domcontentloaded'});await pg.waitForTimeout(2500);
   r.d=await pg.evaluate(probe);await pg.screenshot({path:`shots/d${k}.jpg`,type:'jpeg',quality:50});
   await pg.setViewportSize({width:390,height:844});await pg.waitForTimeout(1200);r.m=await pg.evaluate(probe);await pg.screenshot({path:`shots/m${k}.jpg`,type:'jpeg',quality:50});
   await c.close()}catch(e){r.err=String(e).slice(0,80)}out[k]=r;fs.appendFileSync(OUT,JSON.stringify(r)+'\n')}
 const q=urls.map((u,k)=>[u,k]);await Promise.all([...Array(6)].map(async()=>{while(q.length){const [u,k]=q.shift();await one(u,k);if(++i%25==0)console.log(i)}}));
 await b.close()})();
