const coordenadas = id => lugares[id].slice(1, 3);
const nomesCurtos = { f: 'Família', s: 'Marquês', q: 'Marquesa', ga: 'Geneviève e Arthur' };
const corFamilia = '#395747';
const eventos = marcos.map(([data, titulo, local, elenco, caps, relato, rota, tipo, viajantes, animacao = {}], indice) => ({
  data, titulo, local, elenco, caps, relato, tipo, indice, baixas: animacao.baixas ?? '',
  viagens: [
    ...(rota ? [[viajantes ?? elenco, animacao.inicio ?? -1, 0, rota, animacao.estilo]] : []),
    ...(animacao.paralelos ?? []),
  ],
}));

function liderDoGrupo(membros) {
  if (['g', 'q', 'm'].every(id => membros.includes(id))) return 'f';
  if (membros.includes('g') && membros.includes('a')) return 'ga';
  return ['q', 'g', 'a', 's', 'j'].find(id => membros.includes(id)) ?? membros[0];
}

function corDoGrupo(id) {
  return id === 'f' ? corFamilia : pessoas[id === 'ga' ? 'g' : id][1];
}

function projetar(local) {
  return L.CRS.EPSG3857.latLngToPoint(L.latLng(coordenadas(local)), 0);
}

function noMapa(ponto) {
  return L.CRS.EPSG3857.pointToLatLng(ponto, 0);
}

function curvaEntre(origem, destino) {
  const a = projetar(origem);
  const b = projetar(destino);
  const curva = L.point(b.y - a.y, a.x - b.x).multiplyBy(.16);
  return Array.from({ length: 25 }, (_, indice) => {
    const t = indice / 24;
    return a.add(b.subtract(a).multiplyBy(t)).add(curva.multiplyBy(2 * t * (1 - t)));
  });
}

function prepararViagem([membros, inicio, fim, rota, estilo = 'narrado'], evento) {
  let distancia = 0;
  const pontos = [projetar(rota[0])];
  const distancias = [0];
  for (const [indice, local] of rota.slice(1).entries()) {
    for (const ponto of curvaEntre(rota[indice], local).slice(1)) {
      distancia += ponto.distanceTo(pontos.at(-1));
      pontos.push(ponto);
      distancias.push(distancia);
    }
  }
  return {
    membros, inicio: evento.indice + inicio, fim: evento.indice + fim, estilo, rota,
    pontos, distancias, distancia, latlngs: pontos.map(noMapa),
  };
}

const viagens = eventos.flatMap(evento => evento.viagens.map(viagem => prepararViagem(viagem, evento)))
  .sort((a, b) => a.inicio - b.inicio);

function pontoNaViagem(viagem, distancia) {
  const { pontos, distancias } = viagem;
  const indice = distancias.findIndex(valor => valor >= distancia);
  if (indice <= 0) return { ponto: indice < 0 ? pontos.at(-1) : pontos[0], indice: Math.max(0, indice) };
  const fracao = (distancia - distancias[indice - 1]) / (distancias[indice] - distancias[indice - 1]);
  const anterior = pontos[indice - 1];
  return { ponto: anterior.add(pontos[indice].subtract(anterior).multiplyBy(fracao)), indice };
}

const trajetos = Object.fromEntries(Object.keys(pessoas).map(id => [id, viagens.filter(viagem => viagem.membros.includes(id))]));
const baixas = Object.fromEntries(eventos.flatMap(evento => [...evento.baixas].map(id => [id, evento.indice])));
const partida = projetar(eventos[0].local);

function gruposEm(instante, selecionados) {
  const grupos = new Map();
  for (const id of selecionados) {
    if (instante >= (baixas[id] ?? Infinity)) continue;
    let ponto = partida;
    let lacuna = false;
    for (const viagem of trajetos[id]) {
      if (instante <= viagem.inicio) break;
      if (instante >= viagem.fim) {
        ponto = viagem.pontos.at(-1);
      } else {
        const progresso = (instante - viagem.inicio) / (viagem.fim - viagem.inicio);
        ponto = pontoNaViagem(viagem, viagem.distancia * progresso).ponto;
        lacuna = viagem.estilo === 'lacuna';
        break;
      }
    }

    const chave = ponto.x.toFixed(7) + ',' + ponto.y.toFixed(7);
    if (!grupos.has(chave)) grupos.set(chave, { membros: [], latlng: noMapa(ponto), lacuna });
    grupos.get(chave).membros.push(id);
  }

  return [...grupos.values()].map(grupo => {
    const lider = liderDoGrupo(grupo.membros);
    return { ...grupo, lider, nome: nomesCurtos[lider] ?? pessoas[lider][0] };
  });
}
