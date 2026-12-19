// irrf.js — Imposto de Renda Retido na Fonte (tabela mensal + redução da Lei 15.270/2025).

import { arredondar, formatarReais, formatarNumero } from "../moeda.js";

/** Aplica a tabela progressiva sobre uma base. Retorna imposto e faixa usada. */
export function aplicarTabelaIRRF(base, faixas) {
  const achada = faixas.findIndex((f) => base <= f.ate);
  const indice = achada === -1 ? faixas.length - 1 : achada;
  const faixa = faixas[indice];
  const imposto = Math.max(0, arredondar((base * faixa.aliquota) / 100 - faixa.deducao));
  return { imposto, faixa, numeroFaixa: indice + 1 };
}

/**
 * Redução do imposto (art. 3º-A da Lei 9.250/1995, incluído pela Lei 15.270/2025).
 * Usa o RENDIMENTO TRIBUTÁVEL mensal (bruto), não a base de cálculo.
 *   até limiteIsencao: redução de até `reducaoMaxima`;
 *   até limiteSuperior: constante − coeficiente × rendimento;
 *   acima: sem redução. Nunca excede o imposto apurado.
 */
export function calcularReducao(rendimento, imposto, redutor) {
  if (!redutor || imposto <= 0) return { valor: 0, regra: "sem redução" };
  if (rendimento <= redutor.limiteIsencao) {
    return {
      valor: Math.min(imposto, redutor.reducaoMaxima),
      regra: `rendimento até ${formatarReais(redutor.limiteIsencao)}: redução de até ${formatarReais(redutor.reducaoMaxima)}`,
    };
  }
  if (rendimento <= redutor.limiteSuperior) {
    const formula = arredondar(redutor.constante - redutor.coeficiente * rendimento);
    return {
      valor: Math.min(imposto, Math.max(0, formula)),
      regra: `${formatarReais(redutor.constante)} − ${formatarNumero(redutor.coeficiente)} × ${formatarReais(rendimento)} = ${formatarReais(formula)}`,
    };
  }
  return { valor: 0, regra: `rendimento acima de ${formatarReais(redutor.limiteSuperior)}: sem redução` };
}

/**
 * Calcula o IRRF. A base pode ser pelas deduções legais (INSS + dependentes +
 * pensão alimentícia) ou pelo desconto simplificado (se configurado); usa-se o
 * método que resultar em MENOR imposto final (já com a redução).
 *
 * @param {{bruto:number, inss:number, dependentes:number, pensao?:number}} entrada
 *        `bruto` = rendimento tributável do período
 * @param {object} tabelas  objeto de tabelas.js
 */
export function calcularIRRF({ bruto, inss, dependentes, pensao = 0 }, tabelas) {
  const t = tabelas.irrf;
  const deducaoDependentes = arredondar(dependentes * t.valorPorDependente);

  const opcoes = [
    {
      metodo: "Deduções legais (INSS + dependentes + pensão)",
      base: Math.max(0, arredondar(bruto - inss - deducaoDependentes - pensao)),
      conta:
        `${formatarReais(bruto)} − INSS ${formatarReais(inss)} − dependentes ${formatarReais(deducaoDependentes)}` +
        (pensao ? ` − pensão ${formatarReais(pensao)}` : ""),
    },
  ];
  if (typeof t.descontoSimplificado === "number") {
    opcoes.push({
      metodo: "Desconto simplificado",
      base: Math.max(0, arredondar(bruto - t.descontoSimplificado)),
      conta: `${formatarReais(bruto)} − desconto simplificado ${formatarReais(t.descontoSimplificado)}`,
    });
  }

  const calculadas = opcoes.map((o) => {
    const tabela = aplicarTabelaIRRF(o.base, t.faixas);
    const reducao = calcularReducao(bruto, tabela.imposto, t.redutor);
    return { ...o, ...tabela, reducao, final: arredondar(tabela.imposto - reducao.valor) };
  });
  const escolhida = calculadas.reduce((a, b) => (b.final < a.final ? b : a));

  const passos = [
    {
      titulo: "Base de cálculo do IRRF",
      itens: calculadas.map((c) => ({ descricao: c.metodo, detalhe: c.conta, valor: c.base })),
    },
    {
      titulo: "IRRF",
      itens: [
        {
          descricao: `Método utilizado: ${escolhida.metodo}`,
          detalhe: `faixa ${escolhida.numeroFaixa}: ${formatarReais(escolhida.base)} × ${formatarNumero(escolhida.faixa.aliquota)}% − parcela a deduzir ${formatarReais(escolhida.faixa.deducao)}`,
          valor: null,
        },
        { descricao: "Imposto pela tabela progressiva", valor: escolhida.imposto },
        {
          descricao: "(−) Redução da Lei 15.270/2025",
          detalhe: escolhida.reducao.regra,
          valor: escolhida.reducao.valor,
        },
        { descricao: "IRRF a reter", detalhe: "não pode ser negativo", valor: escolhida.final },
      ],
    },
  ];

  return {
    valor: escolhida.final,
    base: escolhida.base,
    metodo: escolhida.metodo,
    reducao: escolhida.reducao.valor,
    passos,
  };
}
