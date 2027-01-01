import {$,t,tenant,base,controls} from './common.js?v=2.6';
import {uiIcon,hydrateIcons,enhanceSelects} from './ui.js?v=2.6';
$('#accessVenue').textContent=tenant.name;
$('#ownerVenue').textContent=tenant.name;
$('#activationVenue').textContent=tenant.name;
$('#accessBrandMark').innerHTML=uiIcon(tenant.type==='cafe'?'coffee':'brand');
function labels(){
  enhanceSelects(document);
  $('#ownerContinue span').textContent='پیش‌نمایش پنل مدیریت • Admin preview';
}
hydrateIcons();controls(labels);labels();
$('#customerContinue').onclick=()=>location.assign(base);
$('#ownerContinue').onclick=()=>location.assign('/ronagh-demo/admin'+base.slice('/ronagh-demo'.length));
