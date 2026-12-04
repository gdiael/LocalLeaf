"use strict";

const els = {
  sourceType: document.getElementById("sourceType"),
  fileControl: document.getElementById("fileControl"),
  urlControl: document.getElementById("urlControl"),
  fileInput: document.getElementById("fileInput"),
  urlInput: document.getElementById("urlInput"),
  loadBtn: document.getElementById("loadBtn"),
  status: document.getElementById("status"),
  listaNotas: document.getElementById("listaNotas"),
  listaGastos: document.getElementById("listaGastos"),
  listaCompromissos: document.getElementById("listaCompromissos"),
  modalOverlay: document.getElementById("modalOverlay"),
  modalTitle: document.getElementById("modalTitle"),
  modalTexto: document.getElementById("modalTexto"),
  modalValor: document.getElementById("modalValor"),
  modalData: document.getElementById("modalData"),
  modalImportante: document.getElementById("modalImportante"),
  campoValor: document.getElementById("campoValor"),
  campoImportante: document.getElementById("campoImportante"),
  modalClose: document.getElementById("modalClose"),
  modalCancel: document.getElementById("modalCancel"),
  modalSave: document.getElementById("modalSave"),
  modalDelete: document.getElementById("modalDelete"),
  btnNovaNota: document.getElementById("btnNovaNota"),
  btnNovoGasto: document.getElementById("btnNovoGasto"),
  btnNovoCompromisso: document.getElementById("btnNovoCompromisso"),
};

const TIPOS = {
  notas: {
    titulo: "Nota",
    lista: "listaNotas",
    campos: { texto: true, valor: false, importante: true, data: true },
  },
  gastos: {
    titulo: "Gasto",
    lista: "listaGastos",
    campos: { texto: true, valor: true, importante: false, data: true },
  },
  compromissos: {
    titulo: "Compromisso",
    lista: "listaCompromissos",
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

els.modalClose.addEventListener("click", fecharModal);
els.modalCancel.addEventListener("click", fecharModal);
els.modalSave.addEventListener("click", salvar);
els.modalDelete.addEventListener("click", excluir);
els.btnNovaNota.addEventListener("click", () => abrirNovo("notas"));
els.btnNovoGasto.addEventListener("click", () => abrirNovo("gastos"));
els.btnNovoCompromisso.addEventListener("click", () => abrirNovo("compromissos"));
els.modalOverlay.addEventListener("click", (e) => {
  if (e.target === els.modalOverlay) fecharModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharModal();
});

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
      const dados = parseDados(leitor.result, arquivo.name);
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
    const dados = parseDados(texto, url);
    renderizar(dados);
    setStatus("Dados carregados de \"" + url + "\".", false);
  } catch (erro) {
    setStatus("Erro ao buscar a URL: " + erro.message, true);
  }
}

function parseDados(texto, origem) {
  const nome = String(origem).toLowerCase();

  if (nome.endsWith(".json")) {
    return JSON.parse(texto);
  }

  if (nome.endsWith(".txt")) {
    return parseTxt(texto);
  }

  try {
    return JSON.parse(texto);
  } catch (_) {
    return parseTxt(texto);
  }
}

function parseTxt(texto) {
  const dados = { notas: [], gastos: [], compromissos: [] };
  let secao = "notas";

  texto.split(/\r?\n/).forEach((linha) => {
    const cabecalho = linha.match(/^#+\s*(.+)$/);
    if (cabecalho) {
      secao = mapearSecao(cabecalho[1]);
      return;
    }

    const item = linha.trim();
    if (!item) {
      return;
    }

    if (secao === "notas" && item.startsWith("!")) {
      dados.notas.push({ texto: item.slice(1).trim(), importante: true });
      return;
    }

    dados[secao].push(item);
  });

  return dados;
}

function mapearSecao(titulo) {
  const t = titulo.toLowerCase();
  if (t.includes("gasto")) return "gastos";
  if (t.includes("compromisso")) return "compromissos";
  return "notas";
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

  itens.forEach((item, indice) => {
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
  }

  return base;
}

function criarVazio() {
  const vazio = document.createElement("li");
  vazio.textContent = "— vazio —";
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
  els.modalImportante.checked = !!obj.importante;

  els.campoValor.classList.toggle("hidden", !tipo.campos.valor);
  els.campoImportante.classList.toggle("hidden", !tipo.campos.importante);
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
