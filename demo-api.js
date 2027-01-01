// Public, browser-local portfolio demonstration. No real backend or authentication.
const cache=new Map();
const read=async name=>{
  if(!cache.has(name))cache.set(name,fetch('/ronagh-demo/demo-data/'+name+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Demo data unavailable');return r.json()}));
  return structuredClone(await cache.get(name));
};
const error=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
const readOnly=()=>error('نسخه نمایشی فقط برای مشاهده است؛ هیچ تغییری در سرور ذخیره نمی‌شود. / Read-only preview.',403);
const key=kind=>'ronagh-portfolio-demo-orders:'+kind;
function readOrders(kind){try{return JSON.parse(localStorage.getItem(key(kind))||'[]')}catch{return []}}
function saveOrders(kind,value){try{localStorage.setItem(key(kind),JSON.stringify(value))}catch{error('فضای ذخیره مرورگر در دسترس نیست. / Browser storage unavailable.');}}
async function quote(kind,b){
  const state=await read(kind+'-menu'), items=Array.isArray(b?.items)?b.items:[];
  if(!items.length||items.length>50)error('سبد خرید معتبر نیست.');
  const rows=items.map(i=>{
    const p=state.products.find(p=>p.id===i.productId&&p.available);
    const quantity=Number(i.quantity);
    if(!p||!Number.isInteger(quantity)||quantity<1||quantity>50)error('محصول یا تعداد نامعتبر است.');
    const options=p.options.map(g=>{const c=g.choices.find(c=>c.id===i.selections?.[g.id]);if(!c)error('گزینه محصول نامعتبر است.');return {title:g.title,choice:c.title,price:c.price}});
    const unitPrice=p.salePrice+options.reduce((a,c)=>a+c.price,0);
    return {productId:p.id,categoryId:p.categoryId,title:p.title,quantity,unitPrice,total:unitPrice*quantity,options,trackStock:false};
  });
  const subtotal=rows.reduce((a,r)=>a+r.total,0);
  return {items:rows,subtotal,discount:0,deliveryFee:0,total:subtotal,coupon:''};
}
export async function demoApi(path,body){
  if(path==='/api/directory')return read('directory');
  const u=new URL(path,location.origin);
  const m=u.pathname.match(/^\/api\/(restaurant|cafe)\/demo\/(.+)$/);
  if(!m)error('This route is not available in the portfolio demo.',404);
  const [,kind,route]=m;
  if(route==='menu')return read(kind+'-menu');
  if(route==='auth/status'){
    const admin=location.pathname.startsWith('/ronagh-demo/admin/');
    const menu=await read(kind+'-menu');
    return {authenticated:admin,role:admin?'owner':'customer',type:kind,name:menu.settings.name,...(admin?{dashboardUrl:'/ronagh-demo/admin/'+kind+'/demo'}:{})};
  }
  if(route==='auth/logout')return {ok:true};
  if(route==='profile'&&body===undefined)return {profile:null};
  if(route==='quote')return quote(kind,body);
  if(route==='orders'&&body===undefined)return {orders:readOrders(kind)};
  if(route==='orders'&&body){
    const q=await quote(kind,body);
    if(q.total!==body.expectedTotal)error('مبلغ نامعتبر است.',409);
    const orders=readOrders(kind);
    const old=orders.find(o=>o.requestId===body.requestId);if(old)return {order:old};
    const id=crypto.randomUUID();
    const order={...q,id,requestId:body.requestId,code:'DEMO-'+id.slice(0,6).toUpperCase(),createdAt:new Date().toISOString(),status:'new',paymentMethod:'cashier',paymentStatus:'unpaid',fulfillment:'dinein',table:'نمونه',customer:{name:'مشتری آزمایشی',phone:'',address:''},note:'سفارش آزمایشی؛ پرداخت نشده',canCancel:true};
    saveOrders(kind,[order,...orders].slice(0,100));return {order};
  }
  if(route==='orders/cancel'){
    const orders=readOrders(kind),o=orders.find(o=>o.id===body?.id);
    if(!o||!o.canCancel)error('این سفارش قابل لغو نیست.',409);
    o.status='cancelled';o.canCancel=false;o.cancelledBy='customer';saveOrders(kind,orders);return {order:o};
  }
  if(route==='admin/state'&&body===undefined){
    const state=await read(kind+'-admin'),orders=readOrders(kind),filter=u.searchParams.get('status'),search=(u.searchParams.get('search')||'').toLowerCase(),page=Math.max(1,Number(u.searchParams.get('page'))||1);
    const filtered=orders.filter(o=>(!filter||filter==='all'||o.status===filter)&&(!search||[o.code,o.customer.name].join(' ').toLowerCase().includes(search)));
    const pages=Math.max(1,Math.ceil(filtered.length/30)),actualPage=Math.min(page,pages);
    state.orders=filtered.slice((actualPage-1)*30,actualPage*30);
    state.recentOrders=orders.slice(0,5);
    state.orderPage={page:actualPage,pages,total:filtered.length,limit:30};
    state.report.total=orders.length;state.report.newCount=orders.filter(o=>o.status==='new').length;
    return state;
  }
  if(route==='admin/order-pulse'&&body===undefined){const orders=readOrders(kind);return {total:orders.length,newCount:orders.filter(o=>o.status==='new').length}}
  if(route==='admin/order-detail'&&body===undefined){const order=readOrders(kind).find(o=>o.id===u.searchParams.get('id'));if(!order)error('سفارش پیدا نشد.',404);return {order}}
  if(route.startsWith('admin/')||route.startsWith('auth/')||route.startsWith('profile'))return readOnly();
  error('این امکان در نسخه نمایشی غیرفعال است. / Disabled in demo.',403);
}
