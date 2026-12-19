// atualizacao.js — busca de tabelas atualizadas e guarda no navegador (localStorage).
//
// Por que não busca direto em gov.br? Os sites da Receita Federal e da Previdência
// não liberam consulta por outro site (bloqueio CORS do navegador), e esta página
// não tem backend. Por isso a busca é feita em um JSON no mesmo formato de
// tabelas.js, publicado junto com o site (dados/tabelas.json) ou em outra URL
// configurada em tabelas.atualizacao.url.

import { validarTabelas } from "./calculos/validacao.js";

const CHAVE = "folha-clt:tabelas-atualizadas";

/** JSON não tem Infinity: a última faixa do IRRF vem com `ate: null`. */
export function normalizar(dados) {
  const t = JSON.parse(JSON.stringify(dados));
  const faixas = t.irrf?.faixas;
  if (faixas?.length && (faixas.at(-1).ate === null || faixas.at(-1).ate === undefined)) {
    faixas.at(-1).ate = Infinity;
  }
  return t;
}

/** Baixa o JSON, normaliza e valida. Lança erro com mensagem amigável. */
export async function buscarTabelas(url) {
  const separador = url.includes("?") ? "&" : "?";
  let resposta;
  try {
    resposta = await fetch(`${url}${separador}t=${Date.now()}`, { cache: "no-store" });
  } catch {
    throw new Error("Não foi possível acessar a fonte das tabelas (sem internet ou bloqueio do navegador).");
  }
  if (!resposta.ok) throw new Error(`A fonte das tabelas respondeu com erro ${resposta.status}.`);

  let dados;
  try {
    dados = await resposta.json();
  } catch {
    throw new Error("A fonte das tabelas não está em formato JSON válido.");
  }
  const tabelas = normalizar(dados);
  const pendencias = validarTabelas(tabelas);
  if (pendencias.length) {
    throw new Error(`Tabelas baixadas incompletas (${pendencias.slice(0, 3).join(", ")}...). Mantive as atuais.`);
  }
  return tabelas;
}

/** Guarda as tabelas baixadas e a data/hora em que o usuário clicou em atualizar. */
export function salvarAtualizacao(tabelas, fonte) {
  const registro = { tabelas, fonte, atualizadoEm: new Date().toISOString() };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(registro));
  } catch {
    /* sem localStorage: a atualização vale só nesta sessão */
  }
  return registro;
}

/** Recupera a última atualização guardada (ou null). */
export function carregarAtualizacao() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const registro = JSON.parse(bruto);
    const tabelas = normalizar(registro.tabelas);
    if (validarTabelas(tabelas).length) return null;
    return { ...registro, tabelas };
  } catch {
    return null;
  }
}

export function removerAtualizacao() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* ignorar */
  }
}

export function formatarDataHora(iso) {
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
