# LocalLeaf 🍃

Seu bullet journal digital, sem pautas e sem servidor. O LocalLeaf transcreve a estrutura do seu caderno físico — notas, gastos, compromissos e itens importantes — para um aplicativo web simples, feito apenas com HTML, CSS e JavaScript.

## O que é

O LocalLeaf é um visualizador de bullet journal que **não armazena nenhuma informação**. Ele apenas lê e exibe os dados fornecidos por você, a partir de duas fontes:

- **Arquivo local** (`.json` ou `.txt`)
- **Servidor web externo** (via URL)

Assim, os seus dados nunca saem do seu controle: você decide de onde eles vêm e para onde vão.

## Funcionalidades

- 📝 **Notas** — anotações livres do dia a dia, com opção de marcar como importantes (⭐)
- 💸 **Gastos** — registros financeiros com valor e data
- 📅 **Compromissos** — eventos e datas
- 🔌 **Duas fontes de dados** — arquivo local ou servidor externo
- 🧩 **Suporte a `.json` e `.txt`** — o app detecta o formato automaticamente
- 📖 **Notas multilinha** — apenas a primeira linha aparece no card; expanda para ver o texto completo e editar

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
   - **Arquivo local**: selecione um `.json` ou `.txt`.
   - **Servidor externo**: cole a URL do endpoint.
3. Clique em **Carregar** e veja o seu bullet journal renderizado.

## Formato dos dados

### JSON

```json
{
  "notas": [
    { "texto": "Ler 20 páginas", "importante": false, "data": "2026-12-01" },
    { "texto": "Renovar o documento", "importante": true, "data": "2026-12-01" }
  ],
  "gastos": [
    { "texto": "Café", "valor": "8,50", "data": "2026-12-01" }
  ],
  "compromissos": [
    { "texto": "Dentista", "data": "2026-12-05 10:00" }
  ]
}
```

As notas podem ser uma simples string ou um objeto com os campos `texto`, `importante` (`true`/`false`) e `data` (data em que foram adicionadas). O campo `texto` pode conter múltiplas linhas — apenas a primeira é exibida no card, e o texto completo pode ser visualizado e editado ao clicar em "expandir".

### TXT

Use cabeçalhos com `#` para separar as seções. O app reconhece seções que contenham as palavras "gasto" ou "compromisso"; o restante vira nota. Para marcar uma nota como importante, inicie a linha com `!`.

```text
# Notas
Ler 20 páginas
! Renovar o documento

# Gastos
Café — 8,50

# Compromissos
Dentista — 2026-12-05
```

## Licença

Este projeto está licenciado sob a [GNU General Public License v3.0](LICENSE).
