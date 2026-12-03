// Tracking stubs + Google Ads click-id capture. Loaded by src/app/[locale]/layout.jsx.
(function(){
window.dataLayer=window.dataLayer||[];
window.__fbqEarly=window.__fbqEarly||[];
if(!window.fbq){
window.fbq=function(){window.fbq.queue.push(arguments);};
window.fbq.queue=window.__fbqEarly;
window.fbq.loaded=false;
window.fbq.version="2.0";
window.fbq.__kenStub=true;
}
window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};
try{
var adParams=new URLSearchParams(location.search);
var adKeys=["gclid","gbraid","wbraid"];
var adNext={};
var adChanged=false;
for(var adI=0;adI<adKeys.length;adI++){
var adValue=(adParams.get(adKeys[adI])||"").trim();
if(/^[A-Za-z0-9._-]{20,200}$/.test(adValue)&&!/^test/i.test(adValue)){adNext[adKeys[adI]]=adValue;adChanged=true;}
}
if(adChanged){
var adTtl=90*24*60*60*1000;
adNext.capturedAt=new Date().toISOString();
adNext.expiresAt=Date.now()+adTtl;
adNext.landingPath=location.pathname+location.search;
localStorage.setItem("ken_ads_attribution",JSON.stringify(adNext));
if(adNext.gclid){document.cookie="ken_gclid="+encodeURIComponent(adNext.gclid)+"; Max-Age="+Math.floor(adTtl/1000)+"; Path=/; SameSite=Lax; Secure";}
}
}catch(adError){}
document.addEventListener("click",function(event){
if(window.__gtmListening)return;
var node=event.target&&event.target.closest?event.target.closest("a,button"):null;
if(!node)return;
var payload={event:"gtm.click","gtm.element":node,"gtm.elementClasses":node.className||"","gtm.elementId":node.id||"","gtm.elementTarget":node.getAttribute("target")||"","gtm.elementUrl":node.href||"","gtm.elementText":(node.innerText||"").slice(0,200)};
requestAnimationFrame(function(){setTimeout(function(){window.dataLayer.push(payload);},0);});
},false);
})();
