
// Reutiliza a aba aberta pelo catálogo, quando permitido pelo navegador.
function openStatusWhatsApp(url){
  const tab=window.open(url,'status-whatsapp-web');
  if(tab){try{tab.opener=null;tab.focus();}catch{}}
  return tab;
}
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),money=n=>n==null?'Consultar valor':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),media=s=>/^media\/[\w.-]+$/.test(s||'')?s:'logo.png';let catalog={products:[],whatsapp:''};const offer=p=>p.promo!=null&&p.price!=null&&p.promo<p.price;function productLink(p){const origin=catalog.publicurl||location.origin;return new URL('/produto/'+encodeURIComponent(p.id)+'.html',origin).href;}function wa(p){const message=['Olá! 👋 Tenho interesse neste produto da Reset Informática.','',p.name,'SKU: '+p.sku,money(offer(p)?p.promo:p.price),'',productLink(p),'','Está disponível?'].join('\n');return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)?'https://wa.me/'+catalog.whatsapp+'?text='+encodeURIComponent(message):'https://web.whatsapp.com/send?phone='+encodeURIComponent(catalog.whatsapp)+'&text='+encodeURIComponent(message);}let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem('status-favorites-v1')||'[]').map(String));}catch{}function favorite(p){return [p.sku,...(p.previousSkus||[])].some(s=>favorites.has(String(s)));}function favButton(p){return `<button type="button" data-fav="${esc(p.id)}" class="favorite-toggle ${favorite(p)?'is-favorite':''}" aria-label="${favorite(p)?'Remover dos':'Adicionar aos'} favoritos" aria-pressed="${favorite(p)}" title="Favoritos"><svg viewBox="0 0 24 24" width="19" height="19" fill="${favorite(p)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 8.6c0 4.3-8.8 9.6-8.8 9.6S3.2 12.9 3.2 8.6a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z"/></svg></button>`;}function toggleFavorite(p){if(favorite(p)){for(const s of [p.sku,...(p.previousSkus||[])])favorites.delete(String(s));}else favorites.add(String(p.sku));try{localStorage.setItem('status-favorites-v1',JSON.stringify([...favorites]));}catch{}if($('filter').value==='favorites'){render();return;}v25SyncFavorite(p);}// V19: busca por relevância, priorizando a categoria e o nome do produto.
/* V26.5: só na exibição — junta linhas em branco repetidas (o banco não muda). keepPara=1 mantém um parágrafo vazio entre blocos de texto */
function v26Tidy(s,keepPara){s=String(s??'').replace(/\r\n?/g,'\n').replace(/[ \t ]+$/gm,'').trim();return keepPara?s.replace(/\n{3,}/g,'\n\n'):s.replace(/\n{2,}/g,'\n');}
function searchNormalize(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function searchWordMatch(word, token){return word===token || (word.length>=3 && token.startsWith(word)) || (token.length>=3 && (word===token+'s'||word===token+'es'));}
function productSearchScore(p,query){
  const q=searchNormalize(query); if(!q)return 0;
  const terms=q.split(' '), cat=searchNormalize(p.category), name=searchNormalize(p.name), brand=searchNormalize(p.brand), model=searchNormalize(p.model), sku=searchNormalize(p.sku), specs=searchNormalize([p.specs,p.description].join(' '));
  const matches=(field,word)=>field.split(' ').some(token=>searchWordMatch(word,token));
  const fields=[cat,name,brand,model,sku,specs];
  if(!terms.every(word=>fields.some(field=>matches(field,word))))return -1;
  const all=field=>terms.every(word=>matches(field,word));
  const primary=all(cat)?400:all(name)?300:all(model)||all(sku)?250:all(brand)?200:100;
  return primary+terms.reduce((sum,word)=>sum+(matches(cat,word)?12:0)+(matches(name,word)?10:0)+(matches(model,word)?5:0)+(matches(sku,word)?4:0)+(matches(brand,word)?3:0),0)/Math.max(1,terms.length);
}
function rankProducts(products,query){if(!searchNormalize(query))return products;return products.map((p,i)=>({p,i,score:productSearchScore(p,query)})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.p);}
// V22: ordenação por preço (produtos sem preço ficam no fim).
const finalPrice=p=>offer(p)?p.promo:p.price;
function sortProducts(list){const mode=$('sort')?.value;if(mode!=='price-asc'&&mode!=='price-desc')return list;const dir=mode==='price-asc'?1:-1;return list.map((p,i)=>({p,i})).sort((a,b)=>{const x=finalPrice(a.p),y=finalPrice(b.p);if(x==null||y==null)return (x==null)-(y==null)||a.i-b.i;return (x-y)*dir||a.i-b.i;}).map(o=>o.p);}
function cardWhatsApp(p){return catalog.whatsapp?`<a class="btn card-wa" href="${esc(wa(p))}" target="_blank" rel="noopener" aria-label="Tenho interesse em ${esc(p.name)} pelo WhatsApp"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.9-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>Tenho interesse</a>`:'';}
function cardInner(p){return `${favButton(p)}<img loading="lazy" decoding="async" src="${media(p.thumb||p.photos?.[0])}" alt="${esc(p.name)}"><div class="product-badges"><span class="badge">${esc(p.category||'Produtos')}</span>${offer(p)?'<span class="badge offer-badge">Oferta</span>':''}${p.status==='reservado'?'<span class="badge">Reservado</span>':''}</div><h3>${esc(p.name)}</h3><small>${esc(p.brand||p.sku)}</small><p class="spec-preview">${esc((p.description||'Consulte os detalhes').replace(/\s+/g,' ').trim().slice(0,150)+((p.description||'').replace(/\s+/g,' ').trim().length>150?'…':''))}</p><div class="price">${offer(p)?`<small><s>${money(p.price)}</s></small> `:''}${money(offer(p)?p.promo:p.price)}</div><div class="card-actions"><button type="button" class="card-open" data-id="${esc(p.id)}" aria-expanded="false">Ver produto</button></div>`;}
function render(){$('favCount').textContent=catalog.products.filter(favorite).length;const q=$('search').value.toLowerCase(),cat=$('category').value;const list=sortProducts(rankProducts(catalog.products.filter(p=>(!cat||p.category===cat)&&(!$('filter').value||($('filter').value==='favorites'?favorite(p):offer(p)))),q));if(openId&&!list.some(p=>p.id===openId)){openId=null;v26Replace(null);}$('count').textContent=list.length+' '+(list.length===1?'produto':'produtos');$('grid').classList.toggle('has-open',!!openId);$('grid').innerHTML=list.length?list.map(p=>`<article class="card product-card${p.id===openId?' is-open':''}" data-product="${esc(p.id)}">${p.id===openId?openInner(p):cardInner(p)}</article>`).join(''):'<div class="empty"><strong>Nenhum produto encontrado</strong><p>Experimente outra busca ou categoria.</p></div>';$('grid').querySelectorAll('[data-product]').forEach(card=>bindCard(card,catalog.products.find(p=>String(p.id)===card.dataset.product)));v25AfterRender();}
function detail(p){if(!p)return;const d=$('detail');d.innerHTML=`<button id="close" class="secondary">Fechar ×</button><div class="detail-title"><h2>${esc(p.name)}</h2>${favButton(p)}</div><small>${esc(p.sku)}</small><button id="openZoom" class="photo-zoom" aria-label="Ampliar foto de ${esc(p.name)}"><img id="mainphoto" class="detailimg" src="${media(p.photos?.[0])}" alt="${esc(p.name)}"><span class="zoom-hint">⌕ Ampliar foto</span></button><div class="thumbs">${(p.photos||[]).map((s,i)=>`<button data-photo="${i}" class="secondary"><img src="${media(s)}" alt="Ângulo ${i+1}"></button>`).join('')}</div>${p.photos?.length>1?'<label>Explorar fotos / ângulos<input id="angles" type="range" min="0" max="'+(p.photos.length-1)+'" value="0"></label>':''}<div class="price">${money(offer(p)?p.promo:p.price)}</div><p>${esc(p.description)}</p><p style="white-space:pre-wrap">${esc(p.specs)}</p><div class="detail-meta"><span class="badge">${esc(p.category||'Produtos')}</span>${[p.condition,p.warranty].filter(v=>v&&String(v).trim()).length?`<p class="detail-condition">${[p.condition,p.warranty].filter(v=>v&&String(v).trim()).map(esc).join(' · ')}</p>`:''}</div><div class="toolbar detail-actions">${catalog.whatsapp?`<a class="btn" href="${wa(p)}" target="_blank" rel="noopener">Tenho interesse</a>`:'<button disabled title="Contato ainda não configurado">Tenho interesse</button>'}</div>`;d.querySelector('.favorite-toggle').onclick=()=>toggleFavorite(p);$('close').onclick=()=>d.close();$('openZoom').onclick=()=>openZoom($('mainphoto').src,p.name);d.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>{$('mainphoto').src=media(p.photos[b.dataset.photo]);if($('angles'))$('angles').value=b.dataset.photo;});if($('angles'))$('angles').oninput=e=>$('mainphoto').src=media(p.photos[e.target.value]);if(!d.open)d.showModal();}
const zoomDialog=$('zoomDialog'),zoomArea=$('zoomArea'),zoomImg=$('zoomImage');
let zoomLevel=1,fitWidth=1,fitHeight=1;const pointers=new Map();let pinchDistance=0,pinchStart=1,drag=null;
function setZoom(next){
 const previous=zoomLevel; const cx=(zoomArea.scrollLeft+zoomArea.clientWidth/2)/Math.max(1,zoomImg.offsetWidth),cy=(zoomArea.scrollTop+zoomArea.clientHeight/2)/Math.max(1,zoomImg.offsetHeight);
 zoomLevel=Math.max(1,Math.min(4,next));zoomImg.style.width=Math.round(fitWidth*zoomLevel)+'px';zoomImg.style.height=Math.round(fitHeight*zoomLevel)+'px';
 $('zoomValue').textContent=Math.round(zoomLevel*100)+'%';$('zoomOut').disabled=zoomLevel<=1;$('zoomIn').disabled=zoomLevel>=4;
 if(previous!==zoomLevel){zoomArea.scrollLeft=cx*zoomImg.offsetWidth-zoomArea.clientWidth/2;zoomArea.scrollTop=cy*zoomImg.offsetHeight-zoomArea.clientHeight/2;}
}
function fitZoom(){if(!zoomImg.naturalWidth||!zoomArea.clientWidth)return;const ratio=Math.min(zoomArea.clientWidth/zoomImg.naturalWidth,zoomArea.clientHeight/zoomImg.naturalHeight);fitWidth=zoomImg.naturalWidth*ratio;fitHeight=zoomImg.naturalHeight*ratio;setZoom(1);zoomArea.scrollLeft=0;zoomArea.scrollTop=0;}
function openZoom(src,name){zoomImg.alt=name;if(!zoomDialog.open)v26PushZoom();zoomDialog.showModal();zoomImg.onload=fitZoom;zoomImg.src=src;if(zoomImg.complete)fitZoom();}
$('zoomClose').onclick=()=>zoomDialog.close();$('zoomIn').onclick=()=>setZoom(zoomLevel+.5);$('zoomOut').onclick=()=>setZoom(zoomLevel-.5);$('zoomReset').onclick=()=>setZoom(1);
zoomDialog.addEventListener('close',()=>{pointers.clear();drag=null;pinchDistance=0;if(history.state?.v26==='zoom')history.back();});
zoomArea.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoomLevel+(e.deltaY<0?.25:-.25));},{passive:false});
zoomArea.addEventListener('dblclick',()=>setZoom(zoomLevel===1?2:1));
const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
zoomArea.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;zoomArea.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){pinchDistance=distance();pinchStart=zoomLevel;drag=null;}else if(pointers.size===1)drag={x:e.clientX,y:e.clientY,left:zoomArea.scrollLeft,top:zoomArea.scrollTop};});
zoomArea.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2&&pinchDistance>0)setZoom(pinchStart*distance()/pinchDistance);else if(pointers.size===1&&drag&&zoomLevel>1){zoomArea.scrollLeft=drag.left+drag.x-e.clientX;zoomArea.scrollTop=drag.top+drag.y-e.clientY;}});
function endPointer(e){pointers.delete(e.pointerId);pinchDistance=0;drag=null;if(pointers.size===1){const a=[...pointers.values()][0];drag={...a,left:zoomArea.scrollLeft,top:zoomArea.scrollTop};}}
for(const event of ['pointerup','pointercancel','lostpointercapture'])zoomArea.addEventListener(event,endPointer);
window.addEventListener('resize',()=>{if(zoomDialog.open)fitZoom();});
try{const r=await fetch('catalog.json',{cache:'no-store'});if(!r.ok)throw Error();catalog=await r.json();initBanners(catalog.slides||[],navigateCatalog);for(const c of [...new Set(catalog.products.map(p=>p.category))].sort())$('category').add(new Option(c,c));if(catalog.whatsapp){$('contact').hidden=false;$('contact').href=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)?'https://wa.me/'+catalog.whatsapp:'https://web.whatsapp.com/send?phone='+encodeURIComponent(catalog.whatsapp);$('footerContact').href=$('contact').href;$('footerContact').hidden=false;}function syncNavigation(){const mode=$('filter').value;for(const [id,value] of [['productsNav',''],['offersNav','promo'],['favoritesNav','favorites']]){const a=$(id);a.classList.toggle('nav-active',mode===value);if(mode===value)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}}
function navigateCatalog(mode){$('filter').value=mode;$('category').value='';$('search').value='';render();syncNavigation();}
for(const id of ['search','category','filter','sort'])$(id).addEventListener('input',()=>{render();syncNavigation();});
for(const [id,mode] of [['productsNav',''],['footerProducts',''],['offersNav','promo'],['footerOffers','promo'],['favoritesNav','favorites'],['footerFavorites','favorites']])$(id)?.addEventListener('click',()=>navigateCatalog(mode));syncNavigation();$('footerYear').textContent=new Date().getFullYear();render();const sku=new URLSearchParams(location.search).get('produto');const direct=document.querySelector('meta[name=status-product-id]')?.content;if(direct||sku){const product=catalog.products.find(p=>direct?String(p.id)===direct:[p.sku,...(p.previousSkus||[])].includes(sku));if(product){v26FromLink(product,!!direct);expand(product,{animate:false,instant:true,fromHistory:true});}else $('grid').insertAdjacentHTML('beforebegin','<p class=muted>Produto indisponível. Confira outras opções abaixo.</p>');}}catch{$('grid').textContent='Não foi possível carregar o catálogo.';}

// Captura links do WhatsApp Web, inclusive os criados dinamicamente.
document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  const link=event.target.closest?.('a[href]');
  if(!link)return;
  let url;try{url=new URL(link.href);}catch{return;}
  if(url.origin!=='https://web.whatsapp.com')return;
  event.preventDefault();
  if(!openStatusWhatsApp(url.href))location.href=url.href;
});

function bannerMarkup(s){
  const positions=['top-left','top-center','top-right','below-left','below-center','below-right','bottom-left','bottom-center','bottom-right'];
  const safeLink=s=>{if(['#catalogo','#ofertas','#favoritos'].includes(s))return s;try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};
  return (()=>{const pos=positions.includes(s.buttonPosition)?s.buttonPosition:'below-left';const hasM=Number.isFinite(s.buttonXMobile)&&Number.isFinite(s.buttonYMobile);const custom=Number.isFinite(s.buttonX)&&Number.isFinite(s.buttonY);const pct=n=>Math.max(0,Math.min(100,n));const btn=safeLink(s.link)&&s.label?`<div class="banner-action ${pos}"><a class="hero-btn" href="${esc(safeLink(s.link))}">${esc(s.label)} ↗</a></div>`:'';return `<article class="banner-slide ${s.image?'has-image':''} ${s.image&&s.imageMobile?'has-mobile-art':''} ${!custom&&pos.startsWith('bottom-')&&btn?'has-bottom-action':''} ${custom?'custom-cta':''}"><div class="banner-copy">${!custom&&pos.startsWith('top-')?btn:''}<span class="eyebrow">RESET INFORMÁTICA / DESTAQUES</span><h1>${esc(s.title)}</h1><p>${esc(s.description)}</p>${!custom&&pos.startsWith('below-')?btn:''}</div>${s.image?`<picture>${s.imageMobile?`<source media="(max-width:720px)" srcset="${esc(media(s.imageMobile))}">`:''}<img class="banner-image" src="${esc(media(s.image))}" alt="${esc(s.title||'')}" draggable="false"></picture>`:'<div class="banner-decoration" aria-hidden="true"></div>'}${custom&&btn?`<div class="free-cta-area"><div class="free-cta" style="--x:${pct(s.buttonX)}%;--y:${pct(s.buttonY)}%${hasM?`;--xm:${pct(s.buttonXMobile)}%;--ym:${pct(s.buttonYMobile)}%`:''}">${btn}</div></div>`:pos.startsWith('bottom-')?btn:''}</article>`;})();
}

function initBanners(slides,navigate){
  const track=$('bannerTrack'),shell=track.closest('.banner-shell'),n=slides.length;
  if(!n){shell.hidden=true;return;}
  track.innerHTML=`<div class="banner-strip">${(n>1?[slides[n-1],...slides,slides[0]]:slides).map(bannerMarkup).join('')}</div>`;
  const strip=track.firstElementChild, cards=[...strip.children];let index=n>1?1:0,drag=null,busy=false,timer=0,suppressUntil=0;
  const dots=document.createElement('div');
  dots.className='banner-pagination';dots.setAttribute('role','group');dots.setAttribute('aria-label','Posição dos destaques');
  const indicators=slides.map((_,i)=>{const dot=document.createElement('span');dot.className='banner-indicator';dot.setAttribute('aria-label',`Slide ${i+1} de ${n}`);dots.append(dot);return dot;});
  if(n>1)shell.append(dots);
  function updateDots(){const current=n>1?(index-1+n)%n:0;indicators.forEach((dot,i)=>{dot.classList.toggle('is-current',i===current);if(i===current)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');});}
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(dx=0,animate=false){updateDots();strip.style.transition=animate&&!reduced()?'transform 360ms cubic-bezier(.22,.8,.25,1)':'none';strip.style.transform=`translate3d(calc(${-index*100}% + ${dx}px),0,0)`;}
  function accessibility(){cards.forEach((c,i)=>{const active=i===index;c.inert=!active;c.setAttribute('aria-hidden',String(!active));});}
  function settle(){clearTimeout(timer);if(n>1){if(index===0)index=n;else if(index===n+1)index=1;}paint();busy=false;accessibility();}
  function go(step){if(busy||n<2)return;index+=step;busy=true;paint(0,true);if(reduced())settle();else timer=setTimeout(settle,400);}
  strip.addEventListener('transitionend',e=>{if(e.target===strip&&e.propertyName==='transform'&&busy)settle();});
  paint();accessibility();if(n<2)track.classList.add('single-slide');
  track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(e.key==='ArrowRight'?1:-1);}});
  track.addEventListener('pointerdown',e=>{if(n<2||busy||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),dx:0,active:false};suppressUntil=0;});
  track.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.active){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;drag.active=true;track.setPointerCapture(e.pointerId);track.classList.add('dragging');}e.preventDefault();drag.dx=Math.max(-track.clientWidth,Math.min(track.clientWidth,dx));paint(drag.dx);});
  function end(e,cancel=false){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;track.classList.remove('dragging');if(!d.active)return;suppressUntil=performance.now()+400;const threshold=Math.min(90,track.clientWidth*.18);const flick=Math.abs(d.dx)>24&&Math.abs(d.dx)/Math.max(1,performance.now()-d.t)>.35;go(!cancel&&(Math.abs(d.dx)>threshold||flick)?(d.dx<0?1:-1):0);}
  window.addEventListener('pointerup',e=>end(e));window.addEventListener('pointercancel',e=>end(e,true));track.addEventListener('dragstart',e=>e.preventDefault());
  track.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopPropagation();return;}const a=e.target.closest('a');if(a&&['#catalogo','#ofertas','#favoritos'].includes(a.getAttribute('href'))){e.preventDefault();navigate({'#catalogo':'','#ofertas':'promo','#favoritos':'favorites'}[a.getAttribute('href')]);$('catalogo').scrollIntoView();}},true);
}

// V21 — efeitos da vitrine: progresso de rolagem, cabeçalho compacto e entrada dos cards.
(()=>{
  if(!document.body.classList.contains('fx'))return;
  const root=document.documentElement,bar=document.querySelector('.scroll-progress');
  let ticking=false;
  function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(()=>{const max=root.scrollHeight-innerHeight;bar?.style.setProperty('--p',max>0?(scrollY/max).toFixed(4):0);document.body.classList.toggle('is-scrolled',scrollY>40);ticking=false;});}
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  setTimeout(()=>root.classList.remove("intro-on"),3500); /* V26.7: abertura ~3,4 s */
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced||!('IntersectionObserver' in window))return;
  const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}},{rootMargin:'0px 0px -8% 0px'});
  function watch(){let i=0;document.querySelectorAll('.product-card:not(.reveal),.section-head:not(.reveal),.footer-giant:not(.reveal)').forEach(el=>{el.classList.add('reveal');el.style.setProperty('--d',(el.classList.contains('product-card')?(i++%4)*40:0)+'ms');io.observe(el);});}
  const grid=document.getElementById('grid');if(grid)new MutationObserver(watch).observe(grid,{childList:true});watch();
})();

// V21 — botão flutuante do WhatsApp, com o mesmo link do "Fale conosco".
(()=>{const wa=document.getElementById('waFloat'),c=document.getElementById('contact');if(!wa||!c)return;const sync=()=>{if(c.href&&!c.hidden){wa.href=c.href;wa.hidden=false;}};sync();new MutationObserver(sync).observe(c,{attributes:true});})();

// V25 — princípios de interação: card que expande no lugar, troca de ícone com desfoque,
// efeito elástico, revelação em cortina, atalhos e respostas em até 400 ms.
// Tudo com "var"/funções porque a vitrine chama render() antes de este trecho ser lido.
var openId; /* V26.6: sem "=null" — no link direto o produto abre antes desta linha rodar */
function v25AfterRender(){const c=openId&&$('grid')?.querySelector('.product-card.is-open');if(c)v25Row(c);v26Lock();}
function v25Motion(){return !matchMedia('(prefers-reduced-motion: reduce)').matches;}
function v25Full(p,i=0){const s=p.photos?.[i];return media(s);}
function v25Icon(el){if(!el||!v25Motion())return;el.classList.remove('v25-swap');void el.offsetWidth;el.classList.add('v25-swap');}
function v25Curtain(el){if(!el||!v25Motion())return;el.classList.remove('v25-curtain');void el.offsetWidth;el.classList.add('v25-curtain');}
function openInner(p){
  const photos=p.photos?.length?p.photos:[null];
  const meta=[p.condition,p.warranty].filter(v=>v&&String(v).trim());
  return `<div class="xp" role="region" aria-label="${esc(p.name)}">
  <div class="xp-media"><div class="xp-stage">
    <div class="xp-track" tabindex="0" role="group" aria-roledescription="carrossel" aria-label="Fotos de ${esc(p.name)}${photos.length>1?' (deslize para o lado)':''}">${photos.map((s,i)=>`<button type="button" class="photo-zoom xp-photo xp-slide" data-slide="${i}" aria-label="Ampliar foto ${i+1} de ${photos.length}"><img class="xp-main${i?'':' v25-curtain'}" src="${v25Full(p,i)}" alt="${i?'':esc(p.name)}"${i?' loading="lazy"':''} decoding="async" draggable="false"></button>`).join('')}</div>
    <span class="zoom-hint" aria-hidden="true">⌕ Ampliar</span>
    ${photos.length>1?`<span class="xp-count" aria-live="polite">1 / ${photos.length}</span><span class="xp-swipe-hint" aria-hidden="true">deslize ⟷</span>`:''}
  </div>
  ${photos.length>1?`<div class="xp-thumbs" role="group" aria-label="Fotos">${photos.map((s,i)=>`<button type="button" class="xp-thumb${i?'':' is-current'}" data-photo="${i}" aria-label="Foto ${i+1} de ${photos.length}"><img loading="lazy" decoding="async" src="${media(s)}" alt=""></button>`).join('')}</div>`:''}</div>
  <div class="xp-info">
    <div class="xp-top"><div class="product-badges"><span class="badge">${esc(p.category||'Produtos')}</span>${offer(p)?'<span class="badge offer-badge">Oferta</span>':''}${p.status==='reservado'?'<span class="badge">Reservado</span>':''}</div><div class="xp-tools">${favButton(p)}<button type="button" class="xp-close" aria-label="Fechar detalhes"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div></div>
    <h3>${esc(p.name)}</h3><small>${esc([p.brand,p.sku].filter(Boolean).join(' · '))}</small>
    <div class="price">${offer(p)?`<small><s>${money(p.price)}</s></small> `:''}${money(offer(p)?p.promo:p.price)}</div>
    ${meta.length?`<p class="xp-meta">${meta.map(esc).join(' · ')}</p>`:''}
    <div class="xp-cta"><button type="button" class="xp-close xp-close-cta" aria-label="Fechar produto"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>${catalog.whatsapp?`<a class="btn xp-wa" href="${esc(wa(p))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z"/></svg>Tenho interesse</a>`:'<button type="button" disabled title="Contato ainda não configurado">Tenho interesse</button>'}</div>
    ${v26Tidy(p.description,1)?`<p class="xp-desc">${esc(v26Tidy(p.description,1))}</p>`:''}
    ${v26Tidy(p.specs)?`<div class="xp-specs"><span class="overline">ESPECIFICAÇÕES</span><p>${esc(v26Tidy(p.specs))}</p></div>`:''}
  </div></div>`;
}
function v25Prefetch(p){if(!p||p._pf)return;p._pf=1;const i=new Image();i.decoding='async';i.src=v25Full(p);}
function bindCard(card,p){
  if(!p)return;
  card.onclick=e=>{if(card.classList.contains('is-open')||e.target.closest('a,.favorite-toggle'))return;expand(p);};
  card.onkeydown=e=>{if(e.key==='Escape'&&card.classList.contains('is-open')){e.preventDefault();expand(p);card.querySelector('.card-open')?.focus();}};
  for(const ev of ['pointerenter','touchstart','focusin'])card.addEventListener(ev,()=>v25Prefetch(p),{once:true,passive:true});
  const fav=card.querySelector('.favorite-toggle');if(fav)fav.onclick=e=>{e.stopPropagation();toggleFavorite(p);};
  if(!card.classList.contains('is-open'))return;
  card.querySelectorAll('.xp-close').forEach(b=>b.onclick=e=>{e.stopPropagation();expand(p);});
  v26Carousel(card,p);
}
// V26.3 — fotos do produto aberto em carrossel: deslizar o dedo para o lado, arrastar com o mouse,
// setas na tela ou do teclado. Na área da foto o gesto não mexe a página para cima/baixo.
function v26Carousel(card,p){
  const track=card.querySelector('.xp-track');if(!track)return;
  const slides=[...track.querySelectorAll('.xp-slide')],last=slides.length-1;
  const prev=card.querySelector('.xp-prev'),next=card.querySelector('.xp-next'),count=card.querySelector('.xp-count');
  const cur=()=>Math.max(0,Math.min(last,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));
  const go=i=>{i=Math.max(0,Math.min(last,i));track.scrollTo({left:i*track.clientWidth,behavior:v25Motion()?'smooth':'instant'});};
  let shown=0;const sync=()=>{const i=cur();if(i===shown&&count?.textContent.startsWith(i+1+' '))return;shown=i;card.querySelectorAll('[data-photo]').forEach(x=>x.classList.toggle('is-current',+x.dataset.photo===i));if(count)count.textContent=`${i+1} / ${slides.length}`;const th=card.querySelector('.xp-thumbs'),tb=th?.querySelector('.is-current');if(th&&tb){th.scrollTo({left:Math.max(0,tb.offsetLeft-(th.clientWidth-tb.offsetWidth)/2),behavior:v25Motion()?'smooth':'instant'});}if(prev)prev.disabled=i===0;if(next)next.disabled=i===last;};
  let raf=0;track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(sync);},{passive:true});
  if(prev)prev.onclick=e=>{e.stopPropagation();go(cur()-1);};
  if(next)next.onclick=e=>{e.stopPropagation();go(cur()+1);};
  card.querySelectorAll('[data-photo]').forEach(b=>b.onclick=e=>{e.stopPropagation();go(+b.dataset.photo);});
  track._go=go;track._cur=cur;
  // Primeira vez na visita: a foto "espia" a próxima para mostrar que dá para deslizar.
  try{if(last>0&&v25Motion()&&!sessionStorage.getItem('v26-swipe')){sessionStorage.setItem('v26-swipe','1');card.querySelector('.xp-stage')?.classList.add('v26-hint');track.classList.add('v26-peek');setTimeout(()=>{track.classList.remove('v26-peek');card.querySelector('.xp-stage')?.classList.remove('v26-hint');},2600);}}catch{}
  track.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur()+1);}else if(e.key==='ArrowLeft'){e.preventDefault();go(cur()-1);}};
  // Arrastar com o mouse (no toque o próprio navegador desliza com encaixe).
  let drag=null,moved=false;
  track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||last<1)return;drag={x:e.clientX,left:track.scrollLeft,i:cur()};moved=false;});
  track.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(!moved&&Math.abs(dx)>6){moved=true;track.setPointerCapture(e.pointerId);track.classList.add('is-dragging');}if(moved)track.scrollLeft=drag.left-dx;});
  const end=e=>{if(!drag)return;const dx=e.clientX-drag.x,d=drag;drag=null;track.classList.remove('is-dragging');if(moved)go(Math.abs(dx)>track.clientWidth*.15?d.i+(dx<0?1:-1):d.i);};
  track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);
  slides.forEach(b=>b.onclick=e=>{e.stopPropagation();if(moved){moved=false;return;}openZoom(b.querySelector('img').src,p.name);});
}
// V26.3 — com o produto aberto, a página de trás não rola; o card ocupa a tela abaixo do menu.
function v26Lock(){
  const r=document.documentElement;
  r.style.setProperty('--v26-hdr',(document.querySelector('body>header')?.offsetHeight||0)+'px');
  // V26.4: a página rola normalmente com o produto aberto (pedido do dono); sem trava.
  const on=false;
  if(on===r.classList.contains('v26-lock'))return;
  if(on)r.style.setProperty('--v26-sb',Math.max(0,innerWidth-r.clientWidth)+'px');
  r.classList.toggle('v26-lock',on);
}
addEventListener('resize',()=>{if(document.documentElement.classList.contains('v26-lock'))v26Lock();},{passive:true});
// V26.4 — setas do teclado trocam a foto do produto aberto (sem precisar focar a foto).
addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;if(e.target.closest?.('input,textarea,select,[contenteditable],.xp-track')||document.querySelector('dialog[open]'))return;const t=document.querySelector('#grid .product-card.is-open .xp-track');if(!t?._go)return;e.preventDefault();t._go(t._cur()+(e.key==='ArrowRight'?1:-1));});
// V26.4 — ao fechar o produto, a lista volta para onde o cliente estava.
var v26Y;
function v25HeaderH(){return (document.querySelector('body>header')?.offsetHeight||0)+12;}
function v25ScrollTo(card,smooth){const top=card.getBoundingClientRect().top,h=v25HeaderH();if(Math.abs(top-h)>2)scrollTo({top:scrollY+top-h,behavior:smooth&&v25Motion()?'smooth':'instant'});}
// O card aberto ocupa a linha inteira onde foi clicado (não pula para baixo).
function v25Row(card){const grid=$('grid');if(!card||!grid)return;card.style.gridRow='';const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length||1;const idx=[...grid.children].indexOf(card);card.style.gridRow=String(Math.floor(idx/cols)+1);}
addEventListener('resize',()=>{if(openId)v25Row($('grid')?.querySelector('.product-card.is-open'));},{passive:true});
// Clique no card: ele cresce no lugar (sem trocar de tela). Clique de novo / × / Esc: volta.
function expand(p,{animate=true,instant=false,fromHistory=false}={}){
  const grid=$('grid');if(!p||!grid)return;
  // V26.6: abrir/fechar passa pelo histórico — o botão voltar fecha o produto em vez de sair do site.
  if(!fromHistory){
    if(openId===p.id){if(history.state?.v26==='product'){history.back();return;}v26Replace(null);}
    else if(openId)v26Replace(p); // trocar de produto não empilha
    else v26Push(p);
  }
  if(!openId)v26Y=scrollY;
  const target=grid.querySelector(`[data-product="${CSS.escape(p.id)}"]`);
  const update=()=>{
    const prev=openId&&grid.querySelector(`[data-product="${CSS.escape(openId)}"]`);
    if(prev){const pp=catalog.products.find(x=>x.id===openId);prev.classList.remove('is-open');prev.style.gridRow='';prev.innerHTML=cardInner(pp);bindCard(prev,pp);}
    openId=openId===p.id?null:p.id;
    grid.classList.toggle('has-open',!!openId);
    if(openId&&target){v25Row(target);target.classList.add('is-open');target.innerHTML=openInner(p);bindCard(target,p);}v26Lock();if(!openId&&v26Y!=null){const y=v26Y;v26Y=null;scrollTo({top:y,behavior:'instant'});}
  };
  const opening=openId!==p.id;
  if(instant||!animate||!v25Motion()||!document.startViewTransition){update();if(opening&&target)(instant?requestAnimationFrame:f=>f())(()=>v25ScrollTo(target,false));return;}
  // Se o card está cortado pelo topo, alinha antes; a animação acontece no lugar.
  if(target&&target.getBoundingClientRect().top<v25HeaderH()-12)scrollTo({top:scrollY+target.getBoundingClientRect().top-v25HeaderH(),behavior:'instant'});
  // View Transitions: o navegador anima posição e tamanho de cada card (GPU), sem bibliotecas.
  const vis=[...grid.querySelectorAll('.product-card')].filter(c=>{const r=c.getBoundingClientRect();return r.bottom>-100&&r.top<innerHeight+100;});
  vis.forEach((c,i)=>c.style.viewTransitionName='v25c'+i);if(target&&!vis.includes(target))target.style.viewTransitionName='v25cx';
  const head=document.querySelector('body>header');if(head)head.style.viewTransitionName='v25h';
  document.documentElement.classList.add('v25-vt');
  const vt=document.startViewTransition(update);
  const done=()=>{document.documentElement.classList.remove('v25-vt');grid.querySelectorAll('.product-card').forEach(c=>c.style.viewTransitionName='');if(head)head.style.viewTransitionName='';if(opening&&target?.isConnected)v25ScrollTo(target,true);};
  vt.finished.then(done,done);
}
// Favorito: troca o ícone com desfoque + estica e volta, sem redesenhar a vitrine.
function v25SyncFavorite(p){
  const on=favorite(p);
  document.querySelectorAll(`.favorite-toggle[data-fav="${CSS.escape(p.id)}"]`).forEach(b=>{b.classList.toggle('is-favorite',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Remover dos':'Adicionar aos')+' favoritos');b.querySelector('svg')?.setAttribute('fill',on?'currentColor':'none');v25Icon(b);});
  const n=$('favCount');n.textContent=catalog.products.filter(favorite).length;v25Icon(n);
}
(()=>{
  // Abertura (só desktop): qualquer toque, tecla ou rolagem encerra na hora.
  const root=document.documentElement;
  if(root.classList.contains('intro-on')){const skip=()=>root.classList.remove('intro-on');for(const ev of ['pointerdown','keydown','wheel','touchstart'])addEventListener(ev,skip,{once:true,passive:true});}
  // Uso frequente abre na hora: depois que o cliente busca/filtra, os cards aparecem sem animação.
  for(const id of ['search','category','filter','sort'])$(id)?.addEventListener('input',()=>document.body.classList.add('v25-instant'));
  for(const id of ['productsNav','offersNav','favoritesNav','footerProducts','footerOffers','footerFavorites'])$(id)?.addEventListener('click',()=>document.body.classList.add('v25-instant'));
  // Atalho: "/" vai direto para a busca (desktop).
  addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.closest?.('input,textarea,select,[contenteditable]')){e.preventDefault();$('search')?.focus();}});
})();

// ===== V26.6 — botão voltar (celular e navegador) =====
// Abrir produto cria uma entrada no histórico (?produto=SKU, link compartilhável); voltar fecha o produto.
// "Ampliar" cria outra; voltar fecha o zoom e mantém o produto. Trocar foto ou trocar de produto não empilha.
var v26DirectHref,v26DirectId;
function v26StoreURL(){const u=new URL(location.href);u.searchParams.delete('produto');if(u.pathname.startsWith('/produto/'))u.pathname='/';u.hash='';return u.pathname+u.search;}
function v26ProductURL(p){if(v26DirectHref&&String(p.id)===v26DirectId)return v26DirectHref;if(!p.sku)return location.href;const u=new URL(v26StoreURL(),location.origin);u.searchParams.set('produto',p.sku);return u.pathname+u.search;}
function v26Push(p){try{history.pushState({v26:'product',id:p.id},'',v26ProductURL(p));}catch{}}
function v26Replace(p){try{if(p)history.replaceState({v26:'product',id:p.id},'',v26ProductURL(p));else if(history.state?.v26!=='store'||new URL(location.href).searchParams.has('produto'))history.replaceState({v26:'store'},'',v26StoreURL());}catch{}}
function v26PushZoom(){try{if(history.state?.v26!=='zoom')history.pushState({v26:'zoom',id:openId},'',location.href);}catch{}}
// Entrou direto pelo link do produto: por baixo fica a loja, então voltar mostra a loja (não sai do site).
function v26FromLink(p,direct){try{if(direct){v26DirectHref=location.pathname+location.search;v26DirectId=String(p.id);}if(history.state?.v26==='product')return;/* recarregou a página: não empilha de novo */history.replaceState({v26:'store'},'',v26StoreURL());history.pushState({v26:'product',id:p.id},'',direct?v26DirectHref:v26ProductURL(p));}catch{}}
try{history.scrollRestoration='manual';if(!history.state?.v26&&!new URL(location.href).searchParams.has('produto')&&!document.querySelector('meta[name=status-product-id]'))history.replaceState({v26:'store'},'',location.href);}catch{}
addEventListener('popstate',e=>{
  const s=e.state||{};
  if(zoomDialog.open&&s.v26!=='zoom')zoomDialog.close();
  const want=(s.v26==='product'||s.v26==='zoom')?s.id:null;
  if((want??null)===(openId??null))return;
  if(want==null){const cur=catalog.products.find(x=>x.id===openId);if(cur)expand(cur,{fromHistory:true});return;}
  const p=catalog.products.find(x=>x.id===want);if(p)expand(p,{fromHistory:true});
});
