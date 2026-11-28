# Mapa da Vendeia

## Escopo e publicação

O site *Do Bocage ao Loire* acompanha as partidas, separações e reencontros narrados em *Une famille de brigands en 1793*. O recorte atual vai da saída de Bois-Joli em 14 de setembro de 1793 às mortes no Loire, em Nantes, na noite de 22 de janeiro de 1794.

Esta pasta é a raiz do repositório Git [laercioop/mapa-vendeia](https://github.com/laercioop/mapa-vendeia). O [site público](https://laercioop.github.io/mapa-vendeia/) usa o GitHub Pages a partir da raiz da branch `main`. O site é estático e pode ser aberto diretamente pelo `index.html`. A única requisição externa necessária para a visualização do mapa é a do mapa-base do OpenStreetMap. A cronologia e os percursos funcionam com os arquivos locais, mesmo sem os mosaicos.

Use `git status`, `git diff`, `git commit` e `git push origin main` na raiz deste repositório. A partir da pasta do acervo, use `git -C mapa …`. Mantenha os PDFs, o dossiê, a árvore genealógica e as imagens de pesquisa no acervo externo ao repositório público. Nunca inclua um trailer `Co-authored-by:` que atribua coautoria ao Codex.

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura do atlas, controles, balão, legenda, explicações e links das fontes. Carrega Leaflet, dados, percursos e interface nessa ordem. |
| `estilo.css` | Visual cartográfico, estados dos controles, marcadores, balão móvel e disposição da linha do tempo em diferentes larguras. |
| `dados.js` | Lugares, coordenadas de referência, personagens, capítulos, marcos e deslocamentos. Edite aqui para alterar a cronologia ou o conteúdo histórico. |
| `percursos.js` | Converte as rotas em curvas projetadas, interpola posições pelo comprimento da curva e calcula a composição dos grupos em cada instante. |
| `mapa.js` | Apresenta as camadas no Leaflet e conecta a câmera, a reprodução, a linha do tempo, os filtros e os balões. |
| `assets/` | Logotipo, Leaflet e Libre Baskerville locais, com as licenças da biblioteca e da fonte. |
| `.nojekyll` | Publicação direta dos arquivos estáticos no GitHub Pages. |
| `README.md` | Introdução para quem visita o repositório. |

## Comportamento do atlas

- O mapa abre no início, com todos os percursos desenhados. A casinha volta a esse estado, respeitando a seleção de personagens.
- O logotipo e os botões de zoom ficam junto ao canto superior esquerdo. A roda do mouse ajusta o zoom quando o cursor está sobre o mapa.
- O botão de reprodução alterna entre play e pausa. Os ícones seguem as curvas, o traçado aparece à medida que é percorrido e a câmera acompanha os grupos. Retomar continua da posição pausada. Dar play no fim recomeça. Arrastar o mapa ou ocultar a aba pausa a reprodução.
- A seta na direita da barra abre e recolhe a linha do tempo. Ela começa aberta no desktop e recolhida no celular. Os cartões ficam disponíveis no desktop. Com a barra recolhida no desktop, o nome do acontecimento aparece em fonte pequena abaixo da data, que fica alinhada ao centro do Play.
- A linha do tempo segue a ordem narrativa. A reprodução começa a 1×, com 6,52 segundos por unidade. A 4×, uma unidade dura 1,63 segundo. Os intervalos históricos entre os marcos têm durações diferentes. Com a linha do tempo recolhida, o seletor de velocidade alterna entre 1×, 2×, 4× e 8×. Com a linha aberta, ele oferece predefinições, controle deslizante e valor editável, de 0,25× a 8×.
- A régua usa o primeiro marco visível de cada mês e, para cada capítulo, a primeira referência como capítulo principal ou a primeira menção disponível. A palavra «capítulo» aparece sob o primeiro número da parte inferior da régua. As setas, os cartões e as teclas de navegação do controle permitem escolher marcos.
- A legenda começa recolhida no desktop e no celular e fica encostada à esquerda da barra inferior. O crédito do OpenStreetMap aparece acima da legenda quando ela está aberta.
- O relato acompanha o acontecimento selecionado e os marcos da reprodução. Ele abre no canto superior direito e pode ser recolhido para uma seta nesse canto. No celular, a primeira reprodução mostra apenas a seta se o visitante ainda não tiver aberto um relato. Recolher mantém a seta disponível. Fechar com o × esconde também a seta até a seleção de um marco. No desktop, é possível mover o balão pelo cabeçalho com o ponteiro ou com as setas do teclado. No celular, o botão de mais abre juntos os personagens, as fontes e os outros marcos do local.
- O filtro aceita vários personagens, um só ou nenhum. Quando há um único personagem selecionado, a linha do tempo aberta mostra sua nota de perfil. Os trechos e os marcos seguem a seleção. O elenco de um balão inclui os personagens citados naquele marco.
- Os personagens começam em Bois-Joli e mantêm a última posição registrada quando param. Personagens selecionados que compartilham posição formam um único grupo. Os ícones distinguem Família, Marquês, Marquesa, Arthur, Geneviève, Geneviève com Arthur e demais personagens. Passe o ponteiro, toque ou use o foco no ícone para consultar a composição. Mortes permanecem como marcos no mapa após a saída do respectivo viajante da animação.
- A reprodução desloca o mapa para seguir os grupos em escala estável até a chegada ao Bouffay, em 24 de dezembro. A partir dali, enquadra os lugares de Nantes e mantém a câmera parada. Ao partir de um enquadramento fechado na etapa anterior a Nantes, pode abrir a escala uma vez para acomodar o percurso. O zoom manual continua disponível. O movimento reduzido avança pelos marcos, com a posição dos grupos estável entre eles.
- Preserve o reaproveitamento dos marcadores e a altura da barra durante o play. Mudanças fracionárias de zoom feitas com `setView` sem animação em cada quadro reinicializam a grade de mosaicos do Leaflet e podem deixar o mapa em branco. Os títulos longos cabem no cartão do marco e podem aparecer abreviados na barra estreita. A transparência da barra vem da cor semitransparente.

## Edição dos dados

- `lugares` associa uma chave a `[nome, latitude, longitude, notaDePrecisão]`. A nota, quando presente, aparece no balão e indica o caráter aproximado da posição.
- `pessoas` associa um identificador de uma letra a `[nome, cor, perfil]`. Sequências de letras como `'gp'` representam os personagens do marco ou do deslocamento. Use as mesmas chaves em todo o arquivo.
- As chaves atuais são `g` (Geneviève), `j` (Justine), `q` (Marquesa), `m` (Marie), `a` (Arthur), `b` (Jacques), `p` (Pierre), `l` (Louis), `s` (Marquês) e `t` (Tonio). `f` e `ga` identificam ícones calculados para grupos.
- `capitulos` associa o número do capítulo a `[romano, páginaNoPDF]`. O número usado no fragmento `#page=` é a posição no PDF, enquanto citações como `p. 271` usam a página impressa.
- Cada entrada de `marcos` segue `[data, título, local, elenco, capítulos, relato, rota?, tipo?, viajantes?, animação?]`. `elenco` indica quem aparece no relato e serve ao filtro de marcos. `viajantes` indica quem percorre a rota e assume o elenco quando omitido. Use `null` para pular um campo posicional. A rota é uma sequência de chaves de lugares. Tipos presentes incluem `separação`, `reencontro`, `prisão` e `morte`.
- Por padrão uma rota parte da unidade anterior ao marco e chega ao índice dele. `animação.inicio` permite adiantar ou atrasar a partida. `animação.paralelos` aceita entradas `[viajantes, início, fim, rota, estilo?]`. Início e fim são deslocamentos em relação ao índice do marco. `animação.baixas` identifica os personagens retirados da animação naquele marco.
- Ao inserir ou reordenar marcos, confira os deslocamentos relativos dos trechos próximos. Percorra as rotas de cada viajante na ordem de partida. A origem de um trecho deve coincidir com o destino anterior, e dois trechos da mesma pessoa não devem se sobrepor. Confira também a posição do grupo em cada partida e reencontro.
- Use o estilo padrão para etapas narradas, `inferido` para conexões aproximadas entre referências e `lacuna` para itinerários em aberto. As curvas e as setas indicam a sequência das etapas sobre o mapa atual. O trecho pontilhado entre Fougères e Savenay indica a lacuna entre as duas referências conhecidas.

## Fontes e limites históricos

- A referência principal é a edição francesa de 1920 nos capítulos XIX a XXXVII. O acervo pai tem o OCR pesquisável e o fac-símile francês. Use o OCR para localizar passagens e consulte a imagem impressa para confirmar grafias, datas e páginas. As convenções do acervo estão no `AGENTS.md` da pasta pai, quando a cópia de trabalho está dentro dele.
- Em cada balão, registre os capítulos e a página impressa quando pertinente. O rodapé do site remete à edição no Google Livros. Pelo protocolo `file:`, a cópia no acervo também liga ao fac-símile local em `../pdf/555713812-000-Une-Famille-de-Brigands.pdf`.
- Explicite aproximações como a posição de Bois-Joli, a Sainte-Luce ainda não identificada e o ponto do afogamento no Loire. O endereço da rue de la Fosse usa a Base Adresse Nationale como referência cartográfica atual. Os verbetes do Nantes Patrimonia localizam o antigo Entrepôt e contextualizam as *noyades*. A identificação das vítimas segue o relato, incluindo a inferência registrada no balão sobre Justine.
- O capítulo XX data a decisão de buscar refúgio em 3 de outubro e as partidas em 4 de outubro. O capítulo XL menciona 3 de outubro retrospectivamente. O atlas segue a sequência detalhada do capítulo XX.
- Distinga Arthur, chamado de marquês após a morte do pai, do Marquês de Sérant indicado pelo ícone próprio. Distinga também o comandante Charles Rambure, personagem do recorte, do coronel homônimo do prefácio.

## Verificação

- Rode `node --check dados.js`, `node --check percursos.js` e `node --check mapa.js` para verificar a sintaxe JavaScript. Use `git diff --check` para revisar o diff.
- Abra `index.html` no navegador. Confira em desktop e celular a casinha, play, pausa, retomada, fim e recomeço. Teste os estados da legenda, da linha do tempo e do relato. Confira o ciclo de velocidade com a barra recolhida, o campo editável com a barra aberta e o filtro vazio e por personagem. No desktop, teste também os cartões e o zoom com a roda do mouse. Confira os links locais quando o acervo estiver presente.
- Nas mudanças de movimento, teste a partida desde o panorama e desde um marco ampliado. Confira as separações do início de outubro, os reencontros de outubro e dezembro, o pontilhado de Fougères a Savenay e a passagem a janeiro de 1794. Verifique a preferência por movimento reduzido. Com rede lenta, observe se o mapa-base e a altura da barra permanecem estáveis. Sem os mosaicos, confira se o aviso aparece e se a figura do percurso continua utilizável.
- Depois do push, aguarde o build do GitHub Pages e abra o site público. Confira o OpenStreetMap, a reprodução, a navegação pela linha do tempo e a abertura dos balões. Os links para o PDF local aparecem apenas na versão `file:`.
