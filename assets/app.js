(() => {
  'use strict';
  const q=s=>document.querySelector(s);
  // Local UI events carry only fixed labels. No message data or email addresses.
  const labels={'/':'home','/index.html':'home','/card/':'card','/card':'card','/card/index.html':'card','/services.html':'services','/practical-ai.html':'ai','/operations.html':'operations','/contact.html':'contact','/food-product-development.html':'food','/fractional-operations.html':'support','/about.html':'about'};
  const page=labels[location.pathname]||'other';
  function measure(action,subject=''){
    const detail=Object.freeze({action,page,subject});
    document.dispatchEvent(new CustomEvent('jkgs:action',{detail}));
  }
  if(page==='card'&&new URL(location.href).searchParams.get('test')==='1'){
    q('.logo').href='/?utm_source=business_card_test&utm_medium=qr&utm_campaign=business_card_test';
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a)return;
    const target=new URL(a.href,location.href);
    if(target.hostname==='calendar.app.google')measure('booking_click');
    else if(target.protocol==='mailto:')measure('email_click');
    else if(target.origin===location.origin){
      const key=labels[target.pathname];
      if(key==='contact')measure('contact_click');
      else if(['ai','operations','food','support'].includes(key))measure('service_click',key);
    }
  });
  const menu=q('.menu'), mobile=q('#mobile-navigation');
  function toggle(open){
    mobile.hidden=!open;
    menu.setAttribute('aria-expanded',String(open));
    menu.textContent=open?'Close':'Menu';
  }
  menu.addEventListener('click',()=>toggle(mobile.hidden));
  mobile.addEventListener('click',()=>toggle(false));
  document.addEventListener('focusin',e=>{
    if(!mobile.hidden&&!e.target.closest('header'))toggle(false);
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mobile.hidden){toggle(false);menu.focus()}});
  document.addEventListener('click',e=>{if(!mobile.hidden&&!e.target.closest('header'))toggle(false)});
  matchMedia('(min-width:801px)').addEventListener('change',()=>toggle(false));
  const demo=q('#example-os');
  function locate(){
    let id=location.hash.slice(1);
    if(['proof-meeting','example-brief'].includes(id)){
      if(page==='ai'){location.replace('/#work-examples');return;}
      if(demo)id='work-examples';
    }
    if(demo && id==='example-scan'){
      location.replace('/practical-ai.html#'+id);
      return;
    }
    if(page==='ai' && id==='workflow-automation')id='implementation';
    if(demo && id==='approach'){location.replace('/services.html#delivery');return;}
    if(demo && id==='about'){location.replace('/about.html#jonah');return;}
    if(demo && id==='services'){location.replace('/services.html');return;}
    if(demo && (id==='proof-os'||id==='example-os'))id='work-examples';
    if(page==='services'){
      if(id==='audit'){location.replace('/operations.html#audit');return;}
      if(id==='tools')id='systems';
      if(id==='ways-to-work'||id==='funding')id='delivery';
    }
    let t=id&&document.getElementById(id);
    if(t&&t.tagName==='DETAILS'){t.open=true;}
    if(t&&id==='enquire'){window.scrollTo(0,0);return;}
    if(t)requestAnimationFrame(()=>t.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange',locate);locate();
  const form=q('#enquiry-form');
  if(form){
    const service=q('#service'), intent=new URL(location.href).searchParams.get('service');
    const topics=JSON.parse(service.dataset.topics);
    if(intent && intent!=='unsure' && Object.hasOwn(topics,intent)){
      service.value=intent;
      const context=q('#enquiry-context');
      context.textContent=topics[intent];
      context.hidden=false;
      if(intent==='products')q('#enquiry-prompt').textContent='What are you making, and what do you want to find out? A sentence or two is enough.';
      q('.contactbox .actions a[href^="mailto:"]').href+='?subject='+encodeURIComponent('JKGS Consulting | '+topics[intent]);
    }
    const message=q('#message'), review=q('#draft-review');
    const draft=q('#draft-content'), status=q('#copy-status');
    message.addEventListener('input',()=>message.setCustomValidity(''));
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(!message.value.trim()){message.setCustomValidity('Enter a short message.');message.reportValidity();return}
      if(!form.reportValidity())return;
      const topic=topics[service.value]||topics.unsure;
      const body=['Hi Jonah,','',message.value.trim()].join('\r\n');
      draft.textContent=body;
      q('#open-email').href='mailto:info@jkgsconsulting.com?subject='+encodeURIComponent('JKGS Consulting | '+topic)+'&body='+encodeURIComponent(body);
      status.textContent='';
      form.hidden=true;review.hidden=false;
      q('#draft-heading').focus();
    });
    q('#edit-draft').addEventListener('click',()=>{
      review.hidden=true;form.hidden=false;message.focus();
    });
    q('#copy-draft').addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(draft.textContent);
        status.textContent='Message copied. Paste it into an email to info@jkgsconsulting.com.';
      }catch{
        const range=document.createRange(), selection=window.getSelection();
        range.selectNodeContents(draft);
        selection.removeAllRanges();selection.addRange(range);
        status.textContent='Copy the selected text and email it to info@jkgsconsulting.com.';
      }
    });
    form.querySelector('button').disabled=false;
    q('#draft-help').hidden=false;
  }
})();
