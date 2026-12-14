// Se a foto ainda não existir, mostra apenas o fundo verde
const foto = document.getElementById('foto-lia');
const esconderFoto = () => { foto.hidden = true; };
foto.addEventListener('error', esconderFoto);
if (foto.complete && !foto.naturalWidth) esconderFoto();

const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

// Elementos surgindo durante a rolagem
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observador = new IntersectionObserver((itens) => {
    itens.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add('visivel');
      observador.unobserve(item.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.surge').forEach((el) => observador.observe(el));
}

// Neve
const tela = document.getElementById('neve');
const ctx = tela.getContext('2d');
let flocos = [];
let quadro;

function preparar() {
  tela.width = tela.clientWidth;
  tela.height = tela.clientHeight;
  const total = Math.min(60, Math.round(tela.width / 14)); // quantidade de neve
  flocos = Array.from({ length: total }, () => ({
    x: Math.random() * tela.width,
    y: Math.random() * tela.height,
    r: Math.random() * 1.8 + 0.6,
    v: Math.random() * 0.4 + 0.2
  }));
}

function nevar() {
  ctx.clearRect(0, 0, tela.width, tela.height);
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ctx.beginPath();
  flocos.forEach((f) => {
    f.y += f.v;
    f.x += Math.sin(f.y / 40) * 0.25;
    if (f.y > tela.height) f.y = -5;
    ctx.moveTo(f.x + f.r, f.y);
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
  });
  ctx.fill();
  quadro = requestAnimationFrame(nevar);
}

function iniciar() {
  cancelAnimationFrame(quadro);
  if (semMovimento.matches) return;
  preparar();
  nevar();
}

let largura = window.innerWidth;
window.addEventListener('resize', () => {
  // ignora a barra do navegador que aparece e some no celular
  if (window.innerWidth === largura) return;
  largura = window.innerWidth;
  iniciar();
});
semMovimento.addEventListener?.('change', iniciar);
iniciar();

// Carrossel: botões (no celular também dá para arrastar)
const carrossel = document.querySelector('.carrossel');
carrossel.querySelectorAll('img').forEach((img) => {
  const esconder = () => { img.hidden = true; };
  img.addEventListener('error', esconder);
  if (img.complete && !img.naturalWidth) esconder();
});
function mover(direcao) {
  const passo = carrossel.clientWidth + 16;
  const total = carrossel.children.length;
  const atual = Math.round(carrossel.scrollLeft / passo);
  const proximo = (atual + direcao + total) % total;
  carrossel.scrollTo({ left: proximo * passo, behavior: semMovimento.matches ? 'auto' : 'smooth' });
}

// Troca automática: pausa pelo botão ou enquanto a pessoa toca nas fotos
const pausa = document.getElementById('pausa');
let pausado = semMovimento.matches;
let tocando = false;
let relogio;

function agendar() {
  clearInterval(relogio);
  pausa.textContent = pausado ? '▶' : '❚❚';
  pausa.setAttribute('aria-label', pausado ? 'Passar fotos automaticamente' : 'Pausar fotos');
  if (pausado) return;
  relogio = setInterval(() => {
    if (!tocando && !document.hidden) mover(1);
  }, 4000); // tempo de cada foto, em milissegundos
}

pausa.addEventListener('click', () => { pausado = !pausado; agendar(); });
carrossel.addEventListener('pointerdown', () => { tocando = true; });
['pointerup', 'pointercancel'].forEach((e) => window.addEventListener(e, () => {
  if (!tocando) return;
  tocando = false;
  agendar();
}));
document.querySelectorAll('[data-passo]').forEach((botao) => {
  botao.addEventListener('click', () => { mover(Number(botao.dataset.passo)); agendar(); });
});
agendar();

// Ajusta cada foto para os quatro cantos caberem no círculo, sem cortes
carrossel.querySelectorAll('img').forEach((img) => {
  const ajustar = () => {
    if (!img.naturalWidth) return;
    const diagonal = Math.hypot(img.naturalWidth, img.naturalHeight);
    img.style.width = `${(img.naturalWidth / diagonal) * 100}%`;
    img.style.height = `${(img.naturalHeight / diagonal) * 100}%`;
    img.parentElement.style.setProperty('--fundo', `url("${img.getAttribute('src')}")`);
  };
  img.addEventListener('load', ajustar);
  if (img.complete) ajustar();
});