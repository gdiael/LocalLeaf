# LocalLeaf 🍃

Seu bullet journal digital, sem pautas e sem servidor. O LocalLeaf transcreve a estrutura do seu caderno físico — notas, gastos, compromissos e itens importantes — para um aplicativo web simples, feito apenas com HTML, CSS e JavaScript.

## O que é

O LocalLeaf é um visualizador e editor de bullet journal que **não persiste nada por conta própria**. Ele lê os dados fornecidos por você a partir de duas fontes:

- **Arquivo local** (`.json`)
- **Servidor web externo** (via URL)

Você também pode **salvar** as alterações de volta para um arquivo `.json` (botão "Salvar JSON"). Assim, os seus dados nunca saem do seu controle.

## Funcionalidades

- 📝 **Notas** — anotações livres do dia a dia, com opção de marcar como importantes (⭐)
- 💸 **Gastos** — registros financeiros com valor, meio de pagamento, tipo de gasto e data
- 📅 **Compromissos** — eventos e datas
- 🔌 **Duas fontes de dados** — arquivo local ou servidor externo
- 🧩 **Formato `.json`** — única entrada suportada
- 📖 **Notas multilinha** — apenas a primeira linha aparece no card; expanda para ver o texto completo e editar
- ✏️ **Edição completa** — criar, editar e excluir notas, gastos e compromissos
- 💾 **Salvar JSON** — exporta os dados atuais para um arquivo `.json`

## Estrutura do projeto

```
LocalLeaf/
├── index.html          # Página principal
├── css/
│   └── style.css       # Estilos
├── js/
│   └── app.js          # Lógica de carregamento e renderização
├── data/
│   └── exemplo.json    # Exemplo de dados
├── LICENSE             # GPLv3
└── README.md
```

## Como usar

1. Abra o `index.html` no navegador (ou sirva a pasta com um servidor estático).
2. Escolha a fonte de dados:
   - **Arquivo local**: selecione um `.json`.
   - **Servidor externo**: cole a URL do endpoint.
3. Clique em **Carregar** e veja o seu bullet journal renderizado.
4. Edite, crie ou exclua itens e clique em **Salvar JSON** para baixar as alterações.

## Formato dos dados

### JSON

```json
{
  "notas": [
    { "texto": "Ler 20 páginas", "importante": false, "data": "2026-12-01" },
    { "texto": "Renovar o documento", "importante": true, "data": "2026-12-01" }
  ],
  "gastos": [
    {
      "texto": "Café",
      "valor": "8,50",
      "data": "2026-12-01",
      "meioPagamento": "Pix",
      "tipoGasto": "ALIMENTAÇÃO"
    }
  ],
  "compromissos": [
    { "texto": "Dentista", "data": "2026-12-05 10:00" }
  ]
}
```

As notas podem ser uma simples string ou um objeto com os campos `texto`, `importante` (`true`/`false`) e `data` (data em que foram adicionadas). O campo `texto` pode conter múltiplas linhas — apenas a primeira é exibida no card, e o texto completo pode ser visualizado e editado ao clicar no card.

Os gastos podem conter os campos `texto`, `valor`, `data`, `meioPagamento` e `tipoGasto`. Os campos `meioPagamento` e `tipoGasto` não aparecem no card, apenas na janela de edição.

### Tipo de gasto

O campo `tipoGasto` aceita um dos valores abaixo. Caso o valor não corresponda a nenhum deles, ele é automaticamente tratado como `DIVERSOS`:

`DIVERSOS`, `ALIMENTAÇÃO`, `SAÚDE`, `EDUCAÇÃO`, `DOMÉSTICO`, `PETS`, `TRANSPORTE`, `TAXAS`, `COMPRAS`, `MERCEARIA`, `DOAÇÕES`, `ENTRETENIMENTO`

## Licença

Este projeto está licenciado sob a [GNU General Public License v3.0](LICENSE).
