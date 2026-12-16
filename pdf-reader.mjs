const vendor=new URL('./vendor/pdfjs/',import.meta.url);
const LIMIT=24*1024*1024, MAX=30;
let library;
export async function openLocalPDF(file,progress){
 if(!file||file.size>LIMIT)throw new Error('Choose a PDF smaller than 24 MB.');
 const mark=new TextDecoder().decode(await file.slice(0,8).arrayBuffer());
 if(!mark.startsWith('%PDF-'))throw new Error('That file is not a PDF.');
 const pdfjs=await (library??=import(new URL('pdf.mjs',vendor)));
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.mjs',vendor).href;
 const task=pdfjs.getDocument({
  data:new Uint8Array(await file.arrayBuffer()),
  isEvalSupported:false,
  enableXfa:false,
  cMapUrl:new URL('cmaps/',vendor).href,
  cMapPacked:true,
  standardFontDataUrl:new URL('standard_fonts/',vendor).href,
  wasmUrl:new URL('wasm/',vendor).href,
 });
 const urls=[];
 try{
  const doc=await task.promise;
  if(doc.numPages>MAX)throw new Error('This demo reads up to 30 pages per PDF.');
  for(let i=1;i<=doc.numPages;i++){
   progress?.(i,doc.numPages);
   const page=await doc.getPage(i), v0=page.getViewport({scale:1});
   const view=page.getViewport({scale:Math.min(2.5,1150/Math.max(v0.width,v0.height))});
   const canvas=document.createElement('canvas');canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);
   await page.render({canvas,canvasContext:canvas.getContext('2d',{alpha:false}),viewport:view}).promise;
   const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.86));
   if(!blob)throw new Error('A page could not be rendered.');
   urls.push(URL.createObjectURL(blob));page.cleanup();canvas.width=0;canvas.height=0;
  }
  return urls.map((src,i)=>({src,alt:'PDF page '+(i+1)}));
 }catch(e){for(const u of urls)URL.revokeObjectURL(u);throw e}
 finally{await task.destroy()}
}
