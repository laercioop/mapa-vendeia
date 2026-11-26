const porId = id => document.getElementById(id);
const personagem = porId('personagem');
const tempo = porId('tempo');
const lista = porId('lista');
const geral = porId('geral');
const areaMapa = porId('mapa');
const balao = porId('balao');
const alca = porId('alca-relato');
const corpoRelato = porId('corpo-relato');
const mapa = L.map(areaMapa, {
  scrollWheelZoom: false,
  zoomSnap: .25,
});
mapa.attributionControl.setPrefix(false);
const camada = L.layerGroup().addTo(mapa);
const aviso = porId('aviso-mapa');
const fundo = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(mapa);

fundo.on('tileerror', () => { aviso.hidden = false; });
fundo.on('tileload', () => { aviso.hidden = true; });
new ResizeObserver(() => mapa.invalidateSize({ pan: false })).observe(areaMapa);

let posicaoBalao;
let arrasto;

function posicionarBalao(x, y) {
  const margem = 8;
  const espacoLegenda = 80;
  const maxX = areaMapa.clientWidth - balao.offsetWidth - margem;
  const maxY = areaMapa.clientHeight - balao.offsetHeight - espacoLegenda;
  posicaoBalao = [
    Math.min(Math.max(margem, x), Math.max(margem, maxX)),
    Math.min(Math.max(margem, y), Math.max(margem, maxY)),
  ];
  balao.style.left = posicaoBalao[0] + 'px';
  balao.style.top = posicaoBalao[1] + 'px';
}

const ajustarPosicao = new ResizeObserver(() => {
  if (!balao.hidden && posicaoBalao) posicionarBalao(...posicaoBalao);
});
ajustarPosicao.observe(balao.parentElement);
ajustarPosicao.observe(balao);

alca.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  arrasto = {
    id: event.pointerId,
    x: event.clientX - balao.offsetLeft,
    y: event.clientY - balao.offsetTop,
  };
  alca.setPointerCapture(event.pointerId);
});
alca.addEventListener('pointermove', event => {
  if (arrasto?.id === event.pointerId) posicionarBalao(event.clientX - arrasto.x, event.clientY - arrasto.y);
});
alca.addEventListener('lostpointercapture', () => { arrasto = undefined; });
alca.addEventListener('keydown', event => {
  const direcoes = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const direcao = direcoes[event.key];
  if (!direcao) return;
  event.preventDefault();
  posicionarBalao(balao.offsetLeft + direcao[0] * 20, balao.offsetTop + direcao[1] * 20);
});
function fecharRelato() {
  balao.hidden = true;
  lista.children[passo].firstElementChild.focus({ preventScroll: true });
}
porId('fechar-relato').addEventListener('click', fecharRelato);
balao.addEventListener('keydown', event => {
  if (event.key === 'Escape') fecharRelato();
});

const edicao = '../pdf/555713812-000-Une-Famille-de-Brigands.pdf';
const acervoLocal = location.protocol === 'file:';
porId('fonte-local').hidden = !acervoLocal;
const eventos = marcos.map(([data, titulo, local, elenco, caps, relato, rota, tipo, viajantes]) => ({
  data, titulo, local, elenco, caps, relato, rota, tipo, viajantes: viajantes ?? elenco,
}));

let visiveis = eventos;
let passo = 0;
let panorama = true;

for (const [id, [nome]] of Object.entries(pessoas)) {
  personagem.add(new Option(nome, id));
}

function elemento(tag, texto, classe) {
  const node = document.createElement(tag);
  if (texto) node.textContent = texto;
  if (classe) node.className = classe;
  return node;
}

function coordenadas(id) {
  const [, lat, lon] = lugares[id];
  return [lat, lon];
}

function abrir(indice, focarRelato = false) {
  passo = indice;
  panorama = false;
  atualizar({ exibirRelato: true, focarRelato });
}

function preencherLista() {
  const itens = visiveis.map((evento, indice) => {
    const item = elemento('li');
    const botao = elemento('button');
    botao.type = 'button';
    botao.append(elemento('small', evento.data), elemento('span', evento.titulo));
    botao.addEventListener('click', () => abrir(indice));
    item.append(botao);
    return item;
  });
  lista.replaceChildren(...itens);
  lista.scrollLeft = 0;
}

function referencia(label, pagina) {
  if (!acervoLocal) return document.createTextNode(label);
  const link = elemento('a', label);
  link.href = edicao + '#page=' + pagina;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function mostrarRelato(evento, focarRelato) {
  const [local, , , precisao] = lugares[evento.local];
  const elenco = elemento('div', '', 'elenco');
  elenco.setAttribute('aria-label', 'Personagens neste marco');
  for (const id of evento.elenco) {
    const [nome, cor] = pessoas[id];
    const marca = elemento('i', '', 'cor');
    marca.style.backgroundColor = cor;
    const nomePessoa = elemento('span');
    nomePessoa.append(marca, document.createTextNode(nome));
    elenco.append(nomePessoa);
  }

  const fontes = elemento('p', 'Edição de 1920 · ', 'referencias');
  evento.caps.forEach((cap, indice) => {
    if (indice > 0) fontes.append(' · ');
    fontes.append(referencia('Cap. ' + capitulos[cap][0], capitulos[cap][1]));
  });
  if (evento.local === 'luc' || evento.local === 'loire') {
    const paginas = evento.local === 'luc' ? [['p. 271', 275]] : [['p. 380', 382], ['p. 385', 387]];
    for (const [label, pagina] of paginas) fontes.append(' · ', referencia(label, pagina));
  }

  porId('meta-relato').textContent = [evento.data, local, evento.tipo].filter(Boolean).join(' · ');
  porId('titulo-relato').textContent = evento.titulo;
  const detalhes = elemento('details', '', 'detalhes-relato');
  detalhes.append(elemento('summary', 'Personagens e fontes'), elenco, fontes);
  if (precisao) detalhes.append(elemento('p', precisao, 'precisao'));
  corpoRelato.replaceChildren(elemento('p', evento.relato), detalhes);

  const outrosMarcos = visiveis.filter(marco => marco.local === evento.local && marco !== evento);
  if (outrosMarcos.length) {
    const outros = elemento('details', '', 'outros-marcos');
    outros.append(elemento('summary', 'Outros marcos neste local'));
    const itens = elemento('ul');
    for (const marco of outrosMarcos) {
      const item = elemento('li');
      const botao = elemento('button', marco.data + ' · ' + marco.titulo);
      botao.type = 'button';
      botao.addEventListener('click', () => abrir(visiveis.indexOf(marco), true));
      item.append(botao);
      itens.append(item);
    }
    outros.append(itens);
    corpoRelato.append(outros);
  }
  balao.hidden = false;
  corpoRelato.scrollTop = 0;
  if (posicaoBalao) posicionarBalao(...posicaoBalao);
  if (focarRelato) alca.focus({ preventScroll: true });
}

function mostrarMapa(evento, exibirRelato) {
  camada.clearLayers();
  const filtro = personagem.value;
  const conjunto = panorama ? visiveis : visiveis.slice(0, passo + 1);
  const locais = new Map();

  for (const marco of conjunto) {
    if (!locais.has(marco.local)) locais.set(marco.local, []);
    locais.get(marco.local).push(marco);

    if (marco.rota && (!filtro || marco.viajantes.includes(filtro))) {
      const ativa = !panorama && evento === marco;
      const cor = filtro ? pessoas[filtro][1] : marco.viajantes.length === 1 ? pessoas[marco.viajantes][1] : '#49554e';
      L.polyline(marco.rota.map(coordenadas), {
        color: cor, opacity: ativa ? 1 : .67, weight: ativa ? 4.5 : 2.5,
        dashArray: '6 5', interactive: false,
      }).addTo(camada);
    }
  }

  for (const [id, marcosDoLocal] of locais) {
    const [nome, , , precisao] = lugares[id];
    const ativa = exibirRelato && evento.local === id;
    const tipo = ativa ? evento.tipo : marcosDoLocal.find(marco => marco.tipo === 'morte')?.tipo;
    const classe = ['marca', precisao && 'aprox', ativa && 'ativa', tipo].filter(Boolean).join(' ');
    const cor = filtro ? pessoas[filtro][1] : '#234d3c';
    const marcador = L.marker(coordenadas(id), {
      title: nome,
      alt: nome,
      zIndexOffset: ativa ? 500 : 0,
      icon: L.divIcon({ className: classe, html: '<b style="--cor:' + cor + '"></b>', iconSize: panorama && !ativa ? [16, 16] : [24, 24] }),
    }).addTo(camada);
    marcador.bindTooltip(nome, { direction: 'top', offset: [0, -8] });

    const marco = ativa ? evento : (panorama ? marcosDoLocal[0] : marcosDoLocal.at(-1));
    marcador.on('click', () => abrir(visiveis.indexOf(marco), true));
  }

  const rotaAtiva = evento.rota && (!filtro || evento.viajantes.includes(filtro));
  const ids = panorama ? [...locais.keys()] : rotaAtiva ? evento.rota : [evento.local];
  mapa.fitBounds(ids.map(coordenadas), { padding: [34, 46], maxZoom: panorama ? 12 : 13, animate: false });
}

function atualizar({ exibirRelato = false, focarRelato = false } = {}) {
  const evento = visiveis[passo];
  porId('data-atual').textContent = evento.data;
  tempo.max = visiveis.length - 1;
  tempo.value = passo;
  tempo.setAttribute('aria-valuetext', evento.data + ', ' + evento.titulo);
  geral.setAttribute('aria-pressed', String(panorama));
  porId('anterior').disabled = passo === 0;
  porId('proximo').disabled = passo === visiveis.length - 1;

  for (const [indice, item] of Array.from(lista.children).entries()) {
    const botao = item.firstElementChild;
    if (indice === passo) botao.setAttribute('aria-current', 'step');
    else botao.removeAttribute('aria-current');
  }
  const atual = lista.children[passo];
  if (atual.offsetLeft < lista.scrollLeft || atual.offsetLeft + atual.offsetWidth > lista.scrollLeft + lista.clientWidth) {
    lista.scrollLeft = atual.offsetLeft - (lista.clientWidth - atual.offsetWidth) / 2;
  }

  porId('marco-atual').textContent = exibirRelato && !focarRelato
    ? evento.data + ' · ' + evento.titulo + '. ' + evento.relato
    : '';
  mostrarMapa(evento, exibirRelato);
  if (exibirRelato) mostrarRelato(evento, focarRelato);
  else balao.hidden = true;
}

personagem.addEventListener('change', () => {
  const id = personagem.value;
  const perfil = porId('perfil');
  perfil.hidden = !id;
  perfil.textContent = id ? pessoas[id][2] : '';
  visiveis = id ? eventos.filter(evento => evento.elenco.includes(id)) : eventos;
  passo = 0;
  panorama = true;
  preencherLista();
  atualizar({ exibirRelato: true });
});

tempo.addEventListener('input', () => abrir(Number(tempo.value)));
porId('anterior').addEventListener('click', () => abrir(passo - 1));
porId('proximo').addEventListener('click', () => abrir(passo + 1));
geral.addEventListener('click', () => {
  panorama = true;
  atualizar();
});

preencherLista();
atualizar({ exibirRelato: true });
