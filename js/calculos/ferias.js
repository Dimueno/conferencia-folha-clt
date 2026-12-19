// ferias.js — férias: períodos (art. 134 CLT), abono, médias, pensão, INSS, IRRF e líquido.

import { arredondar, formatarReais, formatarNumero } from "../moeda.js";
import { calcularINSS } from "./inss.js";
import { calcularIRRF } from "./irrf.js";

export const DIAS_BASE = 30; // divisor do valor do dia

/** Dias de direito conforme faltas injustificadas no período aquisitivo (art. 130 CLT). */
export const OPCOES_DIREITO = [
  { dias: 30, rotulo: "Até 5 faltas — 30 dias de férias" },
  { dias: 24, rotulo: "6 a 14 faltas — 24 dias de férias" },
  { dias: 18, rotulo: "15 a 23 faltas — 18 dias de férias" },
  { dias: 12, rotulo: "24 a 32 faltas — 12 dias de férias" },
];

/** Abono pecuniário: até 1/3 dos dias de direito (art. 143 CLT). */
export const diasAbonoMax = (diasDireito) => Math.floor(diasDireito / 3);

/**
 * Valida a divisão das férias. Retorna mensagem de erro, ou null se válida.
 * Regras: gozo + abono = dias de direito; fracionamento em até 3 períodos, um
 * com pelo menos 14 dias corridos e os demais com pelo menos 5 (art. 134, §1º).
 */
export function validarDivisao({ diasDireito, periodos, abono }) {
  const gozo = periodos.filter((p) => p > 0);
  if (!gozo.length) return "Informe ao menos um período de gozo (dias).";
  if (gozo.some((p) => !Number.isInteger(p))) return "Os períodos devem ser números inteiros de dias.";
  if (gozo.length > 3) return "As férias podem ser divididas em no máximo 3 períodos (art. 134, §1º, CLT).";

  const diasAbono = abono ? diasAbonoMax(diasDireito) : 0;
  const esperado = diasDireito - diasAbono;
  const total = gozo.reduce((a, b) => a + b, 0);
  if (total !== esperado) {
    return `Com ${diasDireito} dias de direito${abono ? ` e abono de ${diasAbono} dias` : ""}, os períodos de gozo devem somar ${esperado} dias (informado: ${total}).`;
  }
  if (gozo.length > 1) {
    if (!gozo.some((p) => p >= 14)) {
      return "Ao dividir as férias, um dos períodos deve ter pelo menos 14 dias corridos (art. 134, §1º, CLT).";
    }
    if (gozo.some((p) => p < 5)) {
      return "Nenhum período pode ter menos de 5 dias corridos (art. 134, §1º, CLT).";
    }
  }
  return null;
}

/**
 * @param {object} entrada
 * @param {number} entrada.salario
 * @param {number} [entrada.mediaHE50]        média mensal de horas extras 50% (horas decimais)
 * @param {number} [entrada.mediaHE100]       média mensal de horas extras 100% (horas decimais)
 * @param {number} [entrada.mediaAdicionais]  média de adicionais em R$ (noturno, insalubridade, comissões...)
 * @param {number} [entrada.mediaVariaveis]   outras médias de variáveis em R$
 * @param {number} [entrada.diasDireito]      30, 24, 18 ou 12 (faltas, art. 130)
 * @param {number[]} entrada.periodos         dias de gozo de cada período (até 3)
 * @param {boolean} [entrada.abono]           vender 1/3 (abono pecuniário)
 * @param {number} [entrada.dependentes]
 * @param {number} [entrada.outrosDescontos]  lançado no 1º período
 * @param {number} [entrada.pensaoPercentual] % de pensão alimentícia sobre as férias (0 = não há)
 * @param {"bruto"|"bruto-inss"} [entrada.pensaoBase] base de cálculo da pensão
 * @param {object} tabelas
 *
 * Regras: referência = salário + médias; valor do dia = referência ÷ 30; cada
 * período recebe dias × valor do dia + 1/3. O abono (e seu 1/3) vai no 1º período
 * e não sofre INSS/IRRF/FGTS. Cada período é tributado isoladamente (simplificação).
 */
export function calcularFerias(entrada, tabelas) {
  const {
    salario = 0,
    mediaHE50 = 0,
    mediaHE100 = 0,
    mediaAdicionais = 0,
    mediaVariaveis = 0,
    diasDireito = 30,
    periodos = [30],
    abono = false,
    dependentes = 0,
    outrosDescontos = 0,
    pensaoPercentual = 0,
    pensaoBase = "bruto",
  } = entrada;

  const erro = validarDivisao({ diasDireito, periodos, abono });
  if (erro) throw new Error(erro);
  if (!(pensaoPercentual >= 0 && pensaoPercentual <= 100)) {
    throw new Error("O percentual de pensão deve estar entre 0% e 100%.");
  }

  const gozo = periodos.filter((p) => p > 0);
  const diasAbono = abono ? diasAbonoMax(diasDireito) : 0;
  const he = tabelas.horasExtras;

  // 1) Remuneração de referência (salário + médias) -----------------------------
  const valorHora = salario / he.divisor;
  const mediaValorHE50 = arredondar(valorHora * (1 + he.adicional50 / 100) * mediaHE50);
  const mediaValorHE100 = arredondar(valorHora * (1 + he.adicional100 / 100) * mediaHE100);
  const referencia = arredondar(salario + mediaValorHE50 + mediaValorHE100 + mediaAdicionais + mediaVariaveis);
  const valorDia = referencia / DIAS_BASE;

  const passoReferencia = {
    titulo: "Remuneração de referência das férias",
    itens: [
      { descricao: "Salário base", valor: arredondar(salario) },
      { descricao: "Média de horas extras 50%", detalhe: `hora ${formatarReais(arredondar(valorHora))} × ${formatarNumero(he.adicional50 / 100 + 1)}`, valor: mediaValorHE50 },
      { descricao: "Média de horas extras 100%", detalhe: `hora ${formatarReais(arredondar(valorHora))} × ${formatarNumero(he.adicional100 / 100 + 1)}`, valor: mediaValorHE100 },
      { descricao: "Média de adicionais", valor: arredondar(mediaAdicionais) },
      { descricao: "Outras médias de variáveis", valor: arredondar(mediaVariaveis) },
      { descricao: "Remuneração de referência", valor: referencia },
      { descricao: "Valor do dia", detalhe: `${formatarReais(referencia)} ÷ ${DIAS_BASE}`, valor: arredondar(valorDia) },
    ],
  };

  // 2) Um recibo por período de gozo ------------------------------------------------
  const recibos = gozo.map((dias, i) => {
    const primeiro = i === 0;
    const ferias = arredondar(valorDia * dias);
    const tercoFerias = arredondar(ferias / 3);
    const abonoValor = primeiro && diasAbono ? arredondar(valorDia * diasAbono) : 0;
    const tercoAbono = abonoValor ? arredondar(abonoValor / 3) : 0;
    const tributavel = arredondar(ferias + tercoFerias);
    const proventos = arredondar(tributavel + abonoValor + tercoAbono);

    const inss = calcularINSS(tributavel, tabelas.inss);
    const baseDaPensao = pensaoBase === "bruto-inss" ? arredondar(proventos - inss.valor) : proventos;
    const pensao = arredondar((baseDaPensao * pensaoPercentual) / 100);
    const irrf = calcularIRRF({ bruto: tributavel, inss: inss.valor, dependentes, pensao }, tabelas);

    const outros = primeiro ? arredondar(outrosDescontos) : 0;
    const descontos = arredondar(inss.valor + irrf.valor + pensao + outros);
    const liquido = arredondar(proventos - descontos);
    const fgts = arredondar((tributavel * tabelas.fgts.aliquota) / 100);

    const itensProventos = [
      { descricao: `Férias (${dias} dias)`, detalhe: "valor do dia × dias", valor: ferias },
      { descricao: "1/3 constitucional", detalhe: "férias ÷ 3", valor: tercoFerias },
    ];
    if (abonoValor) {
      itensProventos.push(
        { descricao: `Abono pecuniário (${diasAbono} dias)`, detalhe: "valor do dia × dias vendidos", valor: abonoValor },
        { descricao: "1/3 sobre o abono", detalhe: "abono ÷ 3", valor: tercoAbono }
      );
    }
    itensProventos.push(
      { descricao: "Base tributável (férias + 1/3)", detalhe: "abono não sofre INSS/IRRF/FGTS", valor: tributavel },
      { descricao: "Total de proventos", valor: proventos }
    );

    const itensResumo = [
      { descricao: "Total de proventos", valor: proventos },
      { descricao: "(−) INSS", valor: inss.valor },
      { descricao: "(−) IRRF", valor: irrf.valor },
    ];
    if (pensaoPercentual > 0) {
      itensResumo.push({
        descricao: `(−) Pensão alimentícia ${formatarNumero(pensaoPercentual)}%`,
        detalhe: `${pensaoBase === "bruto-inss" ? "proventos − INSS" : "proventos"} = ${formatarReais(baseDaPensao)}`,
        valor: pensao,
      });
    }
    itensResumo.push(
      { descricao: "(−) Outros descontos", valor: outros },
      { descricao: "Líquido", detalhe: "proventos − descontos", valor: liquido }
    );

    const rotulo = gozo.length > 1 ? `Período ${i + 1} (${dias} dias) — ` : "";
    const passos = [
      { titulo: `${rotulo}Proventos de férias`, itens: itensProventos },
      ...inss.passos.map((p) => ({ ...p, titulo: rotulo + p.titulo })),
      ...irrf.passos.map((p) => ({ ...p, titulo: rotulo + p.titulo })),
      { titulo: `${rotulo}Resumo e líquido`, itens: itensResumo },
      {
        titulo: `${rotulo}FGTS (depósito do empregador)`,
        itens: [{ descricao: `FGTS ${tabelas.fgts.aliquota}%`, detalhe: `${formatarReais(tributavel)} × ${tabelas.fgts.aliquota}% — não é descontado do empregado`, valor: fgts }],
      },
    ];

    return {
      dias, ferias, tercoFerias, abono: abonoValor, tercoAbono, bruto: proventos,
      inss: inss.valor, irrf: irrf.valor, pensao, outrosDescontos: outros, liquido, fgts, passos,
    };
  });

  // 3) Totais -----------------------------------------------------------------------
  const soma = (campo) => arredondar(recibos.reduce((acc, r) => acc + r[campo], 0));
  const valores = {};
  for (const campo of ["bruto", "ferias", "tercoFerias", "abono", "tercoAbono", "inss", "irrf", "pensao", "outrosDescontos", "liquido", "fgts"]) {
    valores[campo] = soma(campo);
  }

  const passos = [passoReferencia, ...recibos.flatMap((r) => r.passos)];
  if (recibos.length > 1) {
    passos.push({
      titulo: "Total geral das férias",
      itens: [
        { descricao: "Proventos", valor: valores.bruto },
        { descricao: "(−) INSS", valor: valores.inss },
        { descricao: "(−) IRRF", valor: valores.irrf },
        { descricao: "(−) Pensão alimentícia", valor: valores.pensao },
        { descricao: "(−) Outros descontos", valor: valores.outrosDescontos },
        { descricao: "Líquido total", valor: valores.liquido },
      ],
    });
  }

  return { valores, recibos, passos };
}
