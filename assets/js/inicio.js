(()=>{
const $=s=>document.querySelector(s),B=document.body,root=document.documentElement,Q=window.QUADROS,N=Q.length;
const stage=$('#stage'),world=$('#world'),orb=$('#orb'),head=$('#headline'),direto=root.classList.contains('direto');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const tilt=-4;let spin=0,mexeu=false;
let W=innerWidth,H=innerHeight,R=300,persp=1150,revelado=false;

/* ---------- esfera ---------- */
const GA=Math.PI*(3-Math.sqrt(5));
const cards=Q.map((q,i)=>{
  const y=1-(i/(N-1))*2,r=Math.sqrt(Math.max(0,1-y*y)),t=i*GA,x=Math.cos(t)*r,z=Math.sin(t)*r;
  const el=document.createElement('div');el.className='card';el.dataset.idx=i;
  const f=document.createElement('figure'),im=new Image();im.alt=q.alt;im.draggable=false;f.append(im);el.append(f);orb.append(el);
  return{el,im,x,y,z,lat:Math.asin(y)*180/Math.PI,lon:Math.atan2(x,z)*180/Math.PI,o:-1,d:-1};
});
function layout(force){ // refaz medidas quando a janela muda
  const w=innerWidth,h=innerHeight;
  if(!force&&Math.abs(w-W)<20&&Math.abs(h-H)<20)return;
  W=w;H=h;
  const p=W<=380,m=W<=640,hr=p?.38:m?.42:.46,wr=p?.48:m?.52:.58,piso=p?108:m?120:155;
  R=Math.max(piso,Math.min(480,H*hr,W*wr));root.style.setProperty('--assina',Math.round(R*(m?1.34:1.4))+'px');
  const cw=Math.round(Math.max(72,R*(p?.44:m?.46:.47))*1.1);
  persp=p?620:m?760:W<=900?920:1150;root.style.setProperty('--persp',persp+'px');
  cards.forEach((c,i)=>{ // mesma area para todos, sem cortar a pintura
    const ar=Q[i].ar,lw=cw*Math.sqrt(ar/1.5),lh=lw/ar,s=c.el.style;
    s.width=lw+'px';s.height=lh+'px';s.marginLeft=-lw/2+'px';s.marginTop=-lh/2+'px';
    c.t=`translate3d(${c.x*R}px,${-c.y*R}px,${c.z*R}px) rotateY(${c.lon}deg) rotateX(${c.lat}deg)`;
  });
  if(!mexeu)giroInicial();
}
const LIM=72;let camZ=0,dragX=0,dragY=0,velX=0,velY=0,arrastando=false,foco=-1;

/* fundo: as cores do quadro que esta na frente (ou sob o mouse) tomam a tela aos poucos */
const fx=$('#fundo').getContext('2d');let sobre=-1,tinta=null,resta=0,tempo=0;
fx.fillStyle='#000';fx.fillRect(0,0,48,30);
function pintaFundo(im,agora){
  if(!im.complete||!im.naturalWidth)return;
  if(im!==tinta){tinta=im;resta=130}
  if(!agora&&(!resta||++tempo%2))return;
  if(resta)resta--;
  const a=im.naturalWidth/im.naturalHeight,w=Math.max(48,30*a),h=w/a;
  fx.globalAlpha=agora?1:.045;fx.drawImage(im,(48-w)/2,(30-h)/2,w,h);
}
stage.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&!arrastando){const c=e.target.closest('.card');sobre=c?+c.dataset.idx:-1}});
stage.addEventListener('pointerleave',()=>sobre=-1);
function quadroDeCamera(){
  const lit=B.classList.contains('lit');
  if(!arrastando&&!lit){dragX+=velX;dragY+=velY;velX*=.94;velY*=.94;if(Math.abs(velX)<.002)velX=0;if(Math.abs(velY)<.002)velY=0}
  // inclina ate LIM graus; depois disso cede como elastico e volta sozinho, sem parada seca
  const passou=tilt+dragY-clamp(tilt+dragY,-LIM,LIM);
  if(passou&&!arrastando&&!lit){velY*=.6;dragY-=passou*.14}
  const p=clamp(scrollY/(H*.16),0,1);camZ+=(p*Math.min(64,R*.12)-camZ)*.075;
  const sx=tilt+dragY,sy=spin+dragX;
  // cada quadro e projetado sozinho e empilhado pela profundidade: passa inteiro na frente
  // ou inteiro atras da frase, que fica no centro do globo, e nunca corta uma letra
  const giro=`perspective(${persp}px) translateZ(${camZ}px) rotateX(${sx}deg) rotateY(${sy}deg) `;
  head.style.transform=`scale(${persp/(persp-camZ)})`;
  head.style.opacity=Math.max(0,1-p*.55);
  if(revelado)B.classList.toggle('deep',p>.35);
  const a=sx*Math.PI/180,b=sy*Math.PI/180,sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b),near=persp*.66,shade=1-Math.min(1,p*1.6);
  let frente=0,maior=-2;
  cards.forEach((c,i)=>{
    const z0=-c.x*sb+c.z*cb,zf=-c.y*sa+z0*ca,abs=zf*R+camZ;
    c.el.style.transform=giro+c.t;const zi=1000+Math.round(zf*900);if(zi!==c.zi){c.zi=zi;c.el.style.zIndex=zi}
    if(zf>maior){maior=zf;frente=i}
    let d=shade*(1-(.14+.86*Math.pow(clamp((zf+1)/2,0,1),.85))),o=abs>near?Math.max(0,1-(abs-near)/190):1;
    if(lit){d=Math.min(1,d+.78);if(i===foco)o=0}
    d=Math.round(d*200)/200;o=Math.round(o*200)/200;
    if(d!==c.d){c.d=d;c.el.style.setProperty('--d',d)}
    if(o!==c.o){c.o=o;c.el.style.opacity=o}
  });
  if(!lit)pintaFundo(cards[sobre>=0?sobre:frente].im);
}
// posicao inicial: escolhe o giro em que nenhum quadro da frente tampa a frase
function giroInicial(){
  const a=tilt*Math.PI/180,sa=Math.sin(a),ca=Math.cos(a),mw=head.firstElementChild.offsetWidth/2,mh=head.firstElementChild.offsetHeight/2;let melhor=1e9;
  for(let g=0;g<360;g+=2){
    const b=g*Math.PI/180,sb=Math.sin(b),cb=Math.cos(b);let t=0;
    cards.forEach(c=>{const z0=-c.x*sb+c.z*cb,y=-c.y*ca-z0*sa,x=c.x*cb+c.z*sb,z=-c.y*sa+z0*ca;if(z<0)return;
      const k=persp/(persp-z*R),w=parseFloat(c.el.style.width)/2*k,h=parseFloat(c.el.style.height)/2*k,X=x*R*k,Y=y*R*k;
      t+=Math.max(0,Math.min(X+w,mw)-Math.max(X-w,-mw))*Math.max(0,Math.min(Y+h,mh)-Math.max(Y-h,-mh))*(1+3*Math.max(0,1-Math.abs(X)/mw))});
    if(t<melhor-1){melhor=t;spin=g}
  }
}
const laco=()=>{if(!B.classList.contains('gridview')||!revelado)quadroDeCamera();requestAnimationFrame(laco)};
layout(true);quadroDeCamera();requestAnimationFrame(laco);
addEventListener('resize',()=>layout());
addEventListener('orientationchange',()=>setTimeout(()=>layout(true),220));
visualViewport?.addEventListener('resize',()=>layout());
addEventListener('scroll',()=>{const m=innerHeight*.16;if(scrollY>m+1)scrollTo(0,m)},{passive:true});

/* ---------- arrastar ---------- */
let g=null;const folga=matchMedia('(pointer:coarse)').matches?14:6;
stage.addEventListener('pointerdown',e=>{
  if(B.classList.contains('lit')||e.button>0||(g&&!e.isPrimary))return; // um toque novo sempre assume, mesmo se o fim do anterior se perdeu
  g={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,card:e.target.closest('.card'),toque:e.pointerType==='touch',on:e.pointerType!=='touch',mov:0};
  velX=velY=0;mexeu=true;if(g.on){arrastando=true;stage.classList.add('drag');stage.setPointerCapture(e.pointerId)}
});
stage.addEventListener('pointermove',e=>{
  if(!g||e.pointerId!==g.id)return;
  const tx=e.clientX-g.x,ty=e.clientY-g.y;g.mov=Math.max(g.mov,Math.hypot(tx,ty));
  if(!g.on){if(Math.hypot(tx,ty)<8)return;g.on=arrastando=true;g.lx=e.clientX;g.ly=e.clientY;stage.setPointerCapture(e.pointerId)}
  velX=(e.clientX-g.lx)*.13;velY=-(e.clientY-g.ly)*.13;
  const s=tilt+dragY,fora=Math.abs(s)-LIM;if(fora>0&&s*velY>0)velY*=Math.max(.12,1-fora/16);
  dragX+=velX;dragY+=velY;g.lx=e.clientX;g.ly=e.clientY;
});
const solta=(e,cancelou)=>{
  if(!g||e.pointerId!==g.id)return;const {card,mov}=g;g=null;arrastando=false;stage.classList.remove('drag');
  if(!cancelou&&mov<=folga){velX=velY=0;if(card){const i=+card.dataset.idx;foco=i;abrir(card.firstChild,cards[i].im,Q[i])}}
};
stage.addEventListener('pointerup',e=>solta(e));stage.addEventListener('pointercancel',e=>solta(e,true));stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)solta(e,true)});
addEventListener('keydown',e=>{if(!revelado||B.className.match(/lit|gridview|menu/))return;if(/^Arrow(Left|Right)$/.test(e.key))mexeu=true;if(e.key==='ArrowLeft')velX=-1.6;if(e.key==='ArrowRight')velX=1.6});

/* ---------- abrir: o quadro vem para a frente e a pagina dele carrega ---------- */
const lit=$('#lit'),plate=$('.plate'),pimg=plate.firstElementChild;
function abrir(origem,img,q){
  if(B.classList.contains('lit'))return;
  const r=origem.getBoundingClientRect(),h=Math.min(H-150,(W*.86)/q.ar),w=h*q.ar;
  pintaFundo(img,true);pimg.src=img.currentSrc||img.src;plate.style.width=w+'px';plate.style.height=h+'px';
  const s=Math.max(.04,r.width/w),dx=r.left+r.width/2-W/2,dy=r.top+r.height/2-H/2;
  plate.style.transition='none';plate.style.transform=`translate(${dx}px,${dy}px) scale(${s})`;plate.style.opacity=0;
  B.classList.add('lit');plate.offsetWidth;plate.style.transition=plate.style.transform=plate.style.opacity='';
  new Image().src=q.grande;
  sessionStorage.setItem('volta',B.classList.contains('gridview')?'#quadros':'#globo');sessionStorage.setItem('lugar',JSON.stringify([dragX,dragY,spin,$('#grid').scrollTop]));
  setTimeout(()=>location.href=q.pagina,matchMedia('(prefers-reduced-motion:reduce)').matches?60:640);
}
addEventListener('pageshow',e=>{if(e.persisted){B.classList.remove('lit');foco=-1}});

/* ---------- galeria plana ---------- */
const grade=$('#grid'),gb=$('#gridBtn');
function galeria(on){B.classList.toggle('gridview',on);stage.inert=on;if(on)grade.focus({preventScroll:true})}
gb.addEventListener('click',()=>galeria(true));$('#fecharGrid').addEventListener('click',()=>galeria(false));
document.querySelectorAll('[data-grid]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();galeria(true)}));
document.querySelectorAll('[data-inicio]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();galeria(false);scrollTo({top:0,behavior:'smooth'})}));
grade.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();foco=-1;
  abrir(a.querySelector('.tela'),a.querySelector('img'),{ar:+a.dataset.ar,pagina:a.getAttribute('href'),grande:a.dataset.grande})});
addEventListener('keydown',e=>{if(e.key==='Escape'&&B.classList.contains('gridview'))galeria(false)});

/* ---------- carregamento, video e revelacao ---------- */
const intro=$('#intro'),film=$('#film'),splash=$('#splash'),bar=$('#bar');
let feitos=0;const total=N+(direto?0:1);
const mais=()=>{feitos++;if(bar)bar.style.transform=`scaleX(${feitos/total})`;if(feitos>=total)pronto()};
let pronto;const tudo=new Promise(r=>pronto=r);
cards.forEach((c,i)=>{let u=false;const ok=()=>{if(!u){u=true;mais()}};c.im.onload=()=>{c.im.classList.add('in');ok()};c.im.onerror=ok;c.im.src=Q[i].mini});
const espera=ms=>new Promise(r=>setTimeout(r,ms));
let revelando=false;
async function revelar(){
  if(revelando)return;revelando=true;
  intro.classList.add('closing');B.classList.remove('locked');root.style.overflow='';layout(true);
  if(!direto)await espera(1000);
  layout(true);revelado=true;B.classList.add('revealed');intro.classList.add('gone');setTimeout(()=>{film.pause();intro.remove()},700);
}
if(direto){
  intro.remove();splash.remove();B.classList.remove('locked');revelado=revelando=true;
  if(location.hash==='#quadros')galeria(true);
  try{ // volta para o mesmo ponto de onde a pessoa saiu
    const l=JSON.parse(sessionStorage.getItem('lugar'));sessionStorage.removeItem('lugar');
    if(l&&location.hash){[dragX,dragY,spin]=l;mexeu=true;requestAnimationFrame(()=>$('#grid').scrollTop=l[3])}
  }catch(_){}
  if(location.hash)history.replaceState(null,'',location.pathname+location.search); // recarregar toca a entrada de novo
  requestAnimationFrame(()=>B.classList.add('revealed'));
}else{
  root.style.overflow='hidden';scrollTo(0,0);
  film.muted=film.defaultMuted=true;film.playsInline=true;film.setAttribute('webkit-playsinline','');
  let filmeVisto=false,semVideo=false,comecou=false;const viu=()=>{if(!filmeVisto){filmeVisto=true;mais()}};
  const erro=()=>{semVideo=true;intro.classList.add('novideo');viu();if(comecou)setTimeout(revelar,1300)};
  film.addEventListener('canplaythrough',viu);film.addEventListener('loadeddata',viu);film.addEventListener('error',erro);
  if(film.error)erro();else if(film.readyState>=2)viu();
  film.addEventListener('play',()=>film.playbackRate=2);
  film.addEventListener('ended',revelar);
  film.addEventListener('playing',()=>{if(comecou)setTimeout(revelar,Math.max(300,(film.duration-film.currentTime-.45)/2*1000))});
  $('#skip').addEventListener('click',revelar);
  const toca=()=>{if(film.currentTime>.05)film.currentTime=0;film.playbackRate=2;return film.play().catch(()=>{})};
  Promise.all([Promise.race([tudo,espera(9000)]),espera(1150)]).then(()=>{
    bar.style.transform='scaleX(1)';splash.classList.add('out');setTimeout(()=>splash.remove(),950);comecou=true;
    setTimeout(revelar,14000);
    if(semVideo)return setTimeout(revelar,1300);
    toca();['pointerdown','keydown','touchstart'].forEach(t=>addEventListener(t,()=>{if(film.paused&&!revelando)toca()},{once:true}));
    setTimeout(()=>{if(film.paused)revelar()},2600);
  });
}
})();
