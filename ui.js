import {t} from './common.js?v=2.6';

// Original, self-contained line icon set. All icons inherit their surrounding color.
const paths={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 menu:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h8M8 12h8M8 16h6"/>',
 cart:'<path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
 user:'<circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
 filter:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="var(--solid)"/><circle cx="15" cy="12" r="2" fill="var(--solid)"/><circle cx="10" cy="18" r="2" fill="var(--solid)"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="5" cy="6" r=".7"/><circle cx="5" cy="12" r=".7"/><circle cx="5" cy="18" r=".7"/>',
 heart:'<path d="M20.2 5.7a5 5 0 0 0-7.1 0L12 6.8l-1.1-1.1a5 5 0 1 0-7.1 7.1L12 21l8.2-8.2a5 5 0 0 0 0-7.1z"/>',
 heartFill:'<path fill="currentColor" d="M20.2 5.7a5 5 0 0 0-7.1 0L12 6.8l-1.1-1.1a5 5 0 1 0-7.1 7.1L12 21l8.2-8.2a5 5 0 0 0 0-7.1z"/>',
 feedback:'<path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="m3 7 9 6 9-6"/>',
 receipt:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6M9 16h4"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 check:'<path d="m5 12 4 4L19 6"/>',chevron:'<path d="m6 9 6 6 6-6"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
 pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="m8 5 12 7-12 7z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="7"/>',
 dashboard:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 inventory:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
 discount:'<path d="M3 4h10l8 8-9 9-9-9z"/><circle cx="8" cy="9" r="1.5"/>',
 chart:'<path d="M4 3v17h17M8 15v-4m5 4V7m5 8v-6"/>',
 external:'<path d="M13 4h7v7m0-7-9 9M9 4H5v15h15v-4"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
 cancel:'<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M4.6 9A8 8 0 0 1 19 6.5L20 12M4 12l1 5.5A8 8 0 0 0 19.4 15"/>',
 brand:'<path d="M3 16h18v3H3zM6 15a6 6 0 0 1 12 0M12 8V5m-2 0h4M7 22h10M4 10V4m-2 0v4h4V4M20 9V3c-2 1-3 3-3 5h3"/>',
 burger:'<path d="M3 10a9 7 0 0 1 18 0zM3 13h18M3 16h18l-1 4H4zM8 6h.1m4-1h.1m4 1h.1"/>',
 pizza:'<path d="M3 21 9 3a19 19 0 0 1 12 12zM8 6a16 16 0 0 1 10 10"/><circle cx="11" cy="10" r="1"/><circle cx="8" cy="16" r="1"/><circle cx="14" cy="15" r="1"/>',
 iranian:'<ellipse cx="12" cy="15" rx="10" ry="5"/><path d="M5 14c2-3 4-3 6-1s5 2 8-1M8 10c-2-2 2-3 0-5m5 4c-2-2 2-3 0-5"/>',
 salad:'<path d="M3 13h18a9 9 0 0 1-18 0zM7 12c-3-5 2-8 5-4 2-5 7-3 7 1l-2 3M5 7l4 4m7-4-2 4"/>',
 drinks:'<path d="M5 8h14l-2 13H7zM4 8h16m-8 0 2-5h4M8 13h8"/>',
 coffee:'<path d="M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zm13 1h2a3 3 0 1 1 0 6h-2M3 22h17M8 6c-2-2 2-3 0-5m5 5c-2-2 2-3 0-5"/>',
 cake:'<path d="M4 10 16 4l4 6v10H4zM4 14h16M4 17h16"/>',
 breakfast:'<circle cx="12" cy="12" r="9"/><path d="M5 12c1-5 5-7 9-3 4-2 7 2 5 6-4 4-10 4-14-3z"/><circle cx="12" cy="12" r="2.5"/>',
 dessert:'<path d="m7 13 5 9 5-9M6 13h12a6 6 0 1 0-12 0z"/>',
 chicken:'<path d="M8 15c-4-4-1-12 6-12 5 0 7 4 6 7-1 5-7 7-10 6l-4 4-2-2 4-3z"/>',
 pasta:'<path d="M3 13h18a9 9 0 0 1-18 0zM6 11c0-5 3-6 5-2s5 3 6-1 3-1 2 2"/>',
 sandwich:'<path d="m3 14 9-9 9 9v5H3zM3 14h18M7 11h10"/>',
 sauce:'<path d="M10 3h4l1 5 3 4v9H6v-9l3-4zM9 8h6M6 15h12"/>',
 soup:'<path d="M3 13h18a9 9 0 0 1-18 0zM8 10c-3-3 3-4 0-7M15 10c-3-3 3-4 0-7"/>',
 box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
 phone:'<path d="M7 3H4a2 2 0 0 0-2 2c0 9 8 17 17 17a2 2 0 0 0 2-2v-3l-5-2-2 3a14 14 0 0 1-8-8l3-2z"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 up:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 shield:'<path d="M12 2 21 6v6c0 5-5 8-9 10-4-2-9-5-9-10V6z"/><path d="m8 12 3 3 5-6"/>',
 logout:'<path d="M10 4H4v16h6m4-7h7m-4-4 4 4-4 4"/>'
};
export function uiIcon(name,cls=''){return '<svg class="ui-icon '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.list)+'</svg>'}
export function hydrateIcons(root=document){root.querySelectorAll('[data-icon]').forEach(e=>{e.innerHTML=uiIcon(e.dataset.icon);e.setAttribute('aria-hidden','true')})}

let opened=null,seq=0;
const instances=new WeakMap();
function labelFor(select) {
 const explicit=select.getAttribute('aria-label');if(explicit)return explicit;
 const label=select.labels?.[0];if(label){const copy=label.cloneNode(true);copy.querySelectorAll('select,.rn-select').forEach(e=>e.remove());const text=copy.textContent.trim();if(text)return text}
 return select.id==='language'?t('language'):select.name==='fulfillment'?t('method'):select.id==='sort'?t('sort'):t('selectOptions');
}
class SelectPicker{
 constructor(select){
  this.select=select;this.label=labelFor(select);
  this.wrapper=document.createElement('span');this.wrapper.className='rn-select';
  this.trigger=document.createElement('button');this.trigger.type='button';this.trigger.className='picker-trigger';
  this.trigger.id='rn-select-trigger-'+(++seq);this.trigger.setAttribute('aria-haspopup','listbox');this.trigger.setAttribute('aria-expanded','false');
  this.trigger.innerHTML=(select.id==='language'?uiIcon('globe','picker-leading'):'')+'<span class="picker-value" dir="auto"></span>'+uiIcon('chevron','picker-chevron');
  this.popup=document.createElement('span');this.popup.className='picker-popup';this.popup.hidden=true;this.popup.id=this.trigger.id+'-list';this.popup.setAttribute('role','listbox');this.trigger.setAttribute('aria-controls',this.popup.id);
  if(select.id==='language')this.wrapper.classList.add('rn-select-language');select.after(this.wrapper);this.wrapper.append(this.trigger,this.popup);select.hidden=true;select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  this.trigger.onclick=()=>this.isOpen?this.close():this.open();
  this.trigger.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();this.open(e.key==='Home'?'first':e.key==='End'?'last':'selected')}});
  this.popup.addEventListener('click',e=>{const opt=e.target.closest('[role=option]');if(opt&&!opt.disabled)this.choose(opt.dataset.index)});
  this.popup.addEventListener('keydown',e=>this.key(e));
  this.wrapper.addEventListener('focusout',e=>{if(this.isOpen&&e.relatedTarget&&!this.wrapper.contains(e.relatedTarget))this.close()});
  select.addEventListener('change',()=>this.refresh());select.addEventListener('input',()=>this.refresh());this.refresh();
 }
 get isOpen(){return !this.popup.hidden}
 get options(){return Array.from(this.popup.querySelectorAll('[role=option]:not(:disabled)'))}
 refresh(){
  if(!this.wrapper.isConnected)return;
  if(this.select.id==='language')this.label=t('language');
  if(this.select.id==='sort')this.label=t('sort');
  const selected=this.select.selectedOptions[0];this.trigger.querySelector('.picker-value').textContent=selected?.textContent||this.label;
  this.trigger.setAttribute('aria-label',this.label+': '+(selected?.textContent||''));this.popup.setAttribute('aria-label',this.label);
  this.trigger.disabled=this.select.disabled||![...this.select.options].some(o=>!o.disabled);
  const fingerprint=JSON.stringify([...this.select.options].map(o=>[o.value,o.textContent,o.disabled,o.selected]));
  if(fingerprint===this.fingerprint)return;this.fingerprint=fingerprint;
  const wasOpen=this.isOpen;if(wasOpen)this.close(true);this.popup.replaceChildren();
  [...this.select.options].forEach((entry,index)=>{const option=document.createElement('button');option.type='button';option.className='picker-option';option.setAttribute('role','option');option.setAttribute('aria-selected',String(entry.selected));option.tabIndex=-1;option.disabled=entry.disabled;option.dataset.index=index;option.dataset.value=entry.value;const name=document.createElement('span');name.dir='auto';name.textContent=entry.textContent;option.append(name);option.insertAdjacentHTML('beforeend',uiIcon('check','picker-check'));this.popup.append(option)});
 }
 open(position='selected'){
  if(this.trigger.disabled)return;
  if(opened&&opened!==this)opened.close();this.popup.hidden=false;this.wrapper.classList.add('picker-open');this.trigger.setAttribute('aria-expanded','true');opened=this;
  const rect=this.trigger.getBoundingClientRect(),dialog=this.wrapper.closest('dialog'),bounds=dialog?.getBoundingClientRect();
  const below=Math.min(window.innerHeight,bounds?.bottom??window.innerHeight)-rect.bottom-12,above=rect.top-Math.max(0,bounds?.top??0)-12;
  const flip=below<Math.min(this.popup.scrollHeight,248)&&above>below;
  this.wrapper.classList.toggle('picker-above',flip);this.popup.style.maxHeight=Math.max(80,Math.min(248,flip?above:below))+'px';
  const options=this.options,selected=options.find(o=>o.getAttribute('aria-selected')==='true');
  (position==='first'?options[0]:position==='last'?options.at(-1):selected||options[0])?.focus({preventScroll:true});
 }
 close(focus=false){this.popup.hidden=true;this.wrapper.classList.remove('picker-open','picker-above');this.trigger.setAttribute('aria-expanded','false');if(opened===this)opened=null;if(focus&&this.trigger.isConnected)this.trigger.focus({preventScroll:true})}
 choose(index){this.select.selectedIndex=Number(index);this.close(true);this.select.dispatchEvent(new Event('input',{bubbles:true}));this.select.dispatchEvent(new Event('change',{bubbles:true}))}
 key(e){const options=this.options,i=options.indexOf(document.activeElement);let next;
  if(e.key==='ArrowDown')next=(i+1)%options.length;else if(e.key==='ArrowUp')next=(i-1+options.length)%options.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=options.length-1;else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();this.close(true);return}else if(e.key==='Tab'){this.close(true);return}else return;
  e.preventDefault();options[next]?.focus({preventScroll:true});options[next]?.scrollIntoView({block:'nearest'});
 }
}
export function enhanceSelects(root=document){if(opened&&!opened.wrapper.isConnected)opened=null;root.querySelectorAll('select:not([multiple])').forEach(s=>{if(instances.has(s))instances.get(s).refresh();else instances.set(s,new SelectPicker(s))})}
export function closePickers(){opened?.close()}
document.addEventListener('pointerdown',e=>{if(opened&&!opened.wrapper.contains(e.target))opened.close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();opened.close(true)}});
export function cancellationControls(order){
 if(!order.canCancel)return '';
 return '<div class="cancel-controls" data-cancel-section="'+order.id+'"><button class="danger cancel-order" type="button" data-cancel-start="'+order.id+'">'+uiIcon('cancel')+'<span>'+t('cancelOrder')+'</span></button><div class="cancel-confirm" hidden><p>'+t('cancelConfirm')+'</p><div class="actions"><button type="button" class="danger" data-cancel-confirm="'+order.id+'">'+uiIcon('check')+t('confirmCancel')+'</button><button type="button" class="secondary" data-cancel-dismiss="'+order.id+'">'+t('keepOrder')+'</button></div></div></div>'
}
export function orderCancelNotice(order){return order.canCancel||order.status==='cancelled'||order.status==='completed'?'':'<p class="muted cancellation-note">'+uiIcon('receipt')+' '+t('cancelUnavailable')+'</p>'}
