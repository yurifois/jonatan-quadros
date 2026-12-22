// monta a mensagem do WhatsApp com o que a pessoa escolheu
(()=>{
const f=document.getElementById('pedido'),a=document.getElementById('enviar');
const monta=()=>{
  const t=f.querySelector('input:checked')?.value,i=f.ideia.value.trim();
  let m='Olá, Jonatan! Gostaria de encomendar um quadro.';
  if(t)m+=`\nTipo: ${t}`;if(i)m+=`\nMinha ideia: ${i}`;
  m+='\nVou enviar a imagem de referência aqui na conversa.';
  a.href=a.href.split('?')[0]+'?text='+encodeURIComponent(m);
};
f.addEventListener('input',monta);f.addEventListener('submit',e=>e.preventDefault());monta();
})();
