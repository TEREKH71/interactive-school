"use strict";
const dialog=document.getElementById("qr"), box=document.getElementById("qr-box");
for(const button of document.querySelectorAll("[data-qr]"))button.addEventListener("click",()=>{
 const target=new URL(button.dataset.qr,document.baseURI);
 document.getElementById("qr-title").textContent=button.dataset.title;
 document.getElementById("qr-link").href=target.href;
 const img=document.createElement("img");img.alt="QR-код дослідження";
 img.addEventListener("error",()=>{if(img.isConnected)box.textContent="QR не завантажився. Скористайся посиланням під ним."});
 box.replaceChildren(img);
 img.src="https://api.qrserver.com/v1/create-qr-code/?size=600x600&data="+encodeURIComponent(target.href);
 dialog.showModal();
});
dialog.addEventListener("close",()=>box.replaceChildren());