// Original interactive drawings for the two studio entrances.
export function illustration(page,pixel){
 const book=page==='library', content=pixel?(book?
 `<g fill="#fff"><path d="M7 12h6V8h18v4h8V8h18v4h5v4h3v31H41v4H28v-4H4V16h3Z"/><path d="M10 13v29h18l6 4V15l-6-4H10m49 2v29H41l-7 4V15l7-4h18"/></g><path d="M14 19h5m2 0h6m-13 6h9m-8 6h12m13-12h10m-10 6h14m-14 6h8" stroke="#6cc5ff" stroke-width="4"/>`:
 `<path d="M11 29h21v21H11z" fill="#95dbff"/><path class="leaf" d="M36 5h21v21H36z" fill="#0752ff"/>`):
 (book?`<path opacity=".18" transform="translate(0 6)" d="M4 42Q18 39 34 49 49 39 65 42L61 9Q49 5 34 18 20 5 9 10Z"/>
 <path d="M3 42Q17 39 34 49Q49 39 65 42L61 9Q49 5 34 18Q20 5 9 10Z" fill="url(#spine)"/>
 <path d="M34 18v31" opacity=".2"/><path d="M9 11l-4 29q10-1 22 5" stroke="#fff" fill="none" stroke-width="2"/>
 <path class="leaf" d="M34 18Q45 5 60 7L62 39Q44 39 34 48Z" fill="#ffffff66" stroke="#1116"/>`:
 `<path d="M12 43L29 16 60 24 44 51Z" fill="#121212" opacity=".14" stroke="none"/>
 <path d="M6 45L21 21 48 27 32 51Z" fill="#9eaaa9"/><path class="leaf" d="M6 25L23 3 55 10 37 33Z" fill="url(#sheetprint)"/>`);
 return `<svg class="studio-icon" aria-hidden="true" viewBox="0 0 70 58" stroke="${pixel?'#003fce':'#111'}" stroke-width="${pixel?2:1.12}" stroke-linejoin="${pixel?'miter':'round'}" shape-rendering="${pixel?'crispEdges':'geometricPrecision'}"><defs><linearGradient id="${book?'spine':'sheetprint'}"><stop stop-color="#fff"/><stop offset=".48" stop-color="#c8cfce"/><stop offset=".51" stop-color="#eef3f3"/><stop offset="1" stop-color="#e5eeee"/></linearGradient></defs>${content}</svg>`;
}
export function reveal(reduced){
 let veil=document.getElementById('curtain');
 if(reduced){veil?.remove();return}
 if(!veil)return;
 const pixel=document.documentElement.dataset.theme==='pixel';
 if(pixel){
  const a=document.createElement('span');a.className='blinds';
  for(let i=0;i<26;i++){
    const el=document.createElement('i');el.style.setProperty('--delay',String(470+Math.round(Math.abs(i-12.5)*22+Math.sin(i*1.61)*95))+'ms');a.append(el)
  }
  veil.prepend(a);
 }
 const finish=()=>{veil.remove();window.removeEventListener('keydown',skip,true);window.removeEventListener('wheel',finish)};
 function skip(e){if(['Escape',' ','Enter','Tab'].includes(e.key)){if(e.key!=='Tab')e.preventDefault();finish()}}
 veil.onclick=finish;
 window.addEventListener('keydown',skip,true);
 window.addEventListener('wheel',finish,{passive:true});
 veil.classList.add('rolling');
 setTimeout(finish,1520);
}

