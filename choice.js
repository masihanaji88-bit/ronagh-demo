import {$,esc,controls,api,toast,t} from './common.js?v=2.6';

const svg = (body, cls='') =>
  '<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>';
const chevron=svg('<path d="m6 9 6 6 6-6"/>','picker-chevron');
const check=svg('<path d="m5 12 4 4L19 6"/>','picker-check');
const globe=svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>','picker-leading');
const venue=svg('<path d="M4 10V5h16v5M6 10v10h12V10M4 10h16M9 20v-6h6v6M9 7h6"/>','picker-leading');
let openPicker=null;

class Picker {
  constructor(select,leading) {
    this.select=select;
    this.root=select.parentElement;
    this.trigger=document.createElement('button');
    this.trigger.type='button';
    this.trigger.className='picker-trigger';
    this.trigger.id=select.id+'Trigger';
    this.trigger.setAttribute('aria-haspopup','listbox');
    this.trigger.setAttribute('aria-expanded','false');
    this.trigger.innerHTML=leading+'<span class="picker-value" dir="auto"></span>'+chevron;
    this.popup=document.createElement('div');
    this.popup.className='picker-popup';
    this.popup.hidden=true;
    this.popup.id=select.id+'List';
    this.popup.setAttribute('role','listbox');
    this.trigger.setAttribute('aria-controls',this.popup.id);
    this.root.append(this.trigger,this.popup);
    select.hidden=true;
    select.setAttribute('aria-hidden','true');
    select.tabIndex=-1;
    const label=document.querySelector('label[for="'+select.id+'"]');
    if(label)label.htmlFor=this.trigger.id;
    this.trigger.addEventListener('click',()=>this.isOpen?this.close():this.open());
    this.trigger.addEventListener('keydown',e=>{
      if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
        e.preventDefault();this.open(e.key==='Home'?'first':e.key==='End'?'last':'selected');
      }
    });
    this.popup.addEventListener('click',e=>{
      const option=e.target.closest('[role=option]');
      if(option)this.choose(option.dataset.value);
    });
    this.popup.addEventListener('keydown',e=>this.onKey(e));
    this.root.addEventListener('focusout',e=>{
      if(this.isOpen&&e.relatedTarget&&!this.root.contains(e.relatedTarget))this.close();
    });
    select.addEventListener('change',()=>this.refresh());
    this.refresh();
  }
  get isOpen(){return !this.popup.hidden}
  get options(){return Array.from(this.popup.querySelectorAll('[role=option]'))}
  refresh(){
    const label=t(this.select.id==='language'?'language':'choose');
    this.trigger.setAttribute('aria-label',label+': '+(this.select.selectedOptions[0]?.textContent||''));
    this.popup.setAttribute('aria-label',label);
    this.trigger.querySelector('.picker-value').textContent=this.select.selectedOptions[0]?.textContent||label;
    this.trigger.disabled=this.select.options.length===0;
    this.popup.replaceChildren();
    for(const entry of this.select.options){
      const option=document.createElement('button');
      option.type='button';
      option.className='picker-option';
      option.setAttribute('role','option');
      option.setAttribute('aria-selected',String(entry.selected));
      option.tabIndex=-1;
      option.dataset.value=entry.value;
      const name=document.createElement('span');
      name.dir='auto';name.textContent=entry.textContent;
      option.append(name);
      option.insertAdjacentHTML('beforeend',check);
      this.popup.append(option);
    }
  }
  open(position='selected'){
    if(this.trigger.disabled)return;
    if(openPicker&&openPicker!==this)openPicker.close();
    this.popup.hidden=false;
    this.root.classList.add('picker-open');
    const rect=this.trigger.getBoundingClientRect();
    const below=window.innerHeight-rect.bottom-12;
    const above=rect.top-12;
    this.root.classList.toggle('picker-above',below<Math.min(this.popup.scrollHeight,248)&&above>below);
    this.trigger.setAttribute('aria-expanded','true');
    openPicker=this;
    const options=this.options;
    const selected=options.find(o=>o.getAttribute('aria-selected')==='true');
    (position==='first'?options[0]:position==='last'?options.at(-1):selected||options[0])?.focus({preventScroll:true});
  }
  close(returnFocus=false){
    this.popup.hidden=true;
    this.root.classList.remove('picker-open','picker-above');
    this.trigger.setAttribute('aria-expanded','false');
    if(openPicker===this)openPicker=null;
    if(returnFocus)this.trigger.focus({preventScroll:true});
  }
  choose(value){
    this.select.value=value;
    this.close(true);
    this.select.dispatchEvent(new Event('change',{bubbles:true}));
  }
  onKey(e){
    const options=this.options;
    const index=options.indexOf(document.activeElement);
    let next;
    if(e.key==='ArrowDown')next=(index+1)%options.length;
    else if(e.key==='ArrowUp')next=(index-1+options.length)%options.length;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=options.length-1;
    else if(e.key==='Escape'){e.preventDefault();this.close(true);return}
    else if(e.key==='Tab'){this.close(true);return}
    else return;
    e.preventDefault();options[next]?.focus({preventScroll:true});options[next]?.scrollIntoView({block:'nearest'});
  }
}

const pickers=[];
controls(()=>pickers.forEach(p=>p.refresh()));
pickers.push(new Picker($('#language'),globe));
for(const kind of ['restaurant','cafe']){
  const select=$('#'+kind+'Venue');
  const updateLinks=()=>{
    const slug=select.value;
    const link=$('#'+kind+'Enter');
    if(slug){link.href='/ronagh-demo/'+kind+'/'+encodeURIComponent(slug)+'/access';link.removeAttribute('aria-disabled');link.removeAttribute('tabindex')}
    else{link.removeAttribute('href');link.setAttribute('aria-disabled','true');link.tabIndex=-1}
  };
  select.addEventListener('change',updateLinks);
  pickers.push(new Picker(select,venue));
  updateLinks();
}
document.addEventListener('pointerdown',e=>{
  if(openPicker&&!openPicker.root.contains(e.target))openPicker.close();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&openPicker){e.preventDefault();openPicker.close(true)}
});

try{
  const {tenants}=await api('/api/directory',undefined,{cache:'default'});
  for(const kind of ['restaurant','cafe']){
    const el=$('#'+kind+'Venue');
    const before=el.value;
    if(openPicker?.select===el)openPicker.close(true);
    el.innerHTML=tenants.filter(t=>t.type===kind).map(t=>'<option value="'+esc(t.slug)+'">'+esc(t.name)+'</option>').join('');
    if([...el.options].some(o=>o.value===before))el.value=before;
    el.dispatchEvent(new Event('change',{bubbles:true}));
  }
}catch(e){toast(e.message)}
