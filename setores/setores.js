/* telefone das páginas de setor (o da página inicial fica no index.html) */
const FONE = '5585987348818';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 820px)');
const setor = document.body.dataset.setor;
const wa = m => 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(m);
const track = (ev, d) => { if (typeof gtag === 'function') gtag('event', ev, d || {}); };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

$$('.js-wa').forEach(a => { a.href = wa('Olá! Vim pela página de ' + setor + ' do site e quero falar com um contador da Ordnas.'); a.target = '_blank'; a.rel = 'noopener'; a.addEventListener('click', () => track('clique_whatsapp', { setor })); });
$('#ano').textContent = new Date().getFullYear();

/* topo */
const top_ = $('.top'); let lastY = scrollY;
const onScroll = () => {
  const y = Math.max(0, scrollY); top_.classList.toggle('scrolled', y > 40);
  if (y < 80) top_.classList.remove('hide'); else if (Math.abs(y - lastY) > 6) top_.classList.toggle('hide', y > lastY); else return;
  lastY = y;
};
onScroll(); addEventListener('scroll', onScroll, { passive: true });

/* entradas */
const see = (els, fn, th) => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold: th }); els.forEach(x => io.observe(x)); };
see($$('.rv'), e => e.classList.add('in'), .1);
see([$('.xray')], e => e.classList.add('go'), .35);

/* linha da estratégia acompanha a rolagem */
{
  const box = $('.steps'), fill = box.querySelector('.fill'), items = [...box.querySelectorAll('li')]; let live = false, cur = 0;
  if (calm) items.forEach(i => i.classList.add('on'));
  else {
    const loop = () => {
      const r = box.getBoundingClientRect(), p = clamp((innerHeight * .62 - r.top) / r.height); cur += (p - cur) * .14;
      fill.style.transform = 'scaleY(' + cur.toFixed(4) + ')';
      items.forEach(i => i.classList.toggle('on', cur * r.height + 4 >= i.offsetTop));
      if (live) requestAnimationFrame(loop);
    };
    new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) requestAnimationFrame(loop); }).observe(box);
  }
}

/* formulário */
const form = $('#lead');
$$('.js-go').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); track('clique_ir_formulario', { setor });
  form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: small.matches ? 'start' : 'center' });
  setTimeout(() => (small.matches ? form : form.nome).focus({ preventScroll: true }), calm ? 0 : 900);
}));
const setErr = on => { form.nome.setAttribute('aria-invalid', on); $('#nome-err').hidden = !on; };
form.nome.addEventListener('input', () => setErr(false));
form.addEventListener('submit', e => {
  e.preventDefault(); const nome = form.nome.value.trim();
  if (!nome) { setErr(true); form.nome.focus(); return; }
  track('envio_formulario', { setor });
  const url = wa('Olá! Meu nome é ' + nome + '. Vim pela página de ' + setor + ' do site da Ordnas.\nQuero: ' + form.objetivo.value + '\nJá tenho CNPJ? ' + form.empresa.value);
  if (small.matches) location.href = url; else window.open(url, '_blank', 'noopener');
});
{ const st = $('.sticky'), seen = new Set();
  const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); st.classList.toggle('off', seen.size > 0); }, { rootMargin: '0px 0px -80px' });
  io.observe($('.hero .btn')); io.observe(form); }

/* ===== simuladores ===== */
/* Simples Nacional: [limite 12 meses, alíquota nominal, parcela a deduzir] */
const AN = {
  I: [[18e4, .04, 0], [36e4, .073, 5940], [72e4, .095, 13860], [18e5, .107, 22500], [36e5, .143, 87300]],
  III: [[18e4, .06, 0], [36e4, .112, 9360], [72e4, .135, 17640], [18e5, .16, 35640], [36e5, .21, 125640]],
  V: [[18e4, .155, 0], [36e4, .18, 4500], [72e4, .195, 9900], [18e5, .205, 17100], [36e5, .23, 62100]]
};
const faixa = (an, rb) => { const i = AN[an].findIndex(f => rb <= f[0]); return i < 0 ? AN[an].length - 1 : i; };
const efet = (an, rb) => { const f = AN[an][faixa(an, rb)]; return (rb * f[1] - f[2]) / rb; };
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const pct = v => (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
const SIM = {
  fatorr(f) {
    const rb = f.fat * 12, r = f.folha / f.fat, a3 = efet('III', rb), a5 = efet('V', rb), ok = r >= .28;
    return { k: 'Seu Fator R', v: pct(r), l: [['Anexo provável', ok ? 'III' : 'V'], ['Imposto do mês (DAS)', brl(f.fat * (ok ? a3 : a5))], ['No Anexo III seria', brl(f.fat * a3)], ['No Anexo V seria', brl(f.fat * a5)]],
      m: ok ? 'Você está acima de 28%. A estratégia é acompanhar todo mês para não cair no Anexo V.' : 'Para chegar a 28%, a folha precisaria subir cerca de ' + brl(f.fat * .28 - f.folha) + ' por mês. Diferença no DAS entre os anexos: ' + brl(f.fat * (a5 - a3)) + '. Vale quando ela supera o custo de aumentar a folha.' };
  },
  comercio(f) {
    const rb = f.fat * 12, i = faixa('I', rb), e = efet('I', rb), pc = .155, ic = [.34, .34, .335, .335, .335][i], das = f.fat * e;
    const eco = das * (f.mono / 100 * pc + f.st / 100 * ic);
    return { k: 'Pode estar sendo pago a mais por mês', v: brl(eco), l: [['DAS sem separar os produtos', brl(das)], ['DAS com tudo separado', brl(das - eco)], ['Diferença em 12 meses', brl(eco * 12)]], m: eco ? 'Se os produtos não foram separados na apuração, o valor pago a mais pode ser pedido de volta, respeitado o prazo de 5 anos.' : 'Sem produtos monofásicos ou com ICMS-ST, não há o que separar.' };
  },
  obra(f) {
    const sem = f.nota * .11, com = f.nota * (1 - f.mat / 100) * .11;
    return { k: 'Caixa liberado em cada nota', v: brl(sem - com), l: [['Retenção sobre a nota inteira', brl(sem)], ['Com materiais comprovados e separados', brl(com)], ['Em 12 notas iguais', brl((sem - com) * 12)]], m: 'O valor retido não é perdido: ele compensa o INSS da folha. O cuidado é não deixar dinheiro parado nem retenção sem compensar.' };
  }
};
{
  const s = $('.sim'), fm = s.querySelector('form'), out = s.querySelector('.out'), ins = [...fm.querySelectorAll('input')];
  const run = () => {
    const f = {}; ins.forEach(i => { f[i.name] = +i.value; i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'); const t = i.dataset.u === '%' ? i.value + '%' : brl(+i.value); fm.querySelector('output[for=' + i.id + ']').textContent = t; i.setAttribute('aria-valuetext', t); });
    const r = SIM[s.dataset.sim](f);
    out.querySelector('.k').textContent = r.k; out.querySelector('.v').textContent = r.v; out.querySelector('.msg').textContent = r.m;
    out.querySelector('dl').replaceChildren(...r.l.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; }));
  };
  fm.addEventListener('input', run); fm.addEventListener('submit', e => e.preventDefault()); run();
}
