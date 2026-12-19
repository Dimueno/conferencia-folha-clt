// interface.js — ÚNICO módulo que mexe no DOM. Não contém regra de cálculo.

import { tabelas as tabelasPadrao } from "./tabelas.js";
import { validarTabelas } from "./calculos/validacao.js";
import { calcularSalario } from "./calculos/salario.js";
import { calcularFerias, OPCOES_DIREITO } from "./calculos/ferias.js";
import { formatarReais, lerNumero, lerHoras } from "./moeda.js";
import { aplicarMascara, MASCARAS } from "./mascaras.js";
import {
  buscarTabelas, salvarAtualizacao, carregarAtualizacao, removerAtualizacao, formatarDataHora,
} from "./atualizacao.js";

// --- Definição dos campos dos formulários ------------------------------------

const CAMPOS_SALARIO = [
  { id: "salarioBruto", rotulo: "Salário bruto", tipo: "moeda" },
  { id: "horasExtras50", rotulo: "Horas extras 50% (hh:mm:ss)", tipo: "horas" },
  { id: "horasExtras100", rotulo: "Horas extras 100% (hh:mm:ss)", tipo: "horas" },
  { id: "diasUteis", rotulo: "Dias úteis do mês (DSR sobre HE; opcional)", tipo: "inteiro" },
  { id: "diasDsr", rotulo: "Domingos + feriados do mês (DSR; opcional)", tipo: "inteiro" },
  { id: "dependentes", rotulo: "Dependentes (IRRF)", tipo: "inteiro" },
  { id: "outrosDescontos", rotulo: "Outros descontos", tipo: "moeda" },
];

const CAMPOS_FERIAS = [
  { secao: "Remuneração" },
  { id: "salario", rotulo: "Salário", tipo: "moeda" },
  { secao: "Médias para as férias (opcional)" },
  { id: "mediaHE50", rotulo: "Média de horas extras 50% (hh:mm:ss)", tipo: "horas" },
  { id: "mediaHE100", rotulo: "Média de horas extras 100% (hh:mm:ss)", tipo: "horas" },
  { id: "mediaAdicionais", rotulo: "Média de adicionais (noturno, insalubridade, periculosidade, comissões...)", tipo: "moeda" },
  { id: "mediaVariaveis", rotulo: "Outras médias de variáveis", tipo: "moeda" },
  { secao: "Divisão das férias (CLT, arts. 130, 134 e 143)" },
  {
    id: "diasDireito", rotulo: "Faltas injustificadas no período aquisitivo", tipo: "select", numerico: true,
    opcoes: OPCOES_DIREITO.map((o) => ({ valor: o.dias, rotulo: o.rotulo })),
  },
  { id: "periodo1", rotulo: "1º período de gozo (dias)", tipo: "inteiro", padrao: "30" },
  { id: "periodo2", rotulo: "2º período de gozo (dias)", tipo: "inteiro" },
  { id: "periodo3", rotulo: "3º período de gozo (dias)", tipo: "inteiro" },
  { id: "abono", rotulo: "Vender 1/3 das férias (abono pecuniário)", tipo: "checkbox" },
  { secao: "Descontos" },
  { id: "dependentes", rotulo: "Dependentes (IRRF)", tipo: "inteiro" },
  { id: "pensaoPercentual", rotulo: "Pensão alimentícia sobre as férias (%) — se houver", tipo: "percentual" },
  {
    id: "pensaoBase", rotulo: "Base de cálculo da pensão", tipo: "select",
    opcoes: [
      { valor: "bruto", rotulo: "Total de proventos (bruto)" },
      { valor: "bruto-inss", rotulo: "Proventos − INSS" },
    ],
  },
  { id: "outrosDescontos", rotulo: "Outros descontos", tipo: "moeda" },
];

const TIPOS = {
  salario: { campos: CAMPOS_SALARIO, calcular: calcularSalario },
  ferias: {
    campos: CAMPOS_FERIAS,
    calcular: calcularFerias,
    preparar(dados) {
      const { periodo1, periodo2, periodo3, ...resto } = dados;
      return { ...resto, periodos: [periodo1, periodo2, periodo3] };
    },
  },
};

// --- Estado: tabelas em uso (padrão embutido ou última atualização) -------------

let tabelasAtivas = tabelasPadrao;
let registroAtualizacao = null;

// --- Helpers de DOM ------------------------------------------------------------

const $ = (seletor) => document.querySelector(seletor);

function el(tag, atributos = {}, ...filhos) {
  const no = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) {
    if (k === "class") no.className = v;
    else no.setAttribute(k, v);
  }
  filhos.flat().forEach((f) => no.append(f instanceof Node ? f : String(f)));
  return no;
}

function criarCampo(c, prefixo) {
  const idInput = `${prefixo}-${c.id}`;
  if (c.secao) return el("h3", { class: "secao" }, c.secao);

  if (c.tipo === "checkbox") {
    return el("label", { class: "campo check" }, el("input", { type: "checkbox", id: idInput }), c.rotulo);
  }
  if (c.tipo === "select") {
    const select = el("select", { id: idInput },
      ...c.opcoes.map((o) => el("option", { value: o.valor }, o.rotulo)));
    return el("label", { class: "campo" }, c.rotulo, select);
  }
  const mascara = MASCARAS[c.tipo];
  const input = el("input", {
    type: "text", id: idInput, inputmode: mascara.modo, autocomplete: "off",
    value: c.padrao ?? mascara.inicial,
  });
  aplicarMascara(input, c.tipo);
  return el("label", { class: "campo" }, c.rotulo, input);
}

function renderizarCampos(form, campos, prefixo) {
  form.replaceChildren(...campos.map((c) => criarCampo(c, prefixo)));
}

function lerCampos(campos, prefixo) {
  const dados = {};
  for (const c of campos.filter((x) => x.id)) {
    const input = document.getElementById(`${prefixo}-${c.id}`);
    if (c.tipo === "checkbox") dados[c.id] = input.checked;
    else if (c.tipo === "select") dados[c.id] = c.numerico ? Number(input.value) : input.value;
    else if (c.tipo === "horas") dados[c.id] = lerHoras(input.value);
    else dados[c.id] = lerNumero(input.value);
  }
  return dados;
}

const temNumeroInvalido = (dados) =>
  Object.values(dados).some((v) => typeof v === "number" && (Number.isNaN(v) || v < 0));

// --- Renderização de resultados -------------------------------------------------

function renderizarPassos(passos) {
  return passos.map((passo) =>
    el("div", { class: "bloco" },
      el("h4", {}, passo.titulo),
      el("table", {},
        el("tbody", {}, ...passo.itens.map((item, i) => {
          const ultimo = i === passo.itens.length - 1;
          return el("tr", { class: ultimo ? "destaque" : "" },
            el("td", {}, item.descricao, item.detalhe ? el("span", { class: "detalhe" }, item.detalhe) : ""),
            el("td", { class: "num" }, item.valor === null || item.valor === undefined ? "" : formatarReais(item.valor)));
        })))));
}

function mostrarErro(container, mensagem) {
  container.replaceChildren(el("p", { class: "erro" }, mensagem));
}

function calcular(tipo) {
  const container = $(`#res-${tipo}`);
  if (validarTabelas(tabelasAtivas).length) {
    return mostrarErro(container, "As tabelas estão incompletas. Use 'Atualizar tabelas' ou restaure o padrão.");
  }
  let dados = lerCampos(TIPOS[tipo].campos, tipo);
  if (temNumeroInvalido(dados)) {
    return mostrarErro(container, "Há campos inválidos (formato errado, negativos ou minutos/segundos acima de 59).");
  }
  try {
    if (TIPOS[tipo].preparar) dados = TIPOS[tipo].preparar(dados);
    const resultado = TIPOS[tipo].calcular(dados, tabelasAtivas);
    container.replaceChildren(...renderizarPassos(resultado.passos));
  } catch (erro) {
    mostrarErro(container, erro.message);
  }
}

// --- Cabeçalho das tabelas e atualização -----------------------------------------

function mostrarStatusTabelas() {
  const t = tabelasAtivas;
  const vigencia = t.vigencia.ano ? `Tabelas de ${t.vigencia.ano}` : "Tabelas incompletas";
  const origem = registroAtualizacao
    ? `atualizadas em ${formatarDataHora(registroAtualizacao.atualizadoEm)}`
    : "valores padrão do site";
  const status = $("#status-tabelas");
  status.textContent = `${vigencia} · ${origem}`;
  status.title = registroAtualizacao ? `Fonte: ${registroAtualizacao.fonte}` : "Ainda não atualizadas neste navegador";
  $("#btn-restaurar").hidden = !registroAtualizacao;

  const alerta = $("#pendencias");
  const pendencias = validarTabelas(t);
  const anoAtual = new Date().getFullYear();
  if (pendencias.length) {
    alerta.hidden = false;
    alerta.replaceChildren(
      el("strong", {}, "Tabelas incompletas. Faltam:"),
      el("ul", {}, ...pendencias.map((p) => el("li", {}, p))));
  } else if (t.vigencia.ano < anoAtual) {
    alerta.hidden = false;
    alerta.replaceChildren(el("strong", {},
      `As tabelas são de ${t.vigencia.ano}, mas estamos em ${anoAtual}. Clique em "Atualizar tabelas" e confira as fontes oficiais.`));
  } else {
    alerta.hidden = true;
  }
}

/** Aviso temporário no canto inferior (visível mesmo com a página rolada). */
let temporizadorAviso;
function avisar(texto, tipo = "") {
  const toast = $("#toast");
  toast.className = tipo;
  toast.textContent = texto;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => (toast.textContent = ""), 5000);
}

async function atualizarTabelas() {
  const botao = $("#btn-atualizar");
  botao.disabled = true;
  botao.textContent = "Atualizando...";
  try {
    const url = tabelasPadrao.atualizacao.url;
    const novas = await buscarTabelas(url);
    registroAtualizacao = salvarAtualizacao(novas, url);
    tabelasAtivas = novas;
    mostrarStatusTabelas();
    avisar(`Tabelas atualizadas em ${formatarDataHora(registroAtualizacao.atualizadoEm)} (vigência ${novas.vigencia.ano}).`, "ok");
  } catch (erro) {
    avisar(erro.message, "erro");
  } finally {
    botao.disabled = false;
    botao.textContent = "Atualizar tabelas";
  }
}

function restaurarPadrao() {
  removerAtualizacao();
  registroAtualizacao = null;
  tabelasAtivas = tabelasPadrao;
  mostrarStatusTabelas();
  avisar("Tabelas padrão restauradas.", "ok");
}

// --- Tema claro/escuro e voltar ao início ------------------------------------------

function mostrarTema() {
  const escuro = document.documentElement.classList.contains("escuro");
  const botao = $("#btn-tema");
  botao.textContent = escuro ? "☀ Modo claro" : "☾ Modo escuro";
  botao.setAttribute("aria-pressed", String(escuro));
}

function alternarTema() {
  const escuro = document.documentElement.classList.toggle("escuro");
  try {
    localStorage.setItem("folha-clt:tema", escuro ? "escuro" : "claro");
  } catch {
    /* sem localStorage: vale só nesta sessão */
  }
  mostrarTema();
}

/** O cabeçalho é fixo e de altura variável (empilha em telas estreitas): mede e reserva o espaço. */
function acompanharAlturaDoCabecalho() {
  const topo = document.querySelector(".topo");
  const ajustar = () =>
    document.documentElement.style.setProperty("--topo", `${topo.offsetHeight}px`);
  new ResizeObserver(ajustar).observe(topo);
  ajustar();
}

/** Botão flutuante: só aparece quando a página foi rolada (tela pequena ou resultado longo). */
function configurarVoltarAoTopo() {
  const botao = $("#voltar-topo");
  const atualizar = () => botao.classList.toggle("on", window.scrollY > 300);
  botao.addEventListener("click", () => {
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduzir ? "auto" : "smooth" });
  });
  window.addEventListener("scroll", atualizar, { passive: true });
  atualizar();
}

function trocarAba(nome) {
  document.querySelectorAll(".abas button").forEach((b) =>
    b.setAttribute("aria-selected", String(b.dataset.aba === nome)));
  document.querySelectorAll(".painel").forEach((p) => (p.hidden = p.id !== `aba-${nome}`));
}

// --- Inicialização ------------------------------------------------------------------

function iniciar() {
  registroAtualizacao = carregarAtualizacao();
  if (registroAtualizacao) tabelasAtivas = registroAtualizacao.tabelas;
  mostrarStatusTabelas();

  renderizarCampos($("#form-salario"), CAMPOS_SALARIO, "salario");
  renderizarCampos($("#form-ferias"), CAMPOS_FERIAS, "ferias");

  $("#calc-salario").addEventListener("click", () => calcular("salario"));
  $("#calc-ferias").addEventListener("click", () => calcular("ferias"));
  $("#btn-atualizar").addEventListener("click", atualizarTabelas);
  $("#btn-restaurar").addEventListener("click", restaurarPadrao);
  $("#btn-tema").addEventListener("click", alternarTema);
  mostrarTema();
  acompanharAlturaDoCabecalho();
  configurarVoltarAoTopo();
  document.querySelectorAll(".abas button").forEach((b) =>
    b.addEventListener("click", () => trocarAba(b.dataset.aba)));
}

iniciar();
