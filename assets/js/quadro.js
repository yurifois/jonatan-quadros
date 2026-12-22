// ampliar a imagem e fechar a pagina (X ou tecla Esc)
(()=>{
const x=document.getElementById('fechar'),z=document.getElementById('zoom'),shot=document.querySelector('button.shot');
let volta=null;try{volta=sessionStorage.getItem('volta')}catch(_){}
if(volta)x.href=x.getAttribute('href').split('#')[0]+volta;
if(z){
  shot.addEventListener('click',()=>{z.showModal();z.scrollTo((z.scrollWidth-z.clientWidth)/2,(z.scrollHeight-z.clientHeight)/3)});
  z.addEventListener('click',()=>z.close());
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!z?.open)x.click()});
})();
