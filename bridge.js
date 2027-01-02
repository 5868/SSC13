'use strict';
(() => {
  const key='ssc13_session_v1';
  function stored(){try{return sessionStorage.getItem(key)||'';}catch{return '';}}
  function setToken(token){try{if(token)sessionStorage.setItem(key,token);else sessionStorage.removeItem(key);}catch{}}
  window.SSC13_API=(route,method='GET',payload={})=>new Promise((resolve,reject)=>{
    const endpoint=window.SSC13_CONFIG?.API_URL||'';
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint)||location.protocol==='file:'){reject(Error('Apps Script সংযোগ সেট করা হয়নি।'));return;}
    const id=crypto.randomUUID(), token=stored();
    const frame=document.createElement('iframe');frame.name='ssc13_'+id;frame.hidden=true;frame.title='Google Sheets API';
    const form=document.createElement('form');form.hidden=true;form.method='POST';form.action=endpoint;form.target=frame.name;
    const fields={requestId:id,route,method,payload:JSON.stringify(payload||{}),token};
    Object.entries(fields).forEach(([name,value])=>{const input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.append(input);});
    let timer;const cleanup=()=>{clearTimeout(timer);window.removeEventListener('message',receive);frame.remove();form.remove();};
    function receive(e){
      if(!/^https:\/\/([a-z0-9-]+-script\.googleusercontent\.com|script\.googleusercontent\.com|script\.google\.com)$/.test(e.origin))return;
      const r=e.data;if(!r||r.type!=='SSC13_API_RESPONSE'||r.requestId!==id)return;
      cleanup();
      if(!r.ok){if(r.status===401&&route!=='/api/login')setToken('');reject(Error(r.data?.error||'অনুরোধটি সম্পন্ন হয়নি।'));return;}
      if(r.data?.token){setToken(r.data.token);delete r.data.token;}
      if(route==='/api/logout'||(route==='/api/session'&&!r.data.user))setToken('');
      resolve(r.data);
    }
    window.addEventListener('message',receive);timer=setTimeout(()=>{cleanup();reject(Error('Google Sheets সংযোগে সময় শেষ হয়েছে। আবার চেষ্টা করুন।'));},90000);
    document.body.append(frame,form);form.submit();
  });
})();
