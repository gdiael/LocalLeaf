"use strict";

const els = {
  sourceType: document.getElementById("sourceType"),
  fileControl: document.getElementById("fileControl"),
  urlControl: document.getElementById("urlControl"),
  fileInput: document.getElementById("fileInput"),
  urlInput: document.getElementById("urlInput"),
  loadBtn: document.getElementById("loadBtn"),
  saveBtn: document.getElementById("saveBtn"),
  status: document.getElementById("status"),
  listaNotas: document.getElementById("listaNotas"),
  listaGastos: document.getElementById("listaGastos"),
  listaCompromissos: document.getElementById("listaCompromissos"),
  filtroNotas: document.getElementById("filtroNotas"),
  filtroGastos: document.getElementById("filtroGastos"),
  filtroCompromissos: document.getElementById("filtroCompromissos"),
  modalOverlay: document.getElementById("modalOverlay"),
  modalTitle: document.getElementById("modalTitle"),
  modalTexto: document.getElementById("modalTexto"),
  modalValor: document.getElementById("modalValor"),
  modalMeioPagamento: document.getElementById("modalMeioPagamento"),
  modalTipoGasto: document.getElementById("modalTipoGasto"),
  modalData: document.getElementById("modalData"),
  modalImportante: document.getElementById("modalImportante"),
  modalRecorrente: document.getElementById("modalRecorrente"),
  campoValor: document.getElementById("campoValor"),
  campoMeioPagamento: document.getElementById("campoMeioPagamento"),
  campoTipoGasto: document.getElementById("campoTipoGasto"),
  campoImportante: document.getElementById("campoImportante"),
  campoRecorrente: document.getElementById("campoRecorrente"),
  modalClose: document.getElementById("modalClose"),
  modalCancel: document.getElementById("modalCancel"),
  modalSave: document.getElementById("modalSave"),
  modalDelete: document.getElementById("modalDelete"),
  btnNovaNota: document.getElementById("btnNovaNota"),
  btnNovoGasto: document.getElementById("btnNovoGasto"),
  btnNovoCompromisso: document.getElementById("btnNovoCompromisso"),
};

const TIPOS_GASTO = [
  "DIVERSOS",
  "ALIMENTAÇÃO",
  "SAÚDE",
  "EDUCAÇÃO",
  "DOMÉSTICO",
  "PETS",
  "TRANSPORTE",
  "TAXAS",
  "COMPRAS",
  "MERCEARIA",
  "DOAÇÕES",
  "ENTRETENIMENTO",
];

const TIPOS = {
  notas: {
    titulo: "Nota",
    lista: "listaNotas",
    filtro: "filtroNotas",
    campos: { texto: true, valor: false, importante: true, data: true },
  },
  gastos: {
    titulo: "Gasto",
    lista: "listaGastos",
    filtro: "filtroGastos",
    campos: {
      texto: true,
      valor: true,
      meioPagamento: true,
      tipoGasto: true,
      recorrente: true,
      importante: false,
      data: true,
    },
  },
  compromissos: {
    titulo: "Compromisso",
    lista: "listaCompromissos",
    filtro: "filtroCompromissos",
    campos: { texto: true, valor: false, importante: false, data: true },
  },
};

let dadosAtuais = null;
let tipoEmEdicao = null;
let indiceEmEdicao = null;

els.sourceType.addEventListener("change", () => {
  const isUrl = els.sourceType.value === "url";
  els.fileControl.classList.toggle("hidden", isUrl);
  els.urlControl.classList.toggle("hidden", !isUrl);
});

els.loadBtn.addEventListener("click", carregar);
els.saveBtn.addEventListener("click", salvarJson);

els.modalClose.addEventListener("click", fecharModal);
els.modalCancel.addEventListener("click", fecharModal);
els.modalSave.addEventListener("click", salvar);
els.modalDelete.addEventListener("click", excluir);
els.btnNovaNota.addEventListener("click", () => abrirNovo("notas"));
els.btnNovoGasto.addEventListener("click", () => abrirNovo("gastos"));
els.btnNovoCompromisso.addEventListener("click", () => abrirNovo("compromissos"));
els.filtroNotas.addEventListener("change", () => preencherSecao("notas"));
els.filtroGastos.addEventListener("change", () => preencherSecao("gastos"));
els.filtroCompromissos.addEventListener("change", () => preencherSecao("compromissos"));
els.modalOverlay.addEventListener("click", (e) => {
  if (e.target === els.modalOverlay) fecharModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharModal();
});

preencherSelectTipoGasto();

function carregar() {
  if (els.sourceType.value === "url") {
    carregarDeUrl(els.urlInput.value.trim());
  } else {
    carregarDeArquivo(els.fileInput.files[0]);
  }
}

function carregarDeArquivo(arquivo) {
  if (!arquivo) {
    setStatus("Selecione um arquivo primeiro.", true);
    return;
  }

  const leitor = new FileReader();
  leitor.onload = () => {
    try {
      const dados = parseDados(leitor.result);
      renderizar(dados);
      setStatus("Dados carregados de \"" + arquivo.name + "\".", false);
    } catch (erro) {
      setStatus("Erro ao ler o arquivo: " + erro.message, true);
    }
  };
  leitor.onerror = () => setStatus("Falha ao ler o arquivo.", true);
  leitor.readAsText(arquivo);
}

async function carregarDeUrl(url) {
  if (!url) {
    setStatus("Informe a URL do servidor.", true);
    return;
  }

  setStatus("Carregando de " + url + " ...", false);

  try {
    const resposta = await fetch(url);
    if (!resposta.ok) {
      throw new Error("HTTP " + resposta.status);
    }
    const texto = await resposta.text();
    const dados = parseDados(texto);
    renderizar(dados);
    setStatus("Dados carregados de \"" + url + "\".", false);
  } catch (erro) {
    setStatus("Erro ao buscar a URL: " + erro.message, true);
  }
}

function parseDados(texto) {
  return JSON.parse(texto);
}

function salvarJson() {
  if (!dadosAtuais) {
    setStatus("Nada para salvar: carregue ou crie dados primeiro.", true);
    return;
  }

  const json = JSON.stringify(dadosAtuais, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "localleaf.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  setStatus("Arquivo JSON gerado: localleaf.json", false);
}

function renderizar(dados) {
  dadosAtuais = dados;
  preencherSecao("notas");
  preencherSecao("gastos");
  preencherSecao("compromissos");
}

function preencherSecao(tipo) {
  const ul = els[TIPOS[tipo].lista];
  ul.innerHTML = "";

  const itens = dadosAtuais ? dadosAtuais[tipo] : [];
  if (!itens || !itens.length) {
    ul.appendChild(criarVazio());
    return;
  }

  const filtro = els[TIPOS[tipo].filtro].value;
  const visiveis = itens
    .map((item, indice) => ({ item, indice }))
    .filter(({ item }) => passaFiltro(item, tipo, filtro));

  if (!visiveis.length) {
    ul.appendChild(criarVazio("Nenhum item para este filtro."));
    return;
  }

  visiveis.forEach(({ item, indice }) => {
    const li = document.createElement("li");
    li.classList.add("clickable");
    if (tipo === "notas" && normalizar(item, tipo).importante) {
      li.classList.add("importante");
    }

    const corpo = document.createElement("div");
    corpo.className = "card-body";

    const texto = document.createElement("span");
    texto.className = "card-texto";
    texto.textContent = tituloDoItem(item, tipo);

    corpo.appendChild(texto);
    li.appendChild(corpo);

    li.addEventListener("click", () => abrirModal(tipo, indice));

    const meta = metaDoItem(item, tipo);
    if (meta) {
      const span = document.createElement("span");
      span.className = "meta";
      span.textContent = meta;
      li.appendChild(span);
    }

    ul.appendChild(li);
  });
}

function passaFiltro(item, tipo, filtro) {
  if (filtro === "semFiltro") return true;

  const obj = normalizar(item, tipo);

  if (filtro === "importantes") {
    return tipo === "notas" && obj.importante;
  }

  const data = parseData(obj.data);
  if (!data) return false;

  if (filtro === "mesAtual") {
    const hoje = new Date();
    return (
      data.getFullYear() === hoje.getFullYear() &&
      data.getMonth() === hoje.getMonth()
    );
  }

  if (filtro === "ultimos30") {
    const hoje = new Date();
    const limite = new Date();
    limite.setDate(limite.getDate() - 30);
    return data >= limite && data <= hoje;
  }

  return true;
}

function parseData(texto) {
  if (!texto) return null;
  const match = String(texto).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function tituloDoItem(item, tipo) {
  const obj = normalizar(item, tipo);
  if (tipo === "notas") {
    return primeiraLinha(obj.texto);
  }
  return obj.texto || "(sem título)";
}

function metaDoItem(item, tipo) {
  const obj = normalizar(item, tipo);
  const partes = [];
  if (tipo === "gastos" && obj.valor) {
    partes.push("R$ " + obj.valor);
  }
  if (obj.data) {
    partes.push(obj.data);
  }
  return partes.join(" · ");
}

function normalizar(item, tipo) {
  if (typeof item !== "object" || item === null) {
    item = { texto: String(item) };
  }

  const base = {
    texto: String(item.texto || item.titulo || item.descricao || ""),
    data: item.data || "",
  };

  if (tipo === "notas") {
    base.importante = !!item.importante;
  }
  if (tipo === "gastos") {
    base.valor = item.valor || "";
    base.meioPagamento = item.meioPagamento || "";
    base.tipoGasto = normalizarTipoGasto(item.tipoGasto);
    base.recorrente = !!item.recorrente;
  }

  return base;
}

function normalizarTipoGasto(valor) {
  const v = String(valor || "").trim().toUpperCase();
  return TIPOS_GASTO.includes(v) ? v : "DIVERSOS";
}

function preencherSelectTipoGasto() {
  els.modalTipoGasto.innerHTML = "";
  TIPOS_GASTO.forEach((tipo) => {
    const opcao = document.createElement("option");
    opcao.value = tipo;
    opcao.textContent = tipo;
    els.modalTipoGasto.appendChild(opcao);
  });
}

function criarVazio(mensagem) {
  const vazio = document.createElement("li");
  vazio.textContent = mensagem || "— vazio —";
  vazio.style.borderLeftColor = "var(--line)";
  vazio.style.color = "var(--muted)";
  return vazio;
}

function primeiraLinha(texto) {
  const linhas = String(texto).split(/\r?\n/);
  return linhas[0] || "(sem título)";
}

function abrirModal(tipo, indice) {
  const itens = dadosAtuais && dadosAtuais[tipo];
  if (!itens || itens[indice] === undefined) return;

  tipoEmEdicao = tipo;
  indiceEmEdicao = indice;
  const obj = normalizar(itens[indice], tipo);

  preencherModal(obj);
  els.modalOverlay.classList.remove("hidden");
}

function abrirNovo(tipo) {
  garantirDados(tipo);

  tipoEmEdicao = tipo;
  indiceEmEdicao = null;

  preencherModal({
    texto: "",
    data: dataDeHoje(),
    importante: false,
    valor: "",
  });

  els.modalOverlay.classList.remove("hidden");
}

function preencherModal(obj) {
  const tipo = TIPOS[tipoEmEdicao];

  els.modalTitle.textContent = tipo.titulo;
  els.modalTexto.value = obj.texto || "";
  els.modalData.value = obj.data || "";
  els.modalValor.value = obj.valor || "";
  els.modalMeioPagamento.value = obj.meioPagamento || "";
  els.modalTipoGasto.value = obj.tipoGasto || "DIVERSOS";
  els.modalImportante.checked = !!obj.importante;
  els.modalRecorrente.checked = !!obj.recorrente;

  els.campoValor.classList.toggle("hidden", !tipo.campos.valor);
  els.campoMeioPagamento.classList.toggle("hidden", !tipo.campos.meioPagamento);
  els.campoTipoGasto.classList.toggle("hidden", !tipo.campos.tipoGasto);
  els.campoImportante.classList.toggle("hidden", !tipo.campos.importante);
  els.campoRecorrente.classList.toggle("hidden", !tipo.campos.recorrente);
}

function garantirDados(tipo) {
  if (!dadosAtuais) {
    dadosAtuais = { notas: [], gastos: [], compromissos: [] };
  }
  if (!dadosAtuais[tipo]) {
    dadosAtuais[tipo] = [];
  }
}

function salvar() {
  if (!tipoEmEdicao) return;

  const texto = els.modalTexto.value.trim();
  if (!texto) {
    setStatus("O texto não pode ficar em branco.", true);
    return;
  }

  garantirDados(tipoEmEdicao);

  const obj = {
    texto: els.modalTexto.value,
    data: els.modalData.value.trim(),
  };
  if (TIPOS[tipoEmEdicao].campos.importante) {
    obj.importante = els.modalImportante.checked;
  }
  if (TIPOS[tipoEmEdicao].campos.valor) {
    obj.valor = els.modalValor.value.trim();
  }
  if (TIPOS[tipoEmEdicao].campos.meioPagamento) {
    obj.meioPagamento = els.modalMeioPagamento.value.trim();
  }
  if (TIPOS[tipoEmEdicao].campos.tipoGasto) {
    obj.tipoGasto = normalizarTipoGasto(els.modalTipoGasto.value);
  }
  if (TIPOS[tipoEmEdicao].campos.recorrente) {
    obj.recorrente = els.modalRecorrente.checked;
  }

  if (indiceEmEdicao === null) {
    dadosAtuais[tipoEmEdicao].push(obj);
    setStatus(TIPOS[tipoEmEdicao].titulo + " criado(a).", false);
  } else {
    dadosAtuais[tipoEmEdicao][indiceEmEdicao] = obj;
    setStatus(TIPOS[tipoEmEdicao].titulo + " atualizado(a).", false);
  }

  preencherSecao(tipoEmEdicao);
  fecharModal();
}

function excluir() {
  if (!tipoEmEdicao || indiceEmEdicao === null) return;
  if (!dadosAtuais || !dadosAtuais[tipoEmEdicao]) return;

  dadosAtuais[tipoEmEdicao].splice(indiceEmEdicao, 1);
  preencherSecao(tipoEmEdicao);
  fecharModal();
  setStatus(TIPOS[tipoEmEdicao].titulo + " excluído(a).", false);
}

function fecharModal() {
  els.modalOverlay.classList.add("hidden");
  tipoEmEdicao = null;
  indiceEmEdicao = null;
}

function dataDeHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return ano + "-" + mes + "-" + dia;
}

function setStatus(mensagem, erro) {
  els.status.textContent = mensagem;
  els.status.classList.toggle("error", !!erro);
}
