export const seasons = ['Primavera', 'Verão', 'Outono', 'Inverno']
export const weekdays = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
]
export const types = ['Hoje', 'Estação', 'Ano inteiro']
export const categories = [
  'Plantio',
  'Coleta',
  'Pesca',
  'Construção',
  'Mineração',
  'Eventos',
  'Outros',
]
export const icons = [15, 3, 12, 10, 9, 0, 13]
export const rooms = [
  'Sala de Artesanato',
  'Copa',
  'Aquário',
  'Sala da Caldeira',
  'Quadro de Avisos',
  'Cofre',
]
export const roomIcons = [10, 4, 12, 9, 13, 11]

// The slot ID, not the item name, distinguishes repeated requirements.
function bundle(room, name, reward, slots, need) {
  const items = slots.split('|').map((entry, index) => {
    const [label, count] = entry.split('*')
    return { label, count: Number(count || 1), index }
  })
  return { room, name, reward, items, need: need || items.length }
}

export const bundles = [
  bundle(
    0,
    'Recursos de primavera',
    '30 sementes de primavera',
    'Raiz-forte|Narciso|Alho-poró|Dente-de-leão',
  ),
  bundle(0, 'Recursos de verão', '30 sementes de verão', 'Uva|Café de jardim|Ervilha-de-cheiro'),
  bundle(
    0,
    'Recursos de outono',
    '30 sementes de outono',
    'Cogumelo comum|Ameixa selvagem|Avelã|Amora',
  ),
  bundle(
    0,
    'Recursos de inverno',
    '30 sementes de inverno',
    'Raiz de inverno|Fruta de cristal|Inhame da neve|Flor de açafrão',
  ),
  bundle(
    0,
    'Construção',
    '1 carvoaria',
    'Madeira (1º lote)*99|Madeira (2º lote)*99|Pedra*99|Madeira de lei*10',
  ),
  bundle(
    0,
    'Recursos exóticos',
    '5 pratos de outono',
    'Coco|Fruto do cacto|Cenoura subterrânea|Cogumelo vermelho|Cogumelo roxo|Xarope de ácer|Resina de carvalho|Alcatrão de pinho|Morel',
    5,
  ),
  bundle(1, 'Plantações de primavera', '20 solos foliares', 'Chirívia|Batata|Couve-flor|Vagem'),
  bundle(
    1,
    'Plantações de verão',
    '1 aspersor de qualidade',
    'Tomate|Pimenta picante|Mirtilo|Melão',
  ),
  bundle(1, 'Plantações de outono', '1 apiário', 'Milho|Berinjela|Abóbora|Inhame'),
  bundle(
    1,
    'Plantações de qualidade',
    '1 jarra de conserva',
    'Chirívia dourada*5|Melão dourado*5|Abóbora dourada*5|Milho dourado*5',
    3,
  ),
  bundle(
    1,
    'Produtos animais',
    '1 prensa de queijo',
    'Leite grande|Ovo grande marrom|Ovo grande branco|Leite grande de cabra|Lã|Ovo de pata',
    5,
  ),
  bundle(
    1,
    'Artesão',
    '1 barril',
    'Óleo de trufas|Tecido|Queijo de cabra|Queijo|Mel|Geleia|Maçã|Damasco|Laranja|Pêssego|Romã|Cereja',
    6,
  ),
  bundle(2, 'Peixes de rio', '30 iscas', 'Peixe-sol|Bagre|Alocine|Salmão híbrido'),
  bundle(2, 'Peixes de lago', '1 isca artificial', 'Achigã|Carpa|Peixe-gato-cabeçudo|Esturjão'),
  bundle(2, 'Peixes de oceano', '5 totens de praia', 'Sardinha|Atum|Cioba|Tilápia'),
  bundle(2, 'Pesca noturna', '1 anel de brilho pequeno', 'Picão-verde|Brema|Enguia'),
  bundle(
    2,
    'Covo',
    '3 covos',
    'Lagosta|Lagostim|Caranguejo|Berbigão|Mexilhão|Camarão|Lesma|Caramujo|Ostra|Concha',
    5,
  ),
  bundle(2, 'Peixes especializados', '5 pratos do mar', 'Baiacu|Peixe-fantasma|Areinha|Madeirão'),
  bundle(3, 'Ferreiro', '1 fornalha', 'Barra de cobre|Barra de ferro|Barra de ouro'),
  bundle(
    3,
    'Geólogo',
    '5 omnigeodos',
    'Quartzo|Cristal de terra|Lágrima congelada|Quartzo de fogo',
  ),
  bundle(
    3,
    'Aventureiro',
    '1 anel de ímã pequeno',
    'Gosma*99|Asa de morcego*10|Essência solar|Essência nula',
    2,
  ),
  bundle(
    4,
    'Cozinheiro',
    '3 bolos rosas',
    'Xarope de ácer|Broto de samambaia|Trufa|Papoula|Hossomaki|Ovo frito',
  ),
  bundle(
    4,
    'Tinta',
    '1 gerador de sementes',
    'Cogumelo vermelho|Ouriço-do-mar|Girassol|Pena de pato|Água-marinha|Repolho roxo',
  ),
  bundle(
    4,
    'Pesquisa de campo',
    '1 máquina de reciclagem',
    'Cogumelo roxo|Concha de náutilo|Esquálio|Geodo congelado',
  ),
  bundle(4, 'Forragem', '1 aquecedor', 'Trigo*10|Palha*10|Maçã*3'),
  bundle(4, 'Encantador', '5 barras de ouro', 'Resina de carvalho|Vinho|Pé de coelho|Romã'),
  ...['2.500', '5.000', '10.000', '25.000'].map((cost, i) =>
    bundle(
      5,
      cost + ' ouros',
      ['3 bolos de chocolate', '30 fertilizantes de qualidade', '1 para-raios', '1 cristalário'][i],
      cost + ' ouros',
    ),
  ),
].map((b, index) => ({
  ...b,
  index,
  items: b.items.map((item, j) => ({ ...item, id: 'b' + index + '-' + j, bundle: index })),
}))
export const slots = Object.fromEntries(bundles.flatMap((b) => b.items.map((i) => [i.id, i])))
export const itemIcon = (i) =>
  ({ Chirívia: 7, Batata: 6, 'Couve-flor': 4, Vagem: 5, Abóbora: 14, 'Leite grande': 8 })[
    i.label
  ] ?? (i.bundle < 4 ? 3 : roomIcons[bundles[i.bundle].room])
export const festivals = {
  13: [
    'Festival do Ovo',
    'Praça da vila',
    '9h às 14h',
    0,
    'Entre na praça da vila até as 14h. Na barraca do Pierre, cada semente de morango custa 100 ouros.',
  ],
  24: [
    'Dança das Flores',
    'Floresta Cinzaseiva',
    '9h às 14h',
    3,
    'Procure a ponte a oeste da torre do Feiticeiro.',
  ],
  39: [
    'Luau',
    'Praia',
    '9h às 14h',
    2,
    'Leve um ingrediente de boa qualidade para a sopa comunitária.',
  ],
  56: [
    'Dança das Medusas-da-Lua',
    'Praia',
    '22h à meia-noite',
    12,
    'Vá à praia à noite para encerrar o verão.',
  ],
  72: [
    'Feira de Stardew Valley',
    'Praça da vila',
    '9h às 15h',
    14,
    'Separe até nove itens para a exposição.',
  ],
  83: [
    'Véspera dos Espíritos',
    'Praça da vila',
    '22h às 23h50',
    14,
    'Explore o labirinto ao norte da praça.',
  ],
  92: [
    'Festival do Gelo',
    'Floresta Cinzaseiva',
    '9h às 14h',
    12,
    'Participe da competição de pesca no gelo.',
  ],
  99: ['Mercado Noturno', 'Praia', '17h às 2h', 11, 'Confira as sementes à venda nos barcos.'],
  100: ['Mercado Noturno', 'Praia', '17h às 2h', 11, 'Confira as sementes à venda nos barcos.'],
  101: ['Mercado Noturno', 'Praia', '17h às 2h', 11, 'Última noite do mercado.'],
  109: [
    'Festa da Estrela Invernal',
    'Praça da vila',
    '9h às 14h',
    13,
    'Leve um presente para o seu amigo secreto.',
  ],
}
export const dateInfo = (date) => ({
  season: Math.floor((date - 1) / 28),
  day: ((date - 1) % 28) + 1,
  week: weekdays[(date - 1) % 7],
})
export const cart = (date) => [5, 0].includes(date % 7)
export const plantDays = [
  [4, 6, 12, 10],
  [11, 5, 13, 12],
  [14, 5, 13, 10],
]
