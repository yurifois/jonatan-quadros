// Monta o site a partir do dados.json. Rodar: node gerar.mjs
import fs from 'node:fs';
const {site,quadros}=JSON.parse(fs.readFileSync('dados.json','utf8'));
const base=site.endereco.replace(/\/+$/,'');
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const v=Date.now().toString(36);
const nome=q=>q.titulo||`Quadro ${q.numero}`;
const arq=q=>`quadros/quadro-${q.numero}.html`,url=q=>`${base}/${arq(q)}`;
const wa=t=>`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}`;
const ident=q=>q.titulo?`quadro "${q.titulo}"`:`Quadro ${q.numero}`;
const X='<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16"/></svg>';
const fechar=h=>`<a id="fechar" class="x" href="${h}" aria-label="Fechar e voltar">${X}</a>`;
const fundo=(r,q)=>`<div class="fundo" aria-hidden="true"><img src="${r}assets/quadros/mini/${q.numero}.webp" alt=""></div>`;
const waQuadro=q=>wa(`Olá, Jonatan! Tenho interesse no ${ident(q)}.\n${url(q)}`);
const waGeral=wa('Olá, Jonatan! Vi seu site e gostaria de falar sobre os quadros.');
const cabeca=(r,titulo,desc,end,img,w,h,alt,css)=>`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(titulo)}</title>
<meta name="description" content="${e(desc)}">
<meta name="theme-color" content="#000000">
<link rel="canonical" href="${e(end)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${e(site.artista)}">
<meta property="og:title" content="${e(titulo)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${e(end)}">
<meta property="og:image" content="${e(img)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="${w}">
<meta property="og:image:height" content="${h}">
<meta property="og:image:alt" content="${e(alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/webp" href="${r}assets/quadros/avatar.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Inter:wght@300;400;500&display=swap">
<link rel="stylesheet" href="${r}assets/css/base.css?${v}">
<link rel="stylesheet" href="${r}assets/css/${css}.css?${v}">`;
const topo=(r,cls,home)=>`<header${cls}>
  <a class="wordmark" href="${home}"${r?'':' data-inicio'}><img src="${r}assets/assinatura.webp" width="900" height="422" alt="${e(site.artista)}"></a>
  <button id="menuBtn" class="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu"><span class="menu-label">Menu</span><span class="bars"><i></i><i></i></span></button>
</header>
<div id="menu">
  <nav aria-label="Menu">
    <a href="${r}index.html"${r?'':' data-inicio'}>Início</a>
    <a href="${r}index.html#quadros"${r?'':' data-grid'}>Todos os quadros</a>
    <a href="${r}encomenda.html">Encomende o seu</a>
    <a href="${r}artista.html">O artista</a>
    <a href="${e(waGeral)}" target="_blank" rel="noopener">Falar no WhatsApp</a>
  </nav>
  <div class="addr">${e(site.artista)}<br>WhatsApp ${e(site.whatsappVisivel)}</div>
</div>`;
const miniW=q=>Math.round(760*Math.min(1,q.largura/q.altura)),miniH=q=>Math.round(760*Math.min(1,q.altura/q.largura));
const ar=q=>+(q.largura/q.altura).toFixed(4),alt=q=>`${nome(q)}: ${q.descricao}`;

/* pagina inicial */
const esfera=quadros.filter(q=>q.naEsfera),p1=quadros[0];
fs.writeFileSync('index.html',`${cabeca('',`${site.artista} | Quadros à venda`,`Conheça os ${quadros.length} quadros de ${site.artista}, à venda direto com o artista pelo WhatsApp.`,base+'/',`${base}/assets/quadros/previa/${p1.numero}.jpg`,p1.previaLargura,p1.previaAltura,alt(p1),'inicio')}
<script>/* a entrada pelo olho toca sempre que o site e aberto ou recarregado; so e pulada ao voltar de outra pagina do site */
try{const t=performance.getEntriesByType('navigation')[0]?.type;if(t!=='reload'&&(/^#(quadros|globo)$/.test(location.hash)||t==='back_forward'||document.referrer.startsWith(location.origin+'/')))document.documentElement.classList.add('direto')}catch(_){}</script>
</head>
<body class="locked">
<div id="splash"><div class="mark">${e(site.artista)}</div><div class="bar"><s id="bar"></s></div><div class="tag">Quadros à venda</div></div>
<div id="intro">
  <video id="film" src="assets/video/abertura.mp4" poster="assets/video/abertura.jpg" muted playsinline preload="auto" disablepictureinpicture aria-hidden="true"></video>
  <div class="fallback"></div><div class="veil"></div>
  <button class="skip" id="skip">Pular</button>
</div>
${topo('',' class="chrome"','#')}
<canvas id="fundo" width="48" height="30" aria-hidden="true"></canvas>
<main>
<div id="stage">
  <div id="world">
    <div id="orb"></div>
    <h1 id="headline"><span class="inner">${'Um olhar em cada quadro'.split(' ').map((w,i)=>`${i===3?'<br>':''}<span style="--i:${i}">${w}</span>`).join(' ')}</span></h1>
  </div>
</div>
<div class="vig"></div>
<section id="grid" tabindex="-1" aria-label="Todos os quadros">
<div class="rows">
${quadros.map(q=>`<a href="${arq(q)}" data-ar="${ar(q)}" data-grande="assets/quadros/grande/${q.numero}.webp"><figure><div class="tela"><img src="assets/quadros/mini/${q.numero}.webp" width="${miniW(q)}" height="${miniH(q)}" loading="lazy" decoding="async" alt="${e(q.descricao)}"></div><figcaption>${e(nome(q))}${q.vendido?' · Vendido':''}</figcaption></figure></a>`).join('\n')}
</div>
</section>
</main>
<div class="bio chrome">
  <div class="who"><img id="avatar" src="assets/quadros/avatar.webp" width="52" height="52" alt=""><b>${e(site.artista)}</b></div>
  <p>${e(site.resumo)} <br><a href="encomenda.html">Encomende o seu</a> <a href="artista.html">O artista</a></p>
</div>
<button class="colophon chrome" data-grid>Ver os ${quadros.length} quadros</button>
<button id="gridBtn" class="gridbtn" aria-label="Ver todos os quadros"><b></b><b></b><b></b><b></b></button>
<button id="fecharGrid" class="x" aria-label="Fechar e voltar para o globo">${X}</button>
<div class="cue chrome"><s></s>Arraste para girar</div>
<div id="lit" aria-hidden="true"><div class="plate"><img alt=""></div></div>
<div id="scrolltrack"></div>
<div id="dot"></div>
<script>window.QUADROS=${JSON.stringify(esfera.map(q=>({alt:alt(q),ar:ar(q),mini:`assets/quadros/mini/${q.numero}.webp`,grande:`assets/quadros/grande/${q.numero}.webp`,pagina:arq(q)}))).replace(/</g,'\\u003c')}</script>
<script src="assets/js/comum.js?${v}"></script>
<script src="assets/js/inicio.js?${v}"></script>
</body>
</html>
`);

/* uma pagina por quadro */
fs.mkdirSync('quadros',{recursive:true});
quadros.forEach((q,i)=>{
  const ant=quadros[(i-1+quadros.length)%quadros.length],prox=quadros[(i+1)%quadros.length];
  const local=x=>`quadro-${x.numero}.html`,src=`../assets/quadros/grande/${q.numero}.webp`;
  fs.writeFileSync(arq(q),`${cabeca('../',`${nome(q)} | ${site.artista}`,`${nome(q)}, de ${site.artista}. ${q.vendido?'Vendido.':'À venda direto com o artista pelo WhatsApp.'}`,url(q),`${base}/assets/quadros/previa/${q.numero}.jpg`,q.previaLargura,q.previaAltura,alt(q),'quadro')}
</head>
<body>
${fundo('../',q)}
${topo('../','','../index.html')}
${fechar('../index.html#quadros')}
<main>
  <button class="shot" style="--ar:${ar(q)}" aria-label="Ampliar a imagem"><img src="${src}" width="${q.largura}" height="${q.altura}" alt="${e(alt(q))}" fetchpriority="high"></button>
  <div class="meta">
    <h1>${e(nome(q))}</h1>
    <p class="where">${e(site.artista)}</p>${q.vendido?'\n    <p class="note">Vendido</p>':''}${q.texto?`\n    <p class="note">${e(q.texto)}</p>`:''}
    <div class="acoes">
    ${q.vendido?`<a class="comprar" href="${e(waGeral)}" target="_blank" rel="noopener">Falar com o artista</a>`:`<a class="comprar" href="${e(waQuadro(q))}" target="_blank" rel="noopener">Comprar pelo WhatsApp</a>`}
    </div>
    <p class="pedir">Quer um quadro feito para você? <a href="../encomenda.html">Encomende o seu</a></p>
    <nav class="voltas" aria-label="Outros quadros"><a href="${local(ant)}" rel="prev">Anterior</a><a href="${local(prox)}" rel="next">Próximo</a><a href="../index.html#quadros">Todos os quadros</a></nav>
  </div>
</main>
<dialog id="zoom" aria-label="Imagem ampliada"><button class="x" aria-label="Fechar a imagem">${X}</button><img src="${src}" loading="lazy" alt="${e(alt(q))}"></dialog>
<div id="dot"></div>
<script src="../assets/js/comum.js?${v}"></script>
<script src="../assets/js/quadro.js?${v}"></script>
</body>
</html>
`);
});
/* pagina do artista */
const topoSimples=topo('','','index.html').replaceAll(' data-inicio','').replaceAll(' data-grid','');
const capa=quadros.find(q=>q.numero==='11')||p1;
fs.writeFileSync('artista.html',`${cabeca('',`O artista | ${site.artista}`,site.sobre[0],base+'/artista.html',`${base}/assets/quadros/previa/${capa.numero}.jpg`,capa.previaLargura,capa.previaAltura,alt(capa),'quadro')}
</head>
<body>
${fundo('',capa)}
${topoSimples}
${fechar('index.html#globo')}
<main>
  <a class="shot" style="--ar:${ar(capa)};cursor:pointer" href="${arq(capa)}" aria-label="Ver o ${e(nome(capa))}"><img src="assets/quadros/grande/${capa.numero}.webp" width="${capa.largura}" height="${capa.altura}" alt="${e(alt(capa))}"></a>
  <div class="meta">
    <h1>${e(site.artista)}</h1>
    <p class="where">Gramado, Rio Grande do Sul</p>
    ${site.sobre.map(t=>`<p class="note">${e(t)}</p>`).join('\n    ')}
    <nav class="voltas" style="margin:22px 0 26px" aria-label="Mais"><a href="https://www.instagram.com/${site.instagram}/" target="_blank" rel="noopener">Instagram @${site.instagram}</a><a href="index.html#quadros">Todos os quadros</a></nav>
    <a class="comprar" href="${e(waGeral)}" target="_blank" rel="noopener">Falar com o artista</a>
  </div>
</main>
<div id="dot"></div>
<script src="assets/js/comum.js?${v}"></script>
<script src="assets/js/quadro.js?${v}"></script>
</body>
</html>
`);
/* pagina de encomendas */
const enc=quadros.find(q=>q.numero==='04')||p1;
fs.writeFileSync('encomenda.html',`${cabeca('',`Encomende um quadro | ${site.artista}`,site.encomenda[0],base+'/encomenda.html',`${base}/assets/quadros/previa/${enc.numero}.jpg`,enc.previaLargura,enc.previaAltura,alt(enc),'quadro')}
</head>
<body>
${fundo('',enc)}
${topoSimples}
${fechar('index.html#globo')}
<main>
  <a class="shot" style="--ar:${ar(enc)};cursor:pointer" href="${arq(enc)}" aria-label="Ver o quadro ${e(nome(enc))}"><img src="assets/quadros/grande/${enc.numero}.webp" width="${enc.largura}" height="${enc.altura}" alt="${e(alt(enc))}"></a>
  <div class="meta">
    <h1>Encomende um quadro</h1>
    ${site.encomenda.map(t=>`<p class="note">${e(t)}</p>`).join('\n    ')}
    <form id="pedido">
      <fieldset><legend>O que você quer no quadro?</legend>
        ${['Retrato','Animal','Personagem','Paisagem','Outra ideia'].map(t=>`<label class="op"><input type="radio" name="tipo" value="${t}"><span>${t}</span></label>`).join('\n        ')}
      </fieldset>
      <label class="rot" for="ideia">Conte sua ideia</label>
      <textarea id="ideia" name="ideia" maxlength="600" placeholder="Ex.: um retrato do meu cachorro"></textarea>
      <a id="enviar" class="comprar" href="${e(wa('Olá, Jonatan! Gostaria de encomendar um quadro.'))}" target="_blank" rel="noopener">Pedir pelo WhatsApp</a>
    </form>
  </div>
</main>
<div id="dot"></div>
<script src="assets/js/comum.js?${v}"></script>
<script src="assets/js/quadro.js?${v}"></script>
<script src="assets/js/encomenda.js?${v}"></script>
</body>
</html>
`);
console.log(`Pronto: página inicial + ${quadros.length} quadros.`);
if(base.endsWith('.example'))console.log('Aviso: falta trocar "endereco" no dados.json pelo endereço real do site.');
