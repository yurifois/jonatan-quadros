// menu e cursor: usados na pagina inicial e nas paginas dos quadros
(()=>{
const b=document.body,btn=document.getElementById('menuBtn'),menu=document.getElementById('menu');
window.menuAberto=on=>{b.classList.toggle('menu',on);btn.setAttribute('aria-expanded',on);btn.setAttribute('aria-label',on?'Fechar menu':'Abrir menu');menu.inert=!on};
menu.inert=true;
btn.addEventListener('click',()=>menuAberto(!b.classList.contains('menu')));
menu.addEventListener('click',e=>{if(e.target.closest('a'))menuAberto(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&b.classList.contains('menu')){menuAberto(false);btn.focus();e.stopImmediatePropagation()}});
const dot=document.getElementById('dot');
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  let x=0,y=0,tx=0,ty=0,vivo=false;
  addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;if(!vivo){vivo=true;x=tx;y=ty;dot.classList.add('on');requestAnimationFrame(anda)}
    dot.classList.toggle('wide',!!e.target.closest?.('.card,a,button,#grid figure'))});
  const anda=()=>{x+=(tx-x)*.2;y+=(ty-y)*.2;dot.style.transform=`translate3d(${x}px,${y}px,0)`;requestAnimationFrame(anda)};
}
})();
