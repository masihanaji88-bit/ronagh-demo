import {$,esc,t,translated,money,number,tenant,base,api,controls,getCart,saveCart,toast} from './common.js?v=2.6';
import {uiIcon,hydrateIcons} from './ui.js?v=2.6';
const content=$('#paymentContent');let cart=getCart(),quote=null,order=null,busy=false;
$('#back').href=base;$('#venueName').textContent=tenant.name;hydrateIcons();
function render(){
 if(order){content.innerHTML='<section class="glass success-box"><div class="success-icon">'+uiIcon('check')+'</div><h2>ثبت سفارش آزمایشی / Demo order</h2><p>هیچ سفارش یا پرداخت واقعی انجام نشده است.</p><div class="summary"><span>'+esc(t('code'))+'</span><strong>'+esc(order.code)+'</strong></div><div class="summary"><span>'+esc(t('total'))+'</span><b>'+money(order.total)+'</b></div><a class="secondary full" href="'+base+'?orders=1">'+esc(t('orders'))+'</a><a class="primary full" href="'+base+'">'+esc(t('back'))+'</a></section>';return}
 if(!cart.length){content.innerHTML='<p class="empty">'+esc(t('cartEmpty'))+'</p><a class="primary" href="'+base+'">'+esc(t('back'))+'</a>';return}
 if(!quote){content.innerHTML='<p>'+esc(t('loading'))+'</p>';return}
 content.innerHTML='<section class="glass checkout-form"><h2>'+esc(t('cart'))+'</h2><p class="notice">فقط برای آزمایش رابط کاربری | Test only — no payment or personal information.</p>'+quote.items.map(i=>'<div class="line"><span>'+number(i.quantity)+' × '+esc(translated(i.title))+'<small>'+i.options.map(o=>esc(translated(o.choice))).join(' · ')+'</small></span><b>'+money(i.total)+'</b></div>').join('')+'<div class="summary"><strong>'+esc(t('total'))+'</strong><strong>'+money(quote.total)+'</strong></div><button id="demoSubmit" class="primary full" '+(busy?'disabled':'')+'>ثبت سفارش آزمایشی / Place demo order</button></section>';
 $('#demoSubmit').onclick=async()=>{if(busy)return;busy=true;render();try{const r=await api('orders',{items:cart,requestId:crypto.randomUUID(),expectedTotal:quote.total,fulfillment:'dinein',paymentMethod:'cashier'});order=r.order;saveCart([]);cart=[];render()}catch(e){toast(e.message)}finally{busy=false;render()}};
}
controls(render);render();
try{if(cart.length){quote=await api('quote',{items:cart,fulfillment:'dinein'});render()}}catch(e){$('#paymentError').textContent=e.message;$('#paymentError').hidden=false}
