import { bundles, seasons, plantDays, itemIcon } from './catalog.js'

// Seasons are 0..3. An empty season list keeps the task in the annual column.
// Keys reference the original save slots, even when ingredients are repeated.
export const guide = {}
function source(id, when, category, hint, detail, days, weather) {
  guide[id] = { when: Array.from(when, Number), category, hint, detail, days, weather }
}

const wild = [
  [
    'Procure na Floresta Cinzaseiva e nos caminhos da montanha.',
    'Vasculhe a vila e o caminho da parada de ônibus. Pierre também vende na Dança das Flores.',
    'Explore a montanha e a trilha ao norte da fazenda.',
    'Procure na vila ou na floresta. Também há venda na Dança das Flores.',
  ],
  [
    'Procure na montanha e nos caminhos do vale. Se perder a coleta, plante uma muda de uva até o dia 18 do outono para colher em dez dias.',
    'Explore a floresta ou a parada de ônibus. Pode aparecer na caverna de morcegos.',
    'Procure as flores rosadas nos caminhos da vila, floresta e montanha.',
  ],
  [
    'Procure na floresta. Também aparece em cavernas de cogumelos e no Bosque Secreto.',
    'Explore a trilha ao norte da fazenda e os caminhos da montanha.',
    'Procure nos caminhos do vale e sacuda os áceres na segunda metade do outono.',
    'Procure no chão ou sacuda arbustos com frutos entre os dias 8 e 11 do outono.',
  ],
  [
    'Use a enxada em solo escavável e pontos de artefato. Gosmas azuis nas minas também podem deixar uma raiz.',
    'Procure na neve ou entre os itens deixados pelos espíritos da poeira nos pisos gelados das minas.',
    'Use a enxada fora da fazenda em solo escavável, inclusive na praia e nos pontos de artefato.',
    'Procure na superfície da neve, especialmente na montanha e na floresta.',
  ],
]
wild.forEach((row, season) => row.forEach((text, i) => {
  source('b' + season + '-' + i, season === 1 && i === 0 ? '12' : String(season), 1,
    season === 3 && [0, 2].includes(i) ? 'Neve · Use a enxada' : 'Coleta · ' + seasons[season], text)
}))

source('b4-0', '', 3, 'Construção · Primeiro lote', 'Corte árvores e galhos. Separe 99 madeiras neste espaço e outras 99 no segundo. A ponte da praia e as construções usam madeira extra.')
source('b4-1', '', 3, 'Construção · Segundo lote', 'Reserve mais 99 madeiras para o segundo espaço. Os dois lotes somam 198 madeiras e são entregues separadamente.')
source('b4-2', '', 3, 'Construção · Picareta', 'Quebre rochas na fazenda ou nas minas. Robin também vende pedras.')
source('b4-3', '', 3, 'Tocos e troncos grandes', 'Use um machado de cobre nos tocos grandes ou um de aço nos troncos. Os tocos do Bosque Secreto voltam todos os dias.')

const desert = 'Após concluir o Cofre, pegue o ônibus na parada por 500 ouros. Procure pelo chão no Deserto de Calico.'
const red = 'Procure nos pisos de lava das minas ou no Bosque Secreto no verão e no outono. Se usar no conjunto de exóticos, separe outro para Tinta.'
const purple = 'Explore os pisos de lava das minas a partir do 81 ou a caverna de cogumelos. A Pesquisa de campo pede um exemplar próprio.'
const maple = 'Instale uma torneirinha em um ácer adulto. Reserve um xarope para o Cozinheiro antes de usar outro em Recursos exóticos.'
const oak = 'Instale uma torneirinha em um carvalho adulto. Separe uma resina para Encantador e outra se for fabricar um barril.'
;[
  ['Deserto · Palmeiras', desert + ' Sacuda também as palmeiras.'],
  ['Deserto · Coleta', desert],
  ['Minas · Enxada', 'Revire a terra das minas e quebre as caixas e os barris.'],
  ['Minas · Bosque Secreto', red],
  ['Minas · Piso 81 em diante', purple],
  ['Torneirinha · Ácer', maple],
  ['Torneirinha · Carvalho', oak],
  ['Torneirinha · Pinheiro', 'Instale uma torneirinha no tronco de um pinheiro adulto e espere o alcatrão.'],
  ['Bosque Secreto · Primavera', 'Procure na primavera no Bosque Secreto ou na Fazenda na Floresta. A caverna de cogumelos também pode produzi-lo.'],
].forEach(([hint, text], i) => source('b5-' + i, i === 8 ? '0' : '', 1, hint, text))

function crop(id, when, days, detail) {
  source(id, when, 0, days + ' dias até a colheita', detail, days)
}
const growing = [
  ['Compre sementes no Pierre. Na maioria das fazendas você recebe sementes para começar.',
   'Plante sementes de batata. Cada planta pode render batatas extras.',
   'Reserve uma couve-flor comum para a Copa antes de vender a colheita.',
   'Compre um kit de feijão no Pierre. A treliça bloqueia a passagem. Deixe acesso para regar.'],
  ['Plante uma muda de tomate e colha mais vezes sem replantar.',
   'Plante sementes de pimenta. A planta volta a produzir no verão.',
   'Use sementes de mirtilo. A primeira colheita demora mais que as seguintes.',
   'Separe um melão para este conjunto além dos cinco de qualidade, caso escolha essa opção.'],
  ['Comece no verão para colher várias vezes até o fim do outono. Separe outro lote se escolher o milho de qualidade.',
   'A berinjela continua produzindo depois da primeira colheita.',
   'Separe uma abóbora comum além do lote de qualidade, se escolher essa opção.',
   'Compre sementes no Pierre. Escavadores nos primeiros pisos das minas também podem deixar inhame.'],
]
growing.forEach((row, season) => row.forEach((text, i) =>
  crop('b' + (6 + season) + '-' + i, season === 2 && i === 0 ? '12' : String(season), plantDays[season][i], text)))
;['0', '1', '2', '12'].forEach((when, i) => crop('b9-' + i, when, [4, 12, 13, 14][i],
  'Escolha três dos quatro cultivos. Guarde cinco unidades de qualidade ouro ou superior de cada tipo escolhido. Use fertilizante antes de semear e plante a mais, pois a qualidade varia. Reserve também a unidade da Copa.'))

const care = 'Alimente e faça carinho diariamente. Amizade e bom humor aumentam a chance de produtos grandes.'
;[
  ['Vaca · Celeiro', 'Use o balde de leite em uma vaca adulta. ' + care],
  ['Galinha marrom', 'Crie uma galinha marrom. Confira a cor na tela de compra da Marnie. ' + care],
  ['Galinha branca', 'Crie uma galinha branca. O ovo grande marrom ocupa outro espaço. ' + care],
  ['Cabra · Celeiro grande', 'Use o balde na cabra adulta, que dá leite a cada dois dias. ' + care],
  ['Ovelha ou coelho', 'Tosquie uma ovelha no celeiro de luxo ou recolha a lã deixada por coelhos no galinheiro de luxo.'],
  ['Pata · Galinheiro grande', 'Alimente a pata. Depois de adulta, pode botar um ovo a cada dois dias. A pena é para o conjunto Tinta.'],
].forEach(([hint, text], i) => source('b10-' + i, '', 3, hint, text))
;[
  ['Gerador de óleo', 'Processe uma trufa. No nível 8 de cultivo, faça o gerador com 50 gosmas, 20 madeiras de lei e uma barra de ouro. Guarde antes uma trufa sem processar para o Cozinheiro.'],
  ['Tear · Lã', 'Processe lã no tear. No nível 7 de cultivo, faça o tear com 60 madeiras, 30 fibras e um alcatrão de pinho. Um jornal ensopado na máquina de reciclagem também pode render tecido.'],
  ['Prensa · Leite de cabra', 'Coloque leite de cabra na prensa de queijo. Reserve o leite grande para Produtos animais se precisar.'],
  ['Prensa · Leite de vaca', 'Coloque leite de vaca na prensa. Produtos animais dá uma prensa. Para fabricar no nível 6 de cultivo, use 45 madeiras, 45 pedras, 10 madeiras de lei e uma barra de cobre.'],
  ['Apiário · Fora do inverno', 'Deixe o apiário ao ar livre da primavera ao outono. Plantações de outono dá um apiário. No nível 3 de cultivo, use 40 madeiras, oito carvões, uma barra de ferro e um xarope de ácer para fabricar outro.'],
  ['Jarra de conserva · Fruta', 'Use uma fruta na jarra de conserva. Legumes viram picles. Plantações de qualidade dá uma jarra. Para fabricar no nível 4 de cultivo, use 50 madeiras, 40 pedras e oito carvões.'],
].forEach(([hint, text], i) => source('b11-' + i, i === 4 ? '012' : '', 3, hint, text))
;['Macieira', 'Damasqueiro', 'Laranjeira', 'Pessegueiro', 'Romãzeira', 'Cerejeira'].forEach((tree, i) => {
  const season = [2, 0, 1, 1, 2, 0][i]
  const extra = i === 0 ? 'Priorize três maçãs para Forragem.' : i === 4 ? 'Guarde a primeira romã para Encantador.' : ''
  source('b11-' + (6 + i), String(season), 1, tree + ' · ' + seasons[season],
    (season === 0 ? 'A muda leva 28 dias. Na primeira primavera procure a fruta na caverna de morcegos ou no Carrinho. ' :
      'Plante a muda na estação anterior e mantenha os oito espaços ao redor livres por 28 dias. ') +
    (season === 0 ? '' : 'A caverna de morcegos e o Carrinho também são alternativas para frutas. ') + extra)
})

function fish(id, when, where, time, weather = '', more = '') {
  const place = where + ' · ' + time
  source(id, when, 2, place + (weather ? ' · ' + weather : ''),
    'Pesque em ' + where.toLowerCase() + ' (' + time + '). ' +
    (weather === 'chuva' ? 'Precisa de chuva. ' : weather === 'sol' ? 'Procure em dias de sol. ' : 'Qualquer clima. ') + more,
    null, weather)
}
fish('b12-0', '01', 'Rio', '6h–19h', 'sol', 'Também aparece com vento.')
fish('b12-1', '012', 'Rio', '6h–0h', 'chuva', 'No rio da vila ou da floresta na primavera e no outono. No verão, procure no lago do Bosque Secreto.')
fish('b12-2', '012', 'Rio', '9h–2h', 'chuva')
fish('b12-3', '23', 'Rio', '6h–19h')
fish('b13-0', '', 'Lago da montanha', '6h–19h')
fish('b13-1', '', 'Bosque Secreto', 'qualquer hora', '', 'Na primavera, verão e outono o lago da montanha também serve. No inverno use o bosque ou o esgoto.')
fish('b13-2', '', 'Lago da montanha', 'qualquer hora')
fish('b13-3', '13', 'Lago da montanha', '6h–19h')
fish('b14-0', '023', 'Oceano', '6h–19h')
fish('b14-1', '13', 'Oceano', '6h–19h')
fish('b14-2', '12', 'Oceano', '6h–19h', 'chuva')
fish('b14-3', '12', 'Oceano', '6h–14h')
fish('b15-0', '2', 'Rio', '12h–2h', 'chuva', 'Também no lago da montanha ou no lago da floresta. No inverno, uma alternativa é o totem de chuva.')
fish('b15-1', '', 'Rio', '18h–2h')
fish('b15-2', '02', 'Oceano', '16h–2h', 'chuva')
bundles[16].items.forEach(({ id, index }) => {
  const water = [1, 6, 7].includes(index) ? 'água doce' : 'oceano'
  const beach = [3, 4, 8, 9].includes(index)
  source(id, '', 2, beach ? 'Praia ou covo no mar' : 'Covo · ' + water,
    'Coloque um covo com isca em ' + water + ' e confira na manhã seguinte. ' +
    (beach ? 'Também pode ser recolhido na areia da praia.' : index === 2 ?
      'Caranguejos de pedra nas minas também podem deixar um. Com as quatro conchas da praia você completa o conjunto sem usar covos.' :
      'No nível 3 de pesca, compre o covo do Willy por 1.500 ouros ou faça um com 40 madeiras e três barras de ferro.'))
})
fish('b17-0', '1', 'Oceano', '12h–16h', 'sol', 'A janela no verão é curta. Vá à praia antes do meio-dia.')
fish('b17-1', '', 'Lagos das minas', 'qualquer hora', '', 'Pisos 20 e 60. Fantasmas também podem deixar esse peixe.')
fish('b17-2', '', 'Lago do deserto', '6h–20h', '', 'Conclua os quatro pagamentos do Cofre para restaurar o ônibus. Compre a passagem por 500 ouros na parada entre 10h e 17h.')
fish('b17-3', '', 'Bosque Secreto', 'qualquer hora', '', 'Abra o caminho com o machado de aço. Também aparece na Fazenda na Floresta.')

;['cobre', 'ferro', 'ouro'].forEach((metal, i) => source('b18-' + i, '', 4,
  'Minas · ' + ['Pisos 1–39', 'Pisos 41–79', 'Pisos 81–119'][i],
  'Coloque cinco minérios de ' + metal + ' e um carvão na fornalha. Separe uma barra para o Ferreiro antes de melhorar ferramentas.'))
;[
  ['Minas · Vários pisos', 'Recolha o cristal claro no chão da mina. Entregue o quartzo bruto, sem refiná-lo.'],
  ['Minas · Pisos 1–39', 'Procure no chão dos primeiros pisos ou abra geodos comuns com o Clint.'],
  ['Minas · Pisos 41–79', 'Procure na região de gelo e nos geodos congelados. Guarde também um geodo fechado para a Pesquisa de campo.'],
  ['Minas · Pisos 81–119', 'Procure os cristais vermelhos no chão ou leve geodos de magma ao Clint.'],
  ['Minas · Gosmas', 'Acumule 99 unidades deixadas pelas gosmas. Se já tiver duas outras opções, guarde os recursos.'],
  ['Minas · Morcegos', 'Junte dez asas deixadas por morcegos a partir da região dos pisos 30.'],
  ['Minas · Fantasmas', 'Procure entre os itens de fantasmas na região de gelo ou de cabeças de metal nos pisos de lava.'],
  ['Minas · Pisos de lava', 'Procure entre os itens de criaturas das sombras a partir do piso 81.'],
].forEach(([hint, text], i) => source('b' + (i < 4 ? 19 : 20) + '-' + i % 4, '', 4, hint, text))

source('b21-0', '', 1, 'Torneirinha · Ácer', maple)
source('b21-1', '1', 1, 'Bosque Secreto · Verão', 'Leve o machado de aço ao noroeste da Floresta Cinzaseiva. Procure o broto no bosque no verão. Árvores em forma de samambaia da chuva verde são outra fonte.')
source('b21-2', '012', 3, 'Porco · Antes do inverno', 'Compre um porco no celeiro de luxo e alimente-o por dez noites. Deixe-o sair em um dia seco com espaço livre. No inverno procure a trufa no Carrinho. Entregue sem transformar em óleo.')
crop('b21-3', '1', 7, 'Plante sementes de papoula no verão. Guarde uma flor antes de vender.')
source('b21-4', '', 6, 'Cozinha · Peixe, alga e arroz', 'Aprenda na TV em 21 de verão ou compre a receita no Saloon por 300 ouros. Cozinhe um peixe, uma alga marinha e um arroz na cozinha ou com um kit culinário. Robin adiciona a cozinha por 10.000 ouros e 450 madeiras. O Saloon às vezes vende o prato.')
source('b21-5', '', 6, 'Cozinha · Um ovo', 'A receita já vem aprendida. Frite um ovo na cozinha ou com um kit culinário. Prefira um ovo pequeno para poupar os grandes. Confira também o prato do dia no Saloon.')
source('b22-0', '', 1, 'Minas · Bosque Secreto', red)
source('b22-1', '', 1, 'Praia · Poças de maré', 'Conserte a ponte à direita da praia com 300 madeiras e procure o ouriço nas poças do outro lado.')
crop('b22-2', '12', 8, 'Plante sementes de girassol no verão ou no outono. Entregue uma flor.')
source('b22-3', '', 3, 'Pata · Galinheiro grande', 'Alimente e faça carinho na pata diariamente. Após cinco noites bem alimentada ela amadurece. Com amizade e bom humor pode deixar uma pena no lugar do ovo. O Carrinho também pode vender.')
source('b22-4', '', 4, 'Minas · Pisos 41 em diante', 'Quebre os nós azul-claros de água-marinha e os nós de gemas. Guarde uma pedra antes de doar ao museu.')
crop('b22-5', '1', 9, 'No Ano 1 procure a semente ou o repolho no Carrinho. Há uma chance de sementes na Caverna da Caveira. Pierre só vende no Ano 2. Depois de 19 de verão, use a estufa da Copa e plante até 19 de inverno, com rega diária.')
source('b23-0', '', 1, 'Minas · Piso 81 em diante', purple)
source('b23-1', '3', 1, 'Praia · Inverno', 'Percorra a praia no inverno. Guarde a concha de náutilo, não o fóssil de náutilo. Demetrius também pode enviá-la pelo correio.')
fish('b23-2', '', 'Lago da montanha', 'qualquer hora', '', 'Também aparece no rio da floresta.')
source('b23-3', '', 4, 'Minas · Pisos 41–79', 'Quebre pedras nos pisos de gelo. Leve um geodo congelado ainda fechado ao Centro.')
crop('b24-0', '12', 4, 'Plante ao menos dez sementes de trigo entre o verão e o outono. Use a foice na colheita. Reserve dez unidades sem moer.')
source('b24-1', '', 3, 'Rancho da Marnie · Silo', 'Compre dez palhas da Marnie ou retire-as do dispensador de um galinheiro ou celeiro com espaço no comedouro. Robin constrói o silo com 100 ouros, 100 pedras, 10 argilas e cinco barras de cobre. Corte grama para encher o silo.')
source('b24-2', '2', 1, 'Macieira · Três frutas', 'Plante uma macieira no começo do verão. Deixe os oito espaços vizinhos livres por 28 dias. Colha três maçãs no outono antes de usar outra em Artesão. As qualidades podem ser diferentes.')
source('b25-0', '', 1, 'Torneirinha · Carvalho', oak)
source('b25-1', '', 3, 'Barril · Qualquer fruta', 'Coloque uma fruta no barril e reserve cerca de sete dias. O conjunto Artesão dá um barril. Também é possível fabricar um no nível 8 de cultivo. Não precisa envelhecer o vinho.')
source('b25-2', '', 3, 'Coelho · Galinheiro de luxo', 'Alimente e acaricie o coelho desde cedo. Ele amadurece após seis noites e pode deixar um pé em vez de lã. Confira também o Carrinho ou as serpentes da Caverna da Caveira.')
source('b25-3', '2', 1, 'Romãzeira · Outono', 'Plante a romãzeira no começo do verão. Mantenha os oito espaços vizinhos livres por 28 dias. Guarde a primeira romã para Encantador. Procure também na caverna de morcegos e no Carrinho.')
for (const b of bundles.filter((b) => b.room === 5)) {
  source(b.items[0].id, '', 6, 'Cofre · ' + b.name, 'Pague este valor no pergaminho do Cofre. Os quatro pagamentos somam 42.500 ouros e restauram o ônibus.')
}

export function seasonLabel(id) {
  const { when } = guide[id]
  return when.length ? when.map((s) => seasons[s]).join(' · ') : 'Ano inteiro'
}

export function iconFor(item) {
  const category = guide[item.id].category
  return category === 2 ? 12 : category === 4 ? 9 : itemIcon(item)
}

export const unlock = [
  'Leia o pergaminho e visite o Feiticeiro', 'Após 1 conjunto', 'Após 1 conjunto',
  'Após 2 conjuntos', 'Após 3 conjuntos', 'Após 4 conjuntos',
]
export const benefits = [
  'Ponte da pedreira', 'Estufa', 'Remoção da pedra brilhante',
  'Carrinhos de mina', 'Amizade na vila', 'Ônibus para o deserto',
]
