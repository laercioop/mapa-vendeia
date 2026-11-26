const porId = id => document.getElementById(id);
const personagem = porId('personagem');
const tempo = porId('tempo');
const lista = porId('lista');
const geral = porId('geral');
const areaMapa = porId('mapa');
const mapa = L.map(areaMapa, {
  scrollWheelZoom: false,
  fadeAnimation: false,
  zoomSnap: .25,
});
const camada = L.layerGroup().addTo(mapa);
const aviso = porId('aviso-mapa');
const fundo = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(mapa);

fundo.on('tileerror', () => { aviso.hidden = false; });
fundo.on('tileload', () => { aviso.hidden = true; });
let balaoAberto;
mapa.on('popupopen', ({ popup }) => { balaoAberto = popup; });
mapa.on('popupclose', () => { balaoAberto = undefined; });
new ResizeObserver(() => {
  mapa.invalidateSize({ pan: false });
  if (balaoAberto) {
    ajustarBalao(balaoAberto);
    balaoAberto.update();
  }
}).observe(areaMapa);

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

function criarRelato(evento) {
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

  const info = [evento.data, local, evento.tipo].filter(Boolean).join(' · ');
  const relato = elemento('article', '', 'relato');
  relato.tabIndex = -1;
  relato.setAttribute('aria-label', evento.titulo);
  relato.append(
    elemento('p', info, 'meta'),
    elemento('h3', evento.titulo),
    elemento('p', evento.relato),
    elenco,
    fontes,
  );
  if (precisao) relato.append(elemento('p', precisao, 'precisao'));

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
    relato.append(outros);
  }
  return relato;
}

function ajustarBalao(balao) {
  const { clientWidth, clientHeight } = areaMapa;
  const lateral = clientWidth >= 1000;
  const compacto = clientWidth <= 720;
  const largura = Math.min(330, clientWidth - 72);
  L.setOptions(balao, {
    minWidth: lateral ? largura : 0,
    maxWidth: largura,
    maxHeight: Math.min(276, clientHeight - (compacto ? 190 : 100)),
    autoPanPaddingTopLeft: [16, compacto ? 74 : 14],
    autoPanPaddingBottomRight: [16, 38],
    offset: lateral ? [largura / 2 + 36, 42] : [0, -10],
  });
  balao.getElement()?.classList.toggle('balao-lateral', lateral);
}

function mostrarMapa(evento, exibirRelato, focarRelato) {
  camada.clearLayers();
  const filtro = personagem.value;
  const conjunto = panorama ? visiveis : visiveis.slice(0, passo + 1);
  const locais = new Map();
  let marcadorAtual;
  let relatoAtual;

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

    if (ativa) {
      marcadorAtual = marcador;
      relatoAtual = criarRelato(evento);
      marcador.bindPopup(relatoAtual, { className: 'balao-relato' });
      ajustarBalao(marcador.getPopup());
      marcador.on('popupopen', ({ popup }) => {
        marcador.closeTooltip();
        ajustarBalao(popup);
        popup.getElement().querySelector('.leaflet-popup-close-button').setAttribute('aria-label', 'Fechar relato');
      });
    } else {
      const marco = panorama ? marcosDoLocal[0] : marcosDoLocal.at(-1);
      marcador.on('click', () => abrir(visiveis.indexOf(marco), true));
    }
  }

  const rotaAtiva = evento.rota && (!filtro || evento.viajantes.includes(filtro));
  const ids = panorama ? [...locais.keys()] : rotaAtiva ? evento.rota : [evento.local];
  mapa.fitBounds(ids.map(coordenadas), { padding: [34, 46], maxZoom: panorama ? 12 : 13, animate: false });
  if (marcadorAtual) {
    marcadorAtual.openPopup();
    if (focarRelato) relatoAtual.focus({ preventScroll: true });
  }
}

function atualizar({ exibirRelato = false, focarRelato = false } = {}) {
  const evento = visiveis[passo];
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
  mostrarMapa(evento, exibirRelato, focarRelato);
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
