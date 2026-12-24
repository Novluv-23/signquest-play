import {opening} from './companions.mjs?v=10';
// Original interactive drawings for the two studio entrances.
export function illustration(page){
 const book=page==='library', content=(book?`<path opacity=".18" transform="translate(0 6)" d="M4 42Q18 39 34 49 49 39 65 42L61 9Q49 5 34 18 20 5 9 10Z"/>
 <path d="M3 42Q17 39 34 49Q49 39 65 42L61 9Q49 5 34 18Q20 5 9 10Z" fill="url(#spine)"/>
 <path d="M34 18v31" opacity=".2"/><path d="M9 11l-4 29q10-1 22 5" stroke="#fff" fill="none" stroke-width="2"/>
 <path class="leaf" d="M34 18Q45 5 60 7L62 39Q44 39 34 48Z" fill="#ffffff66" stroke="#1116"/>`:
 `<path d="M12 43L29 16 60 24 44 51Z" fill="#121212" opacity=".14" stroke="none"/>
 <path d="M6 45L21 21 48 27 32 51Z" fill="#9eaaa9"/><path class="leaf" d="M6 25L23 3 55 10 37 33Z" fill="url(#sheetprint)"/>`);
 return `<svg class="studio-icon" aria-hidden="true" viewBox="0 0 70 58" stroke="#111" stroke-width="1.12" stroke-linejoin="round" shape-rendering="geometricPrecision"><defs><linearGradient id="${book?'spine':'sheetprint'}"><stop stop-color="#fff"/><stop offset=".48" stop-color="#c8cfce"/><stop offset=".51" stop-color="#eef3f3"/><stop offset="1" stop-color="#e5eeee"/></linearGradient></defs>${content}</svg>`;
}
export function reveal(reduced){
 let veil=document.getElementById('curtain');
 if(reduced){veil?.remove();return}
 if(!veil)return;
 const finish=()=>{veil.remove();window.removeEventListener('keydown',skip,true);window.removeEventListener('wheel',finish)};
 function skip(e){if(['Escape',' ','Enter','Tab'].includes(e.key)){if(e.key!=='Tab')e.preventDefault();finish()}}
 veil.onclick=finish;
 window.addEventListener('keydown',skip,true);
 window.addEventListener('wheel',finish,{passive:true});
 const images=[...veil.querySelectorAll('.sq-face')];
 for(const id of ['star','cloud']){
  const img=new Image();img.src='./wave-'+id+'.webp?v=10';images.push(img);
 }
 // Skip a broken intro instead of showing a head without its body.
 const limit=setTimeout(finish,3600);
 Promise.all(images.map(img=>img.decode())).then(()=>{
  clearTimeout(limit);
  if(!veil.isConnected)return;
  veil.classList.add('rolling');
  opening(veil);
  setTimeout(finish,3560);
 },finish);
}

