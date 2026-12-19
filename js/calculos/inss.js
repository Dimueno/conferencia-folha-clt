// inss.js — INSS do empregado, cálculo progressivo por faixa.

import { arredondar, formatarReais, formatarNumero } from "../moeda.js";

/**
 * Cada faixa é tributada somente sobre a parcela do salário que cai nela.
 * Salário acima do teto (último `ate`) não gera contribuição adicional.
 *
 * @param {number} base    base de cálculo do INSS (R$)
 * @param {{faixas: {ate:number, aliquota:number}[]}} tabelaInss
 * @returns {{valor:number, baseLimitada:number, passos:object[]}}
 */
export function calcularINSS(base, tabelaInss) {
  const itens = [];
  let anterior = 0;
  let total = 0;

  tabelaInss.faixas.forEach((faixa, i) => {
    if (base > anterior) {
      const parcela = Math.min(base, faixa.ate) - anterior;
      const contribuicao = parcela * (faixa.aliquota / 100);
      total += contribuicao;
      itens.push({
        descricao: `Faixa ${i + 1} (de ${formatarReais(anterior)} até ${formatarReais(faixa.ate)}) a ${formatarNumero(faixa.aliquota)}%`,
        detalhe: `${formatarReais(arredondar(parcela))} × ${formatarNumero(faixa.aliquota)}%`,
        valor: arredondar(contribuicao),
      });
    }
    anterior = faixa.ate;
  });

  const teto = tabelaInss.faixas[tabelaInss.faixas.length - 1].ate;
  const baseLimitada = Math.min(base, teto);
  const valor = arredondar(total);

  if (base > teto) {
    itens.push({
      descricao: "Observação",
      detalhe: `base acima do teto de ${formatarReais(teto)}; contribuição limitada ao teto`,
      valor: null,
    });
  }
  itens.push({ descricao: "INSS total", detalhe: "soma das faixas, arredondada", valor });

  return {
    valor,
    baseLimitada,
    passos: [{ titulo: `INSS progressivo sobre ${formatarReais(arredondar(base))}`, itens }],
  };
}
