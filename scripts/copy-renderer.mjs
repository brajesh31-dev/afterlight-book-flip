import {cp,mkdir,readdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url),p=new URL('node_modules/pdfjs-dist/',root),dest=new URL('vendor/pdfjs/',root);
await mkdir(dest,{recursive:true});
for(const name of ['pdf.mjs','pdf.worker.mjs'])await cp(new URL('build/'+name,p),new URL(name,dest));
for(const name of ['cmaps','standard_fonts','wasm'])await cp(new URL(name,p),new URL(name,dest),{recursive:true});
await cp(new URL('LICENSE',p),new URL('LICENSE',dest));
console.log('Prepared local PDF.js worker and resources');
