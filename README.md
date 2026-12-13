# Diário do Vale

Planejador em português para o Centro Comunitário de Stardew Valley. Aplicação React + Vite para computador e celular, com as quatro estações do Ano 1 e os 30 conjuntos padrão. Não requer servidor de aplicação nem login.

[Design no Figma](https://www.figma.com/design/UitVWymBvVVVvma6rT4PGX?node-id=2-3)

![Diário no computador](docs/diario.webp)

[Ver a tela de celular](docs/celular.webp)

## Uso

Na primeira visita, avance pelos três cartões de apresentação ou escolha **Pular guia**. Configure o nome da fazenda e as preferências e clique em **Abrir meu diário**. A partida começa no dia 1 da primavera do Ano 1, sem tarefas ou entregas marcadas. O exemplo do guia é apenas para treino. Ao voltar, o site abre a partida salva sem repetir a apresentação. Os registros ficam no navegador atual. Para trocar de aparelho, exporte uma cópia JSON e importe no outro dispositivo.

- Em **Ajustes**, ative ou desative o som dos botões e as animações da paisagem. As preferências são aplicadas na hora e ficam no dispositivo, separadas dos dados da fazenda. O efeito de seleção é gerado com Web Audio. A paisagem respeita a preferência de movimento reduzido do sistema.
- No Diário, marque o que foi obtido. A ficha de cada tarefa informa o prazo ou permite atualizar uma quantidade.
- Em **Concluir o Cofre**, marque a mesma caixa para registrar cada pagamento em ordem crescente. O Diário pula valores já pagos. A caixa fica marcada após o quarto pagamento. Desmarcar desfaz apenas o último. No Centro, os quatro valores ficam juntos e podem ser corrigidos individualmente.
- No celular, use as abas Hoje, Estação e Ano 1. O contador abaixo da lista abre os filtros.
- Consulte o calendário sem alterar o dia atual. **Usar esta data** muda o dia da partida.
- No Centro, abra uma sala, escolha o conjunto e registre as entregas. Guardar um item reserva a quantidade. Entregar aumenta o progresso. Desfazer devolve o item à reserva.
- O catálogo do Centro contém todos os conjuntos padrão. Abra as listas por conjunto no Diário ou use **Buscar item** para localizar itens de outras estações. Em **Guardados**, confira o que já pode levar ao Centro. O Guia do Ano 1 traz uma rota de preparo opcional. Os passos do guia também aparecem nas datas sugeridas. As datas de plantio consideram rega diária ao ar livre, sem aceleradores.

## Escopo da rota

Os 30 conjuntos padrão do Centro em Stardew Valley 1.6 têm 129 espaços possíveis, dos quais 110 precisam ser preenchidos. Os quatro pagamentos entram nessa conta. As reservas contam para o Diário, mas só as entregas contam para restaurar o Centro. Marque a entrega no jogo e depois no site. Itens repetidos em conjuntos diferentes precisam de unidades separadas.

A rota considera os conjuntos padrão, sem a assinatura Joja. Os conjuntos aleatórios e o conjunto perdido do cinema ficam fora do escopo. Confira a opção avançada para garantir a oferta da semente de repolho roxo antes de criar a partida no jogo. Estoque, clima, qualidade, produção animal e tempo disponível ainda influenciam a conclusão no primeiro ano.

### Referências consultadas

- [Conjuntos](https://pt.stardewvalleywiki.com/Conjuntos), [Standard Bundles](https://stardewvalleywiki.com/Bundles) e [Centro Comunitário](https://stardewvalleywiki.com/Community_Center)
- [Carrinho](https://stardewvalleywiki.com/Traveling_Cart), [repolho roxo](https://stardewvalleywiki.com/Red_Cabbage_Seeds), [frutíferas](https://stardewvalleywiki.com/Fruit_Trees) e [estufa](https://stardewvalleywiki.com/Greenhouse)
- [Celeiro](https://stardewvalleywiki.com/Barn), [galinheiro](https://stardewvalleywiki.com/Coop), [porco](https://stardewvalleywiki.com/Pig), [pata](https://stardewvalleywiki.com/Duck) e [coelho](https://stardewvalleywiki.com/Rabbit)
- [Bosque Secreto](https://stardewvalleywiki.com/Secret_Woods), [areinha](https://stardewvalleywiki.com/Sandfish), [hossomaki](https://stardewvalleywiki.com/Maki_Roll), [torneirinha](https://stardewvalleywiki.com/Tapper) e [barril](https://stardewvalleywiki.com/Keg)

## Desenvolvimento

Use Node.js 22.12 ou superior e npm.

```sh
npm ci
npm run dev
```

## Testes e distribuição

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview
```

O build em `dist/` usa caminhos relativos e navegação por hash. Pode ser servido em um subdiretório. Os arquivos WebP e as fontes são locais. O fluxo de verificação no GitHub grava as capturas em um artefato de testes.

## Organização

- `src/catalog.js` contém eventos, cultivos e requisitos de cada conjunto.
- `src/guide.js` descreve as fontes dos itens por espaço do conjunto. `src/plan.js` contém os preparativos e as datas sugeridas.
- `src/model.js` reúne as regras de períodos, quantidades, entregas e validação dos dados.
- `src/views.jsx` e `src/main.jsx` contêm as telas, formulários e persistência.
- `src/style.css` define a geometria, o tema e as adaptações responsivas.

Projeto independente de fãs. Consulte a [wiki de Stardew Valley](https://pt.stardewvalleywiki.com/Conjuntos) para os detalhes dos conjuntos e das formas de obtenção. O site não lê nem altera os arquivos do jogo.
