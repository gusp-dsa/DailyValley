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
- O catálogo do Centro contém todos os conjuntos padrão. O Diário mostra metas selecionadas e tarefas personalizadas. As datas de plantio usam rega diária sem aceleradores.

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
- `src/model.js` reúne as regras de períodos, quantidades, entregas e validação dos dados.
- `src/views.jsx` e `src/main.jsx` contêm as telas, formulários e persistência.
- `src/style.css` define a geometria, o tema e as adaptações responsivas.

Projeto independente de fãs. Consulte a [wiki de Stardew Valley](https://pt.stardewvalleywiki.com/Conjuntos) para os detalhes dos conjuntos e das formas de obtenção. O site não lê nem altera os arquivos do jogo.
