(()=>{
"use strict";
const photoDialog=document.querySelector("#photoDialog"),videoDialog=document.querySelector("#videoDialog");
const photoCards=[...document.querySelectorAll(".shot")];
let visiblePhotos=[],photoIndex=0,touchStart=0;
const photoList=()=>[...document.querySelectorAll(".shot:not([hidden])")];
function showPhoto(i){
 visiblePhotos=photoList();if(!visiblePhotos.length)return;
 photoIndex=(i+visiblePhotos.length)%visiblePhotos.length;
 const card=visiblePhotos[photoIndex],image=card.querySelector("img"),viewer=document.querySelector("#lightboxImage");
 viewer.src=card.dataset.src;viewer.alt=image.alt;
 document.querySelector("#photoTitle").textContent=card.dataset.title||"Event photo";
 document.querySelector("#photoDetail").textContent=card.dataset.detail||"";
 document.querySelector("#photoIndex").textContent=`${photoIndex+1} of ${visiblePhotos.length}`;
 if(!photoDialog.open)photoDialog.showModal();
}
photoCards.forEach(card=>card.addEventListener("click",()=>showPhoto(photoList().indexOf(card))));
document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>{
 const kind=button.dataset.filter;
 document.querySelectorAll("[data-filter]").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
 photoCards.forEach(card=>card.hidden=kind!=="all"&&card.dataset.kind!==kind);
 document.querySelector("#photoCount").textContent=`${photoList().length} moments`;
 if(photoDialog.open)showPhoto(0);
}));
document.querySelectorAll("[data-story-filter]").forEach(button=>button.addEventListener("click",()=>{
 const kind=button.dataset.storyFilter;
 document.querySelectorAll("[data-story-filter]").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
 document.querySelectorAll(".story").forEach(card=>card.hidden=kind!=="all"&&card.dataset.story!==kind);
}));
document.querySelectorAll("[data-photo-step]").forEach(button=>button.addEventListener("click",()=>showPhoto(photoIndex+Number(button.dataset.photoStep))));
document.querySelectorAll('[data-close="photo"]').forEach(button=>button.addEventListener("click",()=>photoDialog.close()));
const video=document.querySelector("#lightboxVideo");
function closeVideo(){video.pause();video.removeAttribute("src");video.load();}
document.querySelectorAll("[data-video-src]").forEach(button=>button.addEventListener("click",()=>{
 document.querySelector("#videoTitle").textContent=button.dataset.videoTitle||"Event video";
 video.poster=button.dataset.videoPoster||"";video.muted=false;video.volume=1;video.src=button.dataset.videoSrc;video.load();
 videoDialog.showModal();video.play().catch(()=>{});
}));
document.querySelectorAll('[data-close="video"]').forEach(button=>button.addEventListener("click",()=>videoDialog.close()));
videoDialog.addEventListener("close",closeVideo);
[photoDialog,videoDialog].forEach(dialog=>dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();}));
photoDialog.addEventListener("touchstart",event=>{touchStart=event.changedTouches[0].screenX;},{passive:true});
photoDialog.addEventListener("touchend",event=>{const dx=event.changedTouches[0].screenX-touchStart;if(Math.abs(dx)>55)showPhoto(photoIndex+(dx<0?1:-1));},{passive:true});
document.addEventListener("keydown",event=>{if(!photoDialog.open)return;if(event.key==="ArrowRight"){event.preventDefault();showPhoto(photoIndex+1);}else if(event.key==="ArrowLeft"){event.preventDefault();showPhoto(photoIndex-1);}});
})();
