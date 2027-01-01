import {$,$$,esc,t,translated,money,number,date,tenant,base,api,controls,getCart,saveCart,localGet,localSet,favKey,toast,icon} from './common.js?v=2.6';
import {uiIcon,hydrateIcons,enhanceSelects,closePickers,cancellationControls,orderCancelNotice} from './ui.js?v=2.6';
let state=null,category='all',cart=getCart(),favs=localGet(favKey,[]),activeDialog='',orderTimer=null,guestPromise=null;
const dialog=$('#dialog'), body=$('#dialogBody'), grid=$('#productGrid');
function openDialog(kind,title,html){closePickers();activeDialog=kind;$('#dialogTitle').textContent=title;body.innerHTML=html;if(!dialog.open)dialog.showModal();enhanceSelects(body)}
$('#closeDialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{activeDialog='';closePickers();clearInterval(orderTimer)});
const normalize=v=>String(v||'').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[\u200c\u200d]/g,' ').replace(/\s+/g,' ').trim();
const product=id=>state?.products.find(p=>p.id===id);
const categoryFor=p=>state.categories.find(c=>c.id===p.categoryId);
const priceFor=(p,choices={})=>p.salePrice+p.options.reduce((total,g)=>total+(g.choices.find(c=>c.id===choices[g.id])?.price||0),0);
function count(){const n=cart.reduce((s,i)=>s+i.quantity,0);$('#cartCount').textContent=number(n);$('#mobileCount').textContent=n?number(n):''}
function card(p,offer=false){
 const title=translated(p.title),img=p.image,hasImage=/^\/ronagh-demo\/(media|assets\/products)\//.test(img);const fav=favs.includes(p.id);
 return '<article class="product-card'+(offer?' offer-card':'')+'"><div class="product-visual'+(hasImage?' photo':'')+'">'+(hasImage?'<img loading="lazy" decoding="async" src="'+esc(img)+'" alt="'+esc(title)+'">':uiIcon(categoryFor(p)?.icon||'box'))+(p.discount?'<span class="badge">'+number(p.discount)+'% '+esc(t('discount'))+'</span>':'')+'<button class="favorite '+(fav?'selected':'')+'" data-fav="'+esc(p.id)+'" aria-label="'+esc(t('favorites'))+'" aria-pressed="'+fav+'">'+uiIcon(fav?'heartFill':'heart')+'</button></div><div class="product-info"><small class="muted">'+esc(translated(categoryFor(p)?.title))+'</small><h3>'+esc(title)+'</h3><p>'+esc(translated(p.description))+'</p><div class="product-footer"><div>'+ (p.discount?'<del>'+money(p.price)+'</del>':'')+'<strong>'+money(p.salePrice)+'</strong></div><button class="primary small" data-add="'+esc(p.id)+'" '+(!p.available||!state.settings.acceptOrders?'disabled':'')+'>'+(!p.available?t('unavailable'):t('add')+' '+uiIcon('plus'))+'</button></div></div></article>';
}
// The footer reads the same live tenant settings as the header and never invents contact information.
function renderFooter(settings){
 const name=settings.name||tenant.name||'Ronagh',logo=settings.logo;
 $('#footerName').textContent=name;
 $('#footerTagline').textContent=t(tenant.type==='cafe'?'cafeHero':'restHero');
 $('.footer-mark').innerHTML=logo?'<img class="brand-logo" src="'+esc(logo)+'" alt="">':uiIcon(tenant.type==='cafe'?'coffee':'brand');
 $('#footerCopyright').textContent='© '+number(new Date().getFullYear())+' '+name;
 const status=$('#footerStatus');status.hidden=typeof settings.acceptOrders!=='boolean';
 status.classList.toggle('is-closed',settings.acceptOrders===false);
 $('#footerStatusText').textContent=t(settings.acceptOrders?'orderingOpen':'orderingClosed');
 const phone=String(settings.phone||'').trim(),address=String(settings.address||'').trim(),hours=settings.openingTime&&settings.closingTime?settings.openingTime+' – '+settings.closingTime:'';
 const phoneLink=$('#footerPhone');
 // Only form a dialable tel: URI from digits and a possible leading +; Persian and Arabic numerals are supported.
 const dial=phone.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[\s().-]/g,'');
 phoneLink.textContent=phone;phoneLink.removeAttribute('href');
 if(/^\+?[0-9]{3,30}$/.test(dial))phoneLink.href='tel:'+dial;
 $('#footerAddress').textContent=address;$('#footerHours').textContent=hours;
 $('#footerPhoneRow').hidden=!phone;$('#footerAddressRow').hidden=!address;$('#footerHoursRow').hidden=!hours;
 $('#footerNoContact').hidden=!!(phone||address||hours);
}
function render(){
 $('#profileButton').setAttribute('aria-label',t('account'));$('#profileButton').title=t('account');$('#profileButton').setAttribute('aria-haspopup','dialog');
 $('#venueName').textContent=state?.settings.name||tenant.name;$('#heroTitle').textContent=t(tenant.type==='cafe'?'cafeHero':'restHero');
 count();if(!state){renderFooter({name:tenant.name});return;}
 const mark=$('.brand-mark');if(state.settings.logo){mark.innerHTML='<img class="brand-logo" src="'+esc(state.settings.logo)+'" alt="">'}else mark.innerHTML=uiIcon(tenant.type==='cafe'?'coffee':'brand');
 $('#venueInfo').textContent=[state.settings.openingTime&&state.settings.closingTime?t('hours')+' '+state.settings.openingTime+' – '+state.settings.closingTime:'',state.settings.address].filter(Boolean).join(' · ');
 $('#closedNotice').hidden=state.settings.acceptOrders;
 renderFooter(state.settings);
 $('#categories').innerHTML=[{id:'all',title:t('all'),icon:'list'},...state.categories].map(c=>'<button class="category '+(category===c.id?'active':'')+'" data-category="'+esc(c.id)+'" aria-pressed="'+(category===c.id)+'">'+uiIcon(c.icon||'list')+'<span>'+esc(translated(c.title))+'</span></button>').join('');
 const query=normalize($('#searchInput').value),max=$('#maxPrice').value;
 let items=state.products.filter(p=>{const c=categoryFor(p);const text=Object.values(p.title).concat(Object.values(p.description),Object.values(c?.title||{})).map(normalize).join(' ');return (category==='all'||category===p.categoryId)&&(!query||query.split(' ').every(q=>text.includes(q)))&&(!$('#availableOnly').checked||p.available)&&(!$('#discountOnly').checked||p.discount>0)&&(!max||p.salePrice<=Number(max))});
 if($('#sort').value!=='normal')items.sort((a,b)=>$('#sort').value==='low'?a.salePrice-b.salePrice:b.salePrice-a.salePrice);
 grid.innerHTML=items.map(p=>card(p)).join('');$('#empty').hidden=items.length>0;$('#resultsCount').textContent=number(items.length)+' '+t('count');
 const offers=state.products.filter(p=>p.discount>0&&p.available);const filtering=category!=='all'||query||$('#availableOnly').checked||$('#discountOnly').checked||max||$('#sort').value!=='normal';$('#offers').hidden=!offers.length||!!filtering;$('#offerGrid').innerHTML=offers.map(p=>card(p,true)).join('');
 renderHero(offers);$('#footerOfferLink').hidden=!offers.length;enhanceSelects(document);
}
let heroOffers=[],heroIndex=0,heroSignature='',heroPaused=matchMedia('(prefers-reduced-motion: reduce)').matches,heroHover=false;
function renderHero(offers){
 const id=heroOffers[heroIndex]?.id;
 heroOffers=offers;heroIndex=Math.max(0,offers.findIndex(p=>p.id===id));
 const signature=JSON.stringify(offers.map(p=>[p.id,p.discount,p.salePrice,p.price,p.image,translated(p.title),p.available,categoryFor(p)?.icon]))+document.documentElement.lang+state.settings.acceptOrders;
 if(signature!==heroSignature){heroSignature=signature;paintHero()}
}
function paintHero(){
 const p=heroOffers[heroIndex],feature=$('#heroFeature');feature.hidden=!p;feature.setAttribute('aria-label',t('offers'));if(!p){$('#heroSlide').replaceChildren();return}
 const hasPhoto=/^\/ronagh-demo\/(media|assets\/products)\//.test(p.image);
 $('#heroSlide').classList.toggle('has-photo',hasPhoto);
 $('#heroSlide').innerHTML='<div class="hero-photo" aria-hidden="true">'+(hasPhoto?'<img decoding="async" src="'+esc(p.image)+'" alt="">':uiIcon(categoryFor(p)?.icon||'box'))+'</div><div class="hero-copy"><span class="hero-discount">'+uiIcon('discount')+' '+esc(t('offers'))+' · '+number(p.discount)+'%</span><h2>'+esc(translated(p.title))+'</h2><div class="hero-price"><del>'+money(p.price)+'</del><strong>'+money(p.salePrice)+'</strong></div><button type="button" class="primary small hero-add" data-add="'+esc(p.id)+'" '+(!state.settings.acceptOrders?'disabled':'')+'>'+uiIcon('plus')+esc(t('add'))+'</button></div>';
 $('#heroControls').hidden=heroOffers.length<2;
 const dots=$('#heroDots');if(dots.children.length!==heroOffers.length){dots.innerHTML=heroOffers.map((v,i)=>'<button type="button" class="hero-dot" data-slide="'+i+'"></button>').join('')}
 [...dots.children].forEach((b,i)=>{b.setAttribute('aria-current',String(i===heroIndex));b.setAttribute('aria-label',translated(heroOffers[i].title));b.title=translated(heroOffers[i].title)});
 for(const [id,label] of [['heroPrev','previous'],['heroNext','next'],['heroPause',heroPaused?'play':'pause']]){$('#'+id).setAttribute('aria-label',t(label));$('#'+id).title=t(label)}
 $('#heroPause').innerHTML=uiIcon(heroPaused?'play':'pause');$('#heroPause').setAttribute('aria-pressed',String(heroPaused));
}
function moveHero(delta){if(heroOffers.length>1){heroIndex=(heroIndex+delta+heroOffers.length)%heroOffers.length;paintHero()}}
$('#heroPrev').onclick=()=>moveHero(-1);$('#heroNext').onclick=()=>moveHero(1);$('#heroPause').onclick=()=>{heroPaused=!heroPaused;paintHero()};
$('#heroDots').onclick=e=>{const b=e.target.closest('[data-slide]');if(b){heroIndex=Number(b.dataset.slide);paintHero()}};
$('#heroFeature').addEventListener('mouseenter',()=>heroHover=true);$('#heroFeature').addEventListener('mouseleave',()=>heroHover=false);
let touchX=null;$('#heroSlide').addEventListener('touchstart',e=>touchX=e.changedTouches[0].clientX,{passive:true});$('#heroSlide').addEventListener('touchend',e=>{if(touchX!==null){const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>50)moveHero((dx>0?1:-1)*(document.documentElement.dir==='rtl'?1:-1))}touchX=null},{passive:true});
setInterval(()=>{if(!document.hidden&&!heroPaused&&!heroHover&&!$('#heroFeature').contains(document.activeElement))moveHero(1)},4500);
function add(p,choices={}){if(!p.available||!state.settings.acceptOrders)return;const key=p.id+JSON.stringify(choices);const old=cart.find(i=>i.key===key);if(old&&old.quantity>=50)return toast(t('error'));if(old)old.quantity++;else cart.push({key,productId:p.id,selections:choices,quantity:1});saveCart(cart);count();toast(t('cart')+' + '+translated(p.title))}
function showProduct(p){if(!p.options.length){add(p);return}openDialog('product',translated(p.title),'<form id="optionsForm"><p>'+esc(translated(p.description))+'</p>'+p.options.map(g=>'<label class="field">'+esc(translated(g.title))+'<select name="'+esc(g.id)+'">'+g.choices.map(c=>'<option value="'+esc(c.id)+'">'+esc(translated(c.title))+(c.price?' + '+money(c.price):'')+'</option>').join('')+'</select></label>').join('')+'<button class="primary full" type="submit">'+esc(t('add'))+'</button></form>');$('#optionsForm').onsubmit=e=>{e.preventDefault();add(p,Object.fromEntries(new FormData(e.target)));dialog.close()}}
function showCart(){
 const entries=cart.map(i=>({i,p:product(i.productId)}));const total=entries.reduce((s,{i,p})=>s+(p?priceFor(p,i.selections)*i.quantity:0),0);
 openDialog('cart',t('cart'),entries.length?'<div class="cart-items">'+entries.map(({i,p},index)=>'<div class="cart-row"><img src="'+esc(p?.image||'/ronagh-demo/assets/icons/box-svgrepo-com.svg')+'" alt=""><div><strong>'+esc(p?translated(p.title):t('unavailable'))+'</strong><small>'+ (p?money(priceFor(p,i.selections)):'')+'</small><small>'+ (p?p.options.map(g=>esc(translated(g.choices.find(c=>c.id===i.selections[g.id])?.title))).join(' · '):'')+'</small></div><div class="quantity"><button data-qty="'+index+'" data-delta="-1" aria-label="−">'+uiIcon('minus')+'</button><b>'+number(i.quantity)+'</b><button data-qty="'+index+'" data-delta="1" aria-label="+">'+uiIcon('plus')+'</button></div><button class="quiet" data-remove="'+index+'" aria-label="'+esc(t('remove'))+'">'+uiIcon('trash')+'</button></div>').join('')+'</div><div class="summary"><span>'+esc(t('total'))+'</span><strong>'+money(total)+'</strong></div><a class="primary full" href="'+base+'/payment">'+esc(t('checkout'))+'</a>':'<p class="empty">'+esc(t('cartEmpty'))+'</p>')
}
function showFavorites(){openDialog('favorites',t('favorites'),favs.filter(id=>product(id)).length?'<div class="product-grid dialog-products">'+favs.filter(id=>product(id)).map(id=>card(product(id))).join('')+'</div>':'<p class="empty">'+esc(t('noFav'))+'</p>')}
async function guest(){if(!guestPromise)guestPromise=api('profile').catch(e=>{guestPromise=null;throw e});return guestPromise}
// Account access is calculated by the server for this tenant. Public customers
// stay guests; owner credentials are never saved in localStorage or inferred from profile data.
const tableCode=new URLSearchParams(location.search).get('table');if(tableCode&&/^[A-Za-z0-9_-]{1,30}$/.test(tableCode))localSet('rn-table:'+base,{table:tableCode,expires:Date.now()+2*3600000});
let accountRequest=0;
const currentAccount=ticket=>activeDialog==='profile'&&ticket===accountRequest&&dialog.open;
const isOwner=status=>status?.authenticated===true&&status.role==='owner'&&status.dashboardUrl==='/ronagh-demo/admin'+base.slice('/ronagh-demo'.length);
let ownerStatus=null,ownerStatusRequest=0,ownerLeaving=false;
function renderOwnerAccess(){
 const area=$('#ownerAccess'),owner=isOwner(ownerStatus);
 area.hidden=!owner;
 if(!owner){area.replaceChildren();return}
 area.innerHTML='<div class="owner-access-info"><span class="owner-access-symbol">'+uiIcon('shield')+'</span><div><strong>'+esc(t('ownerRole'))+'</strong><span>'+esc(ownerStatus.name||tenant.name)+'</span></div></div><div class="owner-access-actions"><a class="primary owner-dashboard-link" id="ownerDashboardLink" href="'+esc(ownerStatus.dashboardUrl)+'">'+uiIcon('dashboard')+'<span>'+esc(t('ownerDashboard'))+'</span></a><button type="button" class="secondary owner-signout" id="ownerSignout">'+uiIcon('logout')+esc(t('ownerLogout'))+'</button></div>';
 $('#ownerSignout').onclick=()=>performOwnerLogout($('#ownerSignout'));
}
async function refreshOwnerAccess(){
 if(ownerLeaving)return;
 const ticket=++ownerStatusRequest;
 try{const status=await api('auth/status');if(ticket!==ownerStatusRequest||ownerLeaving)return;ownerStatus=isOwner(status)?status:null}
 catch{if(ticket!==ownerStatusRequest||ownerLeaving)return;ownerStatus=null}
 renderOwnerAccess();
}
async function performOwnerLogout(button,error){
 if(ownerLeaving)return;ownerLeaving=true;ownerStatusRequest++;button.disabled=true;if(error)accountError(error,'');
 try{
  await api('auth/logout',{});
  ownerStatus=null;renderOwnerAccess();toast(t('ownerSignedOut'));
  if(activeDialog==='profile')showProfile();
 }catch(err){
  if(error)accountError(error,err.message);else toast(err.message);
  button.disabled=false;
 }finally{ownerLeaving=false}
}
function accountIdentity(owner,verified,status){
 const label=owner?'ownerRole':verified?'customerRole':'account';
 return '<div class="account-identity'+(owner?' account-identity-owner':'')+'"><div class="account-symbol">'+uiIcon(owner?'shield':'user')+'</div><div><h3>'+esc(t(label))+'</h3><p>'+esc(owner?(status?.name||tenant.name):t('customerRoleText'))+'</p></div>'+(owner?'<span class="account-verified" title="'+esc(t('ownerVerified'))+'">'+uiIcon('check')+'</span>':'')+'</div>';
}
function accountManagement(status,checked){
 const owner=checked&&isOwner(status);
 if(owner)return accountIdentity(true,true,status)+'<section class="account-owner-panel"><p>'+esc(t('ownerVerified'))+'</p><a class="primary account-dashboard" id="accountDashboard" href="'+esc(status.dashboardUrl)+'">'+uiIcon('dashboard')+'<span>'+esc(t('ownerDashboard'))+'</span></a><button type="button" class="secondary account-logout" id="accountOwnerLogout">'+uiIcon('logout')+esc(t('ownerLogout'))+'</button><p class="error" id="accountOwnerError" role="alert" hidden></p></section>';
 return accountIdentity(false,checked,status);
}
function profileForm(p){
 return '<form id="profileForm" class="account-profile-form"><h3>'+esc(t('customerInfo'))+'</h3><label class="field">'+esc(t('name'))+'<input name="name" autocomplete="name" required maxlength="100" value="'+esc(p?.name||'')+'"></label><label class="field">'+esc(t('phone'))+'<input name="phone" type="tel" autocomplete="tel" required maxlength="30" value="'+esc(p?.phone||'')+'"></label><label class="field">'+esc(t('address'))+'<textarea name="address" autocomplete="street-address" maxlength="400">'+esc(p?.address||'')+'</textarea></label><p class="error" id="accountProfileError" role="alert" hidden></p><button class="primary full" type="submit">'+esc(t('save'))+'</button></form>';
}
function accountError(element,message){element.hidden=!message;element.textContent=message||''}
async function showProfile(){openDialog('profile',t('account'),accountIdentity(false,true,null)+'<p class="notice">نسخه نمایشی است. اطلاعات شخصی وارد یا ذخیره نمی‌شود. / Demo only; no personal information is collected.</p>')}
let orderLoading=false,cancelling=false,orderMessage='',orderError=false;
async function renderOrders(){
 if(orderLoading||cancelling||body.querySelector('.cancel-confirm:not([hidden])'))return;
 orderLoading=true;try{await guest();const {orders}=await api('orders');if(activeDialog!=='orders'||cancelling||body.querySelector('.cancel-confirm:not([hidden])'))return;
 body.innerHTML='<button class="secondary" id="refreshOrders">'+uiIcon('refresh')+esc(t('refresh'))+'</button>'+(orderMessage?'<p role="status" class="'+(orderError?'error':'notice')+'">'+esc(orderMessage)+'</p>':'')+(orders.length?orders.map(o=>'<article class="order-card"><div class="section-title"><strong>'+esc(t('code'))+': '+esc(o.code)+'</strong><span class="status status-'+esc(o.status)+'">'+esc(t(o.status))+'</span></div><p class="muted">'+esc(date(o.createdAt))+' · '+esc(t(o.fulfillment))+' · '+esc(t(o.paymentStatus))+'</p>'+o.items.map(i=>'<div class="line"><span>'+number(i.quantity)+' × '+esc(translated(i.title))+'</span><b>'+money(i.total)+'</b></div>').join('')+'<div class="summary"><span>'+esc(t('total'))+'</span><b>'+money(o.total)+'</b></div>'+cancellationControls(o)+orderCancelNotice(o)+'</article>').join(''):'<p class="empty">'+esc(t('noOrders'))+'</p>');$('#refreshOrders').onclick=renderOrders
 }catch(e){if(activeDialog==='orders')body.textContent=e.message}finally{orderLoading=false}
}
body.addEventListener('click',async e=>{
 const button=e.target.closest('[data-cancel-start],[data-cancel-dismiss],[data-cancel-confirm]');if(!button||cancelling)return;
 const section=button.closest('.cancel-controls'),confirmation=section.querySelector('.cancel-confirm'),start=section.querySelector('[data-cancel-start]');
 if(button.hasAttribute('data-cancel-start')){start.hidden=true;confirmation.hidden=false;confirmation.querySelector('[data-cancel-dismiss]').focus();return}
 if(button.hasAttribute('data-cancel-dismiss')){confirmation.hidden=true;start.hidden=false;start.focus();return}
 cancelling=true;section.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{await api('orders/cancel',{id:button.dataset.cancelConfirm});orderMessage=t('cancelledText');orderError=false;toast(orderMessage)}catch(err){orderMessage=err.message;orderError=true;toast(orderMessage)}finally{cancelling=false;confirmation.hidden=true;start.hidden=false;section.querySelectorAll('button').forEach(b=>b.disabled=false);if(activeDialog==='orders')renderOrders()}
});
function showOrders(){orderMessage='';orderError=false;openDialog('orders',t('orders'),'<p>'+esc(t('loading'))+'</p>');renderOrders();clearInterval(orderTimer);orderTimer=setInterval(renderOrders,10000)}
function showFeedback(){openDialog('feedback',t('feedback'),'<p class="notice">امکان ثبت بازخورد واقعی در این نسخه نمایشی غیرفعال است. / Feedback is disabled in this portfolio demo.</p>')}
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]'),f=e.target.closest('[data-fav]'),cat=e.target.closest('[data-category]'),q=e.target.closest('[data-qty]'),r=e.target.closest('[data-remove]');if(a){const p=product(a.dataset.add);if(p)showProduct(p)}if(f){const id=f.dataset.fav;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];localSet(favKey,favs);render();if(activeDialog==='favorites')showFavorites()}if(cat){category=cat.dataset.category;render()}if(q){const i=cart[Number(q.dataset.qty)];if(i){i.quantity=Math.max(0,Math.min(50,i.quantity+Number(q.dataset.delta)));cart=cart.filter(i=>i.quantity>0);saveCart(cart);count();showCart()}}if(r){cart.splice(Number(r.dataset.remove),1);saveCart(cart);count();showCart()}});
$('#searchForm').onsubmit=e=>{e.preventDefault();render()};for(const id of ['searchInput','maxPrice','availableOnly','discountOnly','sort'])$('#'+id).addEventListener('input',render);
$('#filterToggle').onclick=()=>{$('#filterPanel').hidden=!$('#filterPanel').hidden;$('#filterToggle').setAttribute('aria-expanded',!$('#filterPanel').hidden)};$('#resetFilters').onclick=()=>{$('#searchInput').value='';$('#maxPrice').value='';$('#availableOnly').checked=false;$('#discountOnly').checked=false;$('#sort').value='normal';category='all';render()};
$('#privacyButton').onclick=()=>openDialog('privacy',t('privacy'),'<p class="privacy-text">'+esc('این نسخه فقط برای نمایش نمونه‌کار است. سبد و سفارش آزمایشی در مرورگر شما ذخیره می‌شوند؛ اطلاعات شخصی یا پرداخت واقعی دریافت نمی‌شود. / Portfolio demo: cart and test orders stay in your browser.')+'</p>');
$('#footerOrders').onclick=showOrders;$('#footerFavorites').onclick=showFavorites;$('#footerFeedback').onclick=showFeedback;
$('#footerOffers').onclick=()=>{$('#resetFilters').click();if(!$('#offers').hidden)$('#offers').scrollIntoView({block:'start'});};
$('#headerCart').onclick=showCart;$('#mobileCart').onclick=showCart;$('#ordersButton').onclick=showOrders;$('#desktopOrders').onclick=showOrders;$('#favoritesButton').onclick=showFavorites;$('#profileButton').onclick=showProfile;$('#feedbackButton').onclick=showFeedback;
hydrateIcons();controls(()=>{render();renderOwnerAccess();enhanceSelects(document);if(activeDialog==='cart')showCart();else if(activeDialog==='favorites')showFavorites();else if(activeDialog==='orders')showOrders();else if(activeDialog==='profile')showProfile();else if(dialog.open)dialog.close()});enhanceSelects(document);
async function load(){try{state=await api('menu',undefined,{cache:'default'});render()}catch(e){if(!state)grid.innerHTML='<p class="empty">'+esc(e.message)+' <button id="retry" class="secondary">'+esc(t('refresh'))+'</button></p>';$('#retry')?.addEventListener('click',load)}}
load();refreshOwnerAccess();
// Revalidate when returning from another tab or from a cached navigation.
document.addEventListener('visibilitychange',()=>{if(!document.hidden){ownerStatus=null;renderOwnerAccess();refreshOwnerAccess()}});
window.addEventListener('pageshow',e=>{if(e.persisted){ownerStatus=null;renderOwnerAccess();refreshOwnerAccess()}});
if(new URLSearchParams(location.search).get('orders')==='1'){showOrders();history.replaceState(null,'',base)}setInterval(()=>{if(!document.hidden){load();if(isOwner(ownerStatus))refreshOwnerAccess()}},30000);
