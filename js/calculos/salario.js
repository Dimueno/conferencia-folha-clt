// salario.js — cálculo do salário mensal (proventos, INSS, IRRF e líquido).

import { arredondar, formatarReais } from "../moeda.js";
import { calcularINSS } from "./inss.js";
import { calcularIRRF } from "./irrf.js";

/**
 * @param {object} entrada
 * @param {number} entrada.salarioBruto
 * @param {number} [entrada.horasExtras50]   horas extras com adicional de 50%
 * @param {number} [entrada.horasExtras100]  horas extras com adicional de 100%
 * @param {number} [entrada.diasUteis]       dias úteis do mês (para DSR sobre horas extras; opcional)
 * @param {number} [entrada.diasDsr]         domingos + feriados do mês (para DSR; opcional)
 * @param {number} [entrada.dependentes]
 * @param {number} [entrada.outrosDescontos] descontos que não são INSS/IRRF (VT, plano, adiantamento...)
 * @param {object} tabelas objeto de tabelas.js
 */
export function calcularSalario(entrada, tabelas) {
  const {
    salarioBruto = 0,
    horasExtras50 = 0,
    horasExtras100 = 0,
    diasUteis = 0,
    diasDsr = 0,
    dependentes = 0,
    outrosDescontos = 0,
  } = entrada;
  const he = tabelas.horasExtras;

  // 1) Proventos -------------------------------------------------------------
  const valorHora = salarioBruto / he.divisor;
  const valorHE50 = arredondar(valorHora * (1 + he.adicional50 / 100) * horasExtras50);
  const valorHE100 = arredondar(valorHora * (1 + he.adicional100 / 100) * horasExtras100);
  const totalHE = arredondar(valorHE50 + valorHE100);
  const dsr = diasUteis > 0 ? arredondar((totalHE / diasUteis) * diasDsr) : 0;
  const proventos = arredondar(salarioBruto + valorHE50 + valorHE100 + dsr);

  const passoProventos = {
    titulo: "Proventos",
    itens: [
      { descricao: "Salário base", valor: arredondar(salarioBruto) },
      {
        descricao: "Valor da hora normal",
        detalhe: `${formatarReais(salarioBruto)} ÷ ${he.divisor} horas`,
        valor: arredondar(valorHora),
      },
      {
        descricao: `Horas extras ${he.adicional50}%`,
        detalhe: `${horasExtras50} h × hora × ${(1 + he.adicional50 / 100).toFixed(2).replace(".", ",")}`,
        valor: valorHE50,
      },
      {
        descricao: `Horas extras ${he.adicional100}%`,
        detalhe: `${horasExtras100} h × hora × ${(1 + he.adicional100 / 100).toFixed(2).replace(".", ",")}`,
        valor: valorHE100,
      },
    ],
  };
  if (diasUteis > 0) {
    passoProventos.itens.push({
      descricao: "DSR sobre horas extras",
      detalhe: `${formatarReais(totalHE)} ÷ ${diasUteis} dias úteis × ${diasDsr} dias de DSR`,
      valor: dsr,
    });
  }
  passoProventos.itens.push({ descricao: "Total de proventos (bruto)", valor: proventos });

  // 2) INSS ------------------------------------------------------------------
  const inss = calcularINSS(proventos, tabelas.inss);

  // 3) IRRF ------------------------------------------------------------------
  const irrf = calcularIRRF({ bruto: proventos, inss: inss.valor, dependentes }, tabelas);

  // 4) Líquido ---------------------------------------------------------------
  const descontos = arredondar(inss.valor + irrf.valor + outrosDescontos);
  const liquido = arredondar(proventos - descontos);

  const passoLiquido = {
    titulo: "Resumo e salário líquido",
    itens: [
      { descricao: "Total de proventos", valor: proventos },
      { descricao: "(−) INSS", valor: inss.valor },
      { descricao: "(−) IRRF", valor: irrf.valor },
      { descricao: "(−) Outros descontos", valor: arredondar(outrosDescontos) },
      { descricao: "Total de descontos", valor: descontos },
      { descricao: "Salário líquido", detalhe: "proventos − descontos", valor: liquido },
    ],
  };

  // 5) FGTS — depósito do empregador, informativo (não reduz o líquido)
  const fgts = arredondar((proventos * tabelas.fgts.aliquota) / 100);
  const passoFgts = {
    titulo: "FGTS (depósito do empregador)",
    itens: [
      {
        descricao: `FGTS ${tabelas.fgts.aliquota}%`,
        detalhe: `${formatarReais(proventos)} × ${tabelas.fgts.aliquota}% — não é descontado do empregado`,
        valor: fgts,
      },
    ],
  };

  return {
    valores: { bruto: proventos, inss: inss.valor, irrf: irrf.valor, liquido, fgts },
    passos: [passoProventos, ...inss.passos, ...irrf.passos, passoLiquido, passoFgts],
  };
}
