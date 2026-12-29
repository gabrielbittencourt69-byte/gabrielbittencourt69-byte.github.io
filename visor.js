const raiz=document.documentElement;raiz.classList.add('js');

// Tela de abertura: espera a fonte, mostra o nome e passa para o site; clique, tecla ou rolagem adiantam
if(raiz.classList.contains('intro'))(async()=>{
  const espera=t=>new Promise(r=>setTimeout(r,t)),gestos=['pointerdown','keydown','wheel','touchmove'];
  let pula;const gesto=new Promise(r=>pula=r);gestos.forEach(g=>addEventListener(g,pula,{passive:true}));
  await Promise.race([document.fonts.load('400 1em "Host Grotesk"').catch(()=>{}),espera(1200)]);
  raiz.classList.add('toca');
  await Promise.race([gesto,espera(2000)]);
  gestos.forEach(g=>removeEventListener(g,pula));
  raiz.classList.add('sai');
  await espera(1450);raiz.classList.remove('intro','toca','sai');
})();

// A frase do Sobre acende na ordem de leitura conforme a página rola
(()=>{
  const frase=document.querySelector('.frase'),ps=[...frase.querySelectorAll('span')],lim=x=>Math.min(1,Math.max(0,x));let pede=0;
  const pinta=()=>{pede=0;const h=innerHeight,q=frase.getBoundingClientRect();if(q.bottom<-h||q.top>h*2)return;
    const n=lim((h*.9-q.top)/(h*.4+q.height*.5))*(ps.length+5);ps.forEach((s,i)=>s.style.setProperty('--o',(.2+.8*lim((n-i)/5)).toFixed(3)))};
  const agenda=()=>{pede||=requestAnimationFrame(pinta)};
  addEventListener('scroll',agenda,{passive:true});addEventListener('resize',agenda);pinta();
})();

// Versão clara ou escura: a escolha fica guardada no navegador
const pintaTema=claro=>{raiz.classList.toggle('claro',claro);document.querySelector('meta[name=theme-color]').content=claro?'#ffffff':'#0d0d0d'};
document.querySelector('.tema').onclick=()=>{
  const claro=!raiz.classList.contains('claro');
  try{localStorage.setItem('tema',claro?'claro':'escuro')}catch(e){}
  transicao(()=>pintaTema(claro));
};
addEventListener('pageshow',e=>{if(e.persisted)try{pintaTema(localStorage.getItem('tema')==='claro')}catch(e){}});

// Visor em tela cheia
const fotos=[...document.querySelectorAll('.linha a')],visor=document.querySelector('dialog'),
 img=visor.querySelector('img'),conta=visor.querySelector('.conta');let atual=0;
const mini=()=>fotos[atual].querySelector('img');
function transicao(f){
  if(!document.startViewTransition){f();return Promise.resolve()}
  const t=document.startViewTransition(f);t.ready.catch(()=>{});return t.finished.catch(()=>{});
}
async function carregar(){
  const a=fotos[atual];
  img.style.setProperty('--p',a.style.getPropertyValue('--p'));
  img.style.setProperty('--w',a.style.getPropertyValue('--w'));
  img.src=a.href;img.alt=mini().alt;
  conta.textContent=`${atual+1} / ${fotos.length}`;
  await Promise.race([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,600))]);
  for(const n of [1,-1])new Image().src=fotos[(atual+n+fotos.length)%fotos.length].href;
}
function abrir(i){
  atual=i;const m=mini();m.style.viewTransitionName='foto';
  transicao(async()=>{m.style.viewTransitionName='';visor.showModal();raiz.style.overflow='hidden';await carregar()});
}
function ir(n){atual=(atual+n+fotos.length)%fotos.length;transicao(carregar)}
function fechar(){
  if(!visor.open)return;const m=mini(),a=fotos[atual];
  transicao(()=>{visor.close();raiz.style.overflow='';
    a.scrollIntoView({block:'nearest',behavior:'instant'});a.focus({preventScroll:true});m.style.viewTransitionName='foto';
  }).then(()=>{m.style.viewTransitionName=''});
}
fotos.forEach((a,i)=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();abrir(i)}));
visor.querySelector('.fechar').onclick=fechar;
visor.querySelector('.ant').onclick=()=>ir(-1);
visor.querySelector('.prox').onclick=()=>ir(1);
visor.addEventListener('cancel',e=>{e.preventDefault();fechar()});
visor.addEventListener('close',()=>{raiz.style.overflow=''});
visor.addEventListener('keydown',e=>{if(e.key==='ArrowRight')ir(1);if(e.key==='ArrowLeft')ir(-1)});
const palco=visor.querySelector('.palco');let x0=null,y0;
palco.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
palco.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],d=t.clientX-x0;
  if(Math.abs(d)>50&&Math.abs(d)>Math.abs(t.clientY-y0))ir(d<0?1:-1);x0=null});
