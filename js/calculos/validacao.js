// validacao.js — confere se as tabelas (tabelas.js ou JSON atualizado) estão completas.

const ehNumero = (v) => typeof v === "number" && !Number.isNaN(v);

/** Retorna a lista de pendências (vazia = tudo preenchido e coerente). */
export function validarTabelas(tabelas) {
  const pendencias = [];

  if (!ehNumero(tabelas.vigencia?.ano)) {
    pendencias.push("vigencia.ano (ano de vigência das tabelas)");
  }

  (tabelas.inss?.faixas ?? []).forEach((f, i) => {
    if (!ehNumero(f.ate)) pendencias.push(`inss.faixas[${i}].ate`);
    if (!ehNumero(f.aliquota)) pendencias.push(`inss.faixas[${i}].aliquota`);
  });
  if (!(tabelas.inss?.faixas ?? []).length) pendencias.push("inss.faixas (vazio)");

  (tabelas.irrf?.faixas ?? []).forEach((f, i) => {
    if (!ehNumero(f.ate)) pendencias.push(`irrf.faixas[${i}].ate`);
    if (!ehNumero(f.aliquota)) pendencias.push(`irrf.faixas[${i}].aliquota`);
    if (!ehNumero(f.deducao)) pendencias.push(`irrf.faixas[${i}].deducao`);
  });
  if (!(tabelas.irrf?.faixas ?? []).length) pendencias.push("irrf.faixas (vazio)");

  if (!ehNumero(tabelas.irrf?.valorPorDependente)) {
    pendencias.push("irrf.valorPorDependente");
  }

  // Redutor é opcional (null = desativado); se existir, precisa estar completo.
  const r = tabelas.irrf?.redutor;
  if (r) {
    for (const campo of ["limiteIsencao", "reducaoMaxima", "limiteSuperior", "constante", "coeficiente"]) {
      if (!ehNumero(r[campo])) pendencias.push(`irrf.redutor.${campo}`);
    }
  }

  // As faixas precisam estar em ordem crescente.
  for (const nome of ["inss", "irrf"]) {
    const limites = (tabelas[nome]?.faixas ?? []).map((f) => f.ate);
    if (limites.every(ehNumero) && limites.some((l, i) => i > 0 && l <= limites[i - 1])) {
      pendencias.push(`${nome}.faixas fora de ordem crescente`);
    }
  }

  if (!ehNumero(tabelas.fgts?.aliquota)) pendencias.push("fgts.aliquota");

  const he = tabelas.horasExtras ?? {};
  if (!ehNumero(he.divisor) || he.divisor <= 0) pendencias.push("horasExtras.divisor");
  if (!ehNumero(he.adicional50)) pendencias.push("horasExtras.adicional50");
  if (!ehNumero(he.adicional100)) pendencias.push("horasExtras.adicional100");

  return pendencias;
}
