import './book-flip/index.js';
import {openLocalPDF} from './pdf-reader.mjs';

const book=document.querySelector('afterlight-book');
const fileButton=document.querySelector('#upload');
const sample=Array.from({length:22},(_,i)=>({
 src:new URL('./artwork/pages/page-'+String(i+1).padStart(2,'0')+'.webp',import.meta.url).href,
 alt:i===0?'Afterlight, 2026. Magazine cover with a portrait and oversized cream numerals.':i===21?'The Last Light. Back cover with an evening city skyline.':'Afterlight magazine, original editorial page '+(i+1),
}));
let originals=true;
function removeUploads(){
 if(originals)return;
 for(const p of book.pages)if(p.src.startsWith('blob:'))URL.revokeObjectURL(p.src);
}
book.pages=sample;
function updateText(text){const s=document.getElementById('status');if(s)s.textContent=text}
if(fileButton){
 fileButton.addEventListener('change',async()=>{
 const files=[...fileButton.files];if(!files.length)return;
 fileButton.disabled=true;
 try{
  const pdf=files.length===1&&(/\.pdf$/i.test(files[0].name)||files[0].type==='application/pdf');
  let pages;
  if(pdf){
   book.setLoading('Opening the local PDF…');
   pages=await openLocalPDF(files[0],(i,t)=>book.setLoading('Rendering page '+i+' of '+t+'…'));
  }else{
   if(files.length>30||files.some(f=>!/^image\/(jpeg|png|webp|avif|gif)$/.test(f.type)||f.size>8*1024*1024))throw new Error('Choose up to 30 JPG, PNG, WebP, AVIF, or GIF files under 8 MB each.');
   pages=files.map(f=>({src:URL.createObjectURL(f),alt:f.name}));
  }
  removeUploads();originals=false;book.removeAttribute('autoplay');book.pages=pages;
  updateText('Opened '+pages.length+' local '+(pages.length===1?'page':'pages')+'. Nothing was uploaded.');
 }catch(err){book.setLoading('');updateText(err.message||'Could not open this file.')}
 finally{fileButton.disabled=false;fileButton.value='';}
 });
 document.querySelector('#reset').addEventListener('click',()=>{if(fileButton.disabled)return;removeUploads();originals=true;book.pages=sample;updateText('Sample edition restored.')});
 document.querySelector('#replay')?.addEventListener('click',()=>{book.setAttribute('autoplay','');book.replay();updateText('Showcase restarted.')});
 document.querySelector('#layout')?.addEventListener('change',e=>book.setAttribute('layout',e.currentTarget.value));
}
const feedback=document.querySelector('#copy-status');
for(const b of document.querySelectorAll('[data-copy]')){
 b.addEventListener('click',async()=>{
  const value=b.dataset.copy;
  try{await navigator.clipboard.writeText(value);if(feedback)feedback.textContent='Copied.'}
  catch{if(feedback)feedback.textContent=value;}
 });
}
