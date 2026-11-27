// Posições de referência sobre a cartografia atual, em latitude e longitude.
const lugares = {
  bois: ['Bois-Joli', 47.364, -1.073, 'Área aproximada entre Liré e Saint-Florent-le-Vieil. A propriedade ainda não foi localizada.'],
  cholet: ['Cholet', 47.059, -0.879],
  torfou: ['Torfou', 47.037, -1.113, 'O marcador indica o povoado.'],
  lire: ['Liré', 47.343, -1.164],
  margem: ['Margem sul diante de Ancenis', 47.359, -1.179, 'Referência aproximada para a despedida do marquês.'],
  ancenis: ['Loire diante de Ancenis', 47.362, -1.180, 'Ponto de referência no rio. O embarcadouro exato é desconhecido.'],
  chantenay: ['Chantenay, Nantes', 47.198, -1.588, 'O marcador indica o bairro. O endereço do refúgio é desconhecido.'],
  beaupreau: ['Beaupréau', 47.202, -0.994],
  chatillon: ['Châtillon-sur-Sèvre (Mauléon)', 46.921, -0.750],
  florent: ['Saint-Florent-le-Vieil', 47.362, -1.019],
  varades: ['Varades', 47.385, -1.030],
  laval: ['Laval', 48.071, -0.773],
  fougeres: ['Fougères', 48.352, -1.201],
  luc: ['Sainte-Luce', 48.255, -1.405, 'Ponto esquemático entre Fougères e Rennes. O povoado de Sainte-Luce do relato ainda não foi identificado.'],
  pierre: ['Arredores de Fougères', 48.383, -1.224, 'A posição indica apenas os arredores. O local da morte de Pierre é desconhecido.'],
  rennes: ['Rennes', 48.111, -1.681, 'O marcador indica a cidade. Os pontos exatos da prisão e do embarque na Vilaine não foram localizados.'],
  savenay: ['Savenay', 47.362, -1.942],
  bouffay: ['Place du Bouffay, Nantes', 47.214, -1.554],
  entrepot: ['Entrepôt des cafés, Nantes', 47.211, -1.570, 'Referência na atual rue Lamoricière, junto ao local da antiga prisão.'],
  fosse: ['Rue de la Fosse, Nantes', 47.21386, -1.55885, 'O ponto segue a numeração atual da rua. O relato dá o número 6.'],
  loire: ['Loire, Nantes', 47.202, -1.579, 'O livro não localiza o ponto do afogamento. O marcador indica apenas um trecho do Loire em Nantes.'],
};

const pessoas = {
  g: ['Geneviève', '#9a3548', 'Irmã de Marie, esposa de Arthur e mãe de Louis.'],
  j: ['Justine', '#67702c', 'Criada da marquesa e esposa de Jacques Bureau.'],
  q: ['Marquesa de Sérant', '#684c88', 'Jeanne, madrinha de Marie e mãe de Arthur.'],
  m: ['Marie', '#18668c', 'Narradora e irmã de Geneviève.'],
  a: ['Arthur', '#9b4f21', 'Marido de Geneviève. O relato passa a chamá-lo de marquês após a morte de seu pai.'],
  b: ['Jacques', '#236f64', 'Jacques Bureau, marido de Justine e irmão de Pierre.'],
  p: ['Pierre', '#5a5e66', 'Pierre Bureau, jovem escudeiro de Geneviève.'],
  l: ['Louis', '#805660', 'Filho pequeno de Geneviève e Arthur.'],
  s: ['Marquês de Sérant', '#5e533e', 'Pai de Arthur e marido de Jeanne.'],
  t: ['Tonio', '#53699a', 'Filho adotivo de Geneviève no relato, criado pelo abade Berteaux.'],
};

const capitulos = {
  19: ['XIX', 195], 20: ['XX', 211], 21: ['XXI', 226], 22: ['XXII', 235],
  23: ['XXIII', 245], 24: ['XXIV', 253], 25: ['XXV', 265], 26: ['XXVI', 272],
  27: ['XXVII', 283], 28: ['XXVIII', 299], 29: ['XXIX', 311], 30: ['XXX', 326],
  31: ['XXXI', 330], 32: ['XXXII', 336], 33: ['XXXIII', 341], 34: ['XXXIV', 347],
  35: ['XXXV', 360], 36: ['XXXVI', 370], 37: ['XXXVII', 385],
};

const familia = 'gjqmabplst';
const nantes = 'jqmlt';
const escolta = 'jqmablt';

// Cada rota termina no seu marco por padrão. Os ajustes de reprodução no fim
// de cada linha indicam deslocamentos paralelos e saídas do acompanhamento.
// Os valores de início e fim são relativos à posição do marco na linha do tempo.
const marcos = [
  ['14 set. 1793', 'Primeira saída de Bois-Joli', 'bois', familia, [19], 'A família parte com uma caravana de moradores do Bocage para se aproximar do exército vendeano.'],
  ['16 set. 1793', 'A caravana chega a Cholet', 'cholet', familia, [19], 'Justine e Jacques vão à frente e conseguem dois quartos antes da chegada do grupo.', ['bois', 'cholet']],
  ['18–19 set. 1793', 'Torfou e reencontro', 'torfou', familia, [19], 'O grupo chega ao planalto no dia 18. Após a batalha do dia 19, as mulheres reencontram os homens de Bois-Joli.', ['cholet', 'torfou'], 'reencontro'],
  ['23–26 set. 1793', 'Volta ao Bocage', 'bois', familia, [19], 'O grupo inicia o retorno no dia 23 e avista Bois-Joli no fim da tarde do dia 26.', ['torfou', 'bois']],
  ['3 out. 1793', 'Decisão de buscar refúgio', 'bois', familia, [20], 'À noite, o marquês e Arthur chegam a Bois-Joli. O marquês propõe que a família se refugie em Nantes com a ajuda do doutor Ledru.'],
  ['4 out. 1793 · à tarde', 'Geneviève parte com Pierre', 'bois', familia, [20, 21], 'Geneviève decide seguir o exército. Deixa Louis com o grupo de Nantes e parte às duas da tarde com Pierre. Chega ao castelo de l’Orangerie às quatro e descobre que a senhora de Bonchamps já saiu. O castelo fica sem marcador, pois sua localização aqui segue em aberto.', null, 'separação'],
  ['4 out. 1793 · à noite', 'Travessia diante de Ancenis', 'ancenis', escolta + 's', [20], 'O segundo grupo sai às sete, passa por Liré e cruza o Loire por volta das nove. O marquês se despede na margem sul e permanece no Bocage. Arthur e Jacques seguem na escolta até Nantes.', ['margem', 'ancenis'], 'separação', escolta, { inicio: -.15, paralelos: [
    [escolta + 's', -.65, -.15, ['bois', 'lire', 'margem']],
    ['s', 0, 2, ['margem', 'lire', 'bois'], 'inferido'],
  ] }],
  ['5 out. 1793', 'Geneviève e Pierre chegam a Cholet', 'cholet', 'gp', [21], 'Seguem sem o grupo de Bonchamps, contornam Beaupréau e entram em Cholet ao anoitecer após uma noite passada fora da cidade.', ['bois', 'beaupreau', 'cholet'], null, 'gp', { inicio: -2 }],
  ['5 out. 1793', 'Refúgio em Chantenay', 'chantenay', escolta, [20, 29], 'Ledru ajuda o grupo a entrar em Nantes e instala as mulheres e as crianças numa casa de Chantenay.', ['ancenis', 'chantenay'], null, escolta, { inicio: -2 }],
  ['6 out. 1793 · pela manhã', 'Arthur e Jacques deixam Nantes', 'chantenay', escolta, [20, 22], 'Os dois deixam Justine, a marquesa, Marie, Louis e Tonio em Chantenay e saem para se juntar ao exército.', null, 'separação'],
  ['6 out. 1793', 'O marquês é encontrado morto', 'bois', 'sab', [22], 'Ao voltar ao Bocage, Arthur e Jacques atravessam o Loire diante de Ancenis e encontram Bois-Joli incendiado e o marquês morto junto a quatro pessoas. O dia 6 é o da descoberta dos corpos.', ['chantenay', 'ancenis', 'bois'], 'morte', 'ab', { baixas: 's' }],
  ['7 out. 1793', 'Reencontro nos arredores de Cholet', 'cholet', 'gab', [22], 'Depois de passar a noite em Beaupréau, Arthur e Jacques chegam à região de Cholet. Arthur reencontra Geneviève e lhe conta da morte do pai.', ['bois', 'beaupreau', 'cholet'], 'reencontro', 'ab'],
  ['8–12 out. 1793', 'Arthur segue para Châtillon', 'chatillon', 'ag', [22], 'Arthur acompanha o corpo de Bonchamps. Geneviève fica em Cholet. A tropa chega a Châtillon no dia 9 e volta a Cholet no dia 12.', ['cholet', 'chatillon'], 'separação', 'a', { inicio: -.72 }],
  ['12 out. 1793', 'A tropa volta a Cholet', 'cholet', 'a', [22], 'A volta a Cholet encerra a marcha descrita no capítulo.', ['chatillon', 'cholet']],
  ['15 out. 1793', 'A vanguarda chega ao Loire', 'florent', 'ga', [22, 23], 'Geneviève segue de Cholet para Saint-Florent com carros de suprimentos. Arthur participa da tomada de Varades e volta à margem sul para encontrá-la.', ['cholet', 'florent'], null, 'g', { paralelos: [
    ['a', -1, 0, ['cholet', 'florent', 'varades', 'florent']],
    ['p', -1, 0, ['cholet', 'florent'], 'inferido'],
  ] }],
  ['17–19 out. 1793', 'A retirada chega a Saint-Florent', 'florent', 'ga', [23], 'Depois da derrota em Cholet, a multidão converge para Saint-Florent. Geneviève cuida dos feridos enquanto os refugiados aguardam barcos.'],
  ['19 out. 1793', 'O grupo do exército cruza o Loire', 'varades', 'gabp', [24, 25], 'Antes da travessia, Geneviève e Arthur amparam Urbain Marchand à morte no pomar da Saulaie. Varades serve de referência para a chegada à margem direita.', ['florent', 'varades'], null, 'gabp', { paralelos: [
    ['b', -2, -1, ['cholet', 'florent'], 'inferido'],
  ] }],
  ['24–28 out. 1793', 'Campanha na região de Laval', 'laval', 'gabp', [25], 'O relato acompanha o exército até Laval e descreve os combates na região, incluindo a estrada de Château-Gontier.', ['varades', 'laval']],
  ['A partir de 2 nov. 1793', 'Marcha para Fougères', 'fougeres', 'gabp', [25], 'O exército parte de Laval no dia 2 e ocupa Fougères. Geneviève sai depois com Pierre em busca de Arthur.', ['laval', 'fougeres']],
  ['5 nov. 1793', 'Morte de Pierre e prisão de Geneviève', 'pierre', 'gp', [25, 26], 'A cavalaria republicana intercepta os dois. Pierre morre defendendo Geneviève, que é detida pelo capitão Bernard. A data vem da carta que ela escreve naquela noite.', ['fougeres', 'pierre'], 'morte', 'gp', { baixas: 'p' }],
  ['5 nov. 1793 · à noite', 'A carta de Sainte-Luce', 'luc', 'g', [26], 'Em trânsito para Rennes, Geneviève passa a noite na casa de Jeanne Robin e escreve a Arthur pedindo ajuda. A carta traz 5 de novembro de 1793 no fac-símile.', ['pierre', 'luc']],
  ['6 nov. 1793', 'Geneviève é levada a Rennes', 'rennes', 'gab', [26, 27], 'Bernard leva a prisioneira a Rennes. Arthur recebe a carta e vem à cidade com Jacques para libertá-la.', ['luc', 'rennes'], 'prisão', 'g', { paralelos: [
    ['ab', -1, 0, ['fougeres', 'rennes']],
  ] }],
  ['Noite de 6 para 7 nov. 1793', 'Fuga de Rennes e retorno a Fougères', 'fougeres', 'gab', [27, 28], 'Com ajuda de Olympe Souriceau, os três saem da prisão e fogem pela Vilaine. Depois retomam os cavalos, passam por Sainte-Luce e voltam ao acampamento.', ['rennes', 'luc', 'fougeres'], 'reencontro'],
  ['10 nov. 1793', 'Busca em Chantenay', 'chantenay', nantes, [29], 'Enquanto Geneviève segue com o exército, uma busca noturna atinge o refúgio de Nantes. As autoridades tomam os recursos que restavam à família.'],
  ['Fim de nov. 1793', 'Morte de Victoire', 'chantenay', nantes, [29], 'Victoire, a velha criada que acompanhou a família até Nantes, morre no refúgio no fim do mês.', null, 'morte'],
  ['23 dez. 1793', 'Captura em Savenay', 'savenay', 'gab', [30], 'Geneviève e Arthur são capturados na derrota de Savenay. Jacques segue livre. O pontilhado entre Fougères e Savenay liga as duas etapas conhecidas ao longo de um itinerário que o relato deixa em aberto.', ['fougeres', 'savenay'], 'prisão', 'gab', { inicio: -3, estilo: 'lacuna' }],
  ['24 dez. 1793', 'Geneviève e Arthur no Bouffay', 'bouffay', 'gab', [30], 'O casal é preso no Bouffay, em Nantes. Jacques os acompanha à distância e avisa Justine e a família na véspera de Natal.', ['savenay', 'bouffay'], 'prisão', 'gab', { paralelos: [
    ['b', 0, .45, ['bouffay', 'chantenay']],
  ] }],
  ['25 dez. 1793', 'Justine e Jacques trocam de lugar com o casal', 'bouffay', 'jbag', [31, 32], 'Os dois entram na prisão e trocam as roupas com Geneviève e Arthur. Justine e Jacques ficam na cela.', ['chantenay', 'bouffay'], 'separação', 'jb', { inicio: -.35 }],
  ['25 dez. 1793 · à tarde', 'Geneviève reencontra Louis', 'chantenay', 'gaqmlt', [33], 'Geneviève e Arthur voltam ao refúgio e se reúnem com a marquesa, Marie, Tonio e o pequeno Louis.', ['bouffay', 'chantenay'], 'reencontro', 'ga'],
  ['27 dez. 1793', 'Arthur e Jacques morrem no Bouffay', 'bouffay', 'abgj', [33], 'Geneviève e Arthur correm ao Bouffay ao perceber o sacrifício do casal Bureau. Justine é solta e ampara Geneviève. Arthur e Jacques são guilhotinados.', ['chantenay', 'bouffay'], 'morte', 'ga', { inicio: -.55, baixas: 'ab' }],
  ['27 dez. 1793 · após a execução', 'Justine leva Geneviève para casa', 'chantenay', 'jg', [33], 'Justine afasta Geneviève da praça e a leva de volta a Chantenay.', ['bouffay', 'chantenay']],
  ['14 jan. 1794', 'Prisão no Entrepôt des cafés', 'entrepot', 'gjqml', [34], 'Uma busca no refúgio termina na prisão da marquesa, de Geneviève, de Justine e de Marie. O pequeno Louis fica preso com elas. Tonio permanece fora e consegue visitá-las.', ['chantenay', 'entrepot'], 'prisão'],
  ['20 jan. 1794', 'Tonio visita a família na prisão', 'entrepot', 'tlgjqm', [34], 'Tonio visita as prisioneiras e leva leite para Louis. Conta que já as seguira à distância no dia da prisão. O trajeto até a visita está representado entre os locais de referência.', ['chantenay', 'entrepot'], null, 't', { estilo: 'inferido' }],
  ['21 jan. 1794', 'Morte do pequeno Louis', 'entrepot', 'lgjqmt', [34, 35], 'Louis morre na prisão. A abertura do capítulo seguinte situa a vigília junto ao corpo na noite de 21 para 22 de janeiro.', null, 'morte', null, { baixas: 'l' }],
  ['22 jan. 1794 · durante o dia', 'Morte do abade Berteaux', 'bouffay', 't', [35, 36], 'O antigo pároco de Saint-Cyr é executado no Bouffay. Ali, Tonio conta ao comandante Charles Rambure sobre as quatro prisioneiras e é levado ao endereço em que o oficial se hospeda, na rue de la Fosse.', ['entrepot', 'bouffay'], 'morte', 't', { estilo: 'inferido', paralelos: [
    ['t', 0, .75, ['bouffay', 'fosse']],
  ] }],
  ['22 jan. 1794 · à noite', 'A última separação', 'entrepot', 'mgjq', [36], 'Rambure consegue uma única ordem de soltura. Geneviève pede que ele salve Marie. Marie se despede das três e sai da prisão com o comandante.', null, 'separação'],
  ['22 jan. 1794 · à noite', 'Geneviève, Justine e a marquesa morrem no Loire', 'loire', 'gjq', [36, 37], 'A narrativa dá as três como condenadas ao afogamento. Marie relata expressamente que a irmã e a madrinha morreram cerca de um quarto de hora depois de sua saída. O desfecho de Justine é inferido da condenação e da despedida em conjunto. A noite de 22 é fixada pela partida de Marie na manhã seguinte (23 de janeiro, cap. XXXVII).', ['entrepot', 'loire'], 'morte', 'gjq', { estilo: 'inferido', baixas: 'gjq', paralelos: [
    ['m', -1, 0, ['entrepot', 'fosse']],
  ] }],
];
