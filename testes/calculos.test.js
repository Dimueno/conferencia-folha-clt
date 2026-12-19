// Testes unitários — rodar com: npm test   (usa o test runner nativo do Node 18+)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { arredondar, lerNumero, lerHoras, formatarHoras } from "../js/moeda.js";
import { formatarMoedaDigitada, formatarHorasDigitadas, formatarPercentualDigitado } from "../js/mascaras.js";
import { calcularINSS } from "../js/calculos/inss.js";
import { aplicarTabelaIRRF, calcularIRRF } from "../js/calculos/irrf.js";
import { calcularSalario } from "../js/calculos/salario.js";
import { calcularFerias, validarDivisao } from "../js/calculos/ferias.js";
import { validarTabelas } from "../js/calculos/validacao.js";
import { normalizar } from "../js/atualizacao.js";
import { tabelas as tabelas2026 } from "../js/tabelas.js";
import { tabelasTeste as t } from "./tabelas-teste.js";

// --- Utilitários -----------------------------------------------------------------

test("arredondar: 2 casas, meio para cima", () => {
  assert.equal(arredondar(1.005), 1.01);
  assert.equal(arredondar(2.344), 2.34);
});

test("lerNumero: padrão brasileiro, R$, % e vazio", () => {
  assert.equal(lerNumero("1.234,56"), 1234.56);
  assert.equal(lerNumero("R$ 1.234,56"), 1234.56);
  assert.equal(lerNumero("12,50 %"), 12.5);
  assert.equal(lerNumero(""), 0);
  assert.ok(Number.isNaN(lerNumero("abc")));
});

test("lerHoras / formatarHoras: HH:MM:SS <-> horas decimais", () => {
  assert.equal(lerHoras("10:30:00"), 10.5);
  assert.equal(lerHoras("00:00:00"), 0);
  assert.equal(lerHoras("01:00:36"), 1.01);
  assert.ok(Number.isNaN(lerHoras("10:75:00")));
  assert.equal(formatarHoras(10.5), "10:30:00");
});

test("máscaras: moeda, horas e percentual (dígitos entram pela direita)", () => {
  assert.equal(formatarMoedaDigitada(""), "R$ 0,00");
  assert.equal(formatarMoedaDigitada("123456"), "R$ 1.234,56");
  assert.equal(formatarMoedaDigitada("R$ 0,05" + "0"), "R$ 0,50");
  assert.equal(formatarHorasDigitadas(""), "00:00:00");
  assert.equal(formatarHorasDigitadas("103000"), "10:30:00");
  assert.equal(formatarPercentualDigitado("1250"), "12,50 %");
});

// --- INSS ------------------------------------------------------------------------

test("INSS progressivo por faixa (tabela fictícia)", () => {
  assert.equal(calcularINSS(2500, t.inss).valor, 450); // 100 + 200 + 150
  assert.equal(calcularINSS(800, t.inss).valor, 80);
  assert.equal(calcularINSS(9000, t.inss).valor, 600); // limitado ao teto
});

test("INSS 2026: salário mínimo e teto", () => {
  assert.equal(calcularINSS(1621, tabelas2026.inss).valor, 121.58); // 1621 × 7,5%
  // teto 8.475,55: 121,575 + 115,3656 + 174,1716 + 576,9792
  assert.equal(calcularINSS(8475.55, tabelas2026.inss).valor, 988.09);
  assert.equal(calcularINSS(20000, tabelas2026.inss).valor, 988.09);
});

// --- IRRF ------------------------------------------------------------------------

test("IRRF: escolha da faixa e parcela a deduzir (fictícia)", () => {
  assert.equal(aplicarTabelaIRRF(1500, t.irrf.faixas).imposto, 0);
  assert.equal(aplicarTabelaIRRF(2450, t.irrf.faixas).imposto, 45);
  assert.equal(aplicarTabelaIRRF(5000, t.irrf.faixas).imposto, 400);
});

test("IRRF: base com INSS, dependentes e pensão (fictícia)", () => {
  const r = calcularIRRF({ bruto: 3000, inss: 450, dependentes: 1 }, t);
  assert.equal(r.base, 2450);
  assert.equal(r.valor, 45);
  const comPensao = calcularIRRF({ bruto: 3000, inss: 450, dependentes: 0, pensao: 300 }, t);
  assert.equal(comPensao.base, 2250); // 3000 − 450 − 300
});

test("IRRF: desconto simplificado usado quando gera menos imposto", () => {
  const tab = { ...t, irrf: { ...t.irrf, descontoSimplificado: 1500 } };
  const r = calcularIRRF({ bruto: 3000, inss: 450, dependentes: 0 }, tab);
  assert.equal(r.valor, 0);
  assert.match(r.metodo, /simplificado/i);
});

// Exemplos do Comunicado Sipec 566295 (Lei 15.270/2025), com a tabela de 2026.
test("IRRF 2026 — exemplos oficiais da Lei 15.270/2025", () => {
  const irrf = (bruto, inss, extra = {}) =>
    calcularIRRF({ bruto, inss, dependentes: 0, ...extra }, tabelas2026).valor;
  assert.equal(irrf(4000, 373.41), 0);        // Ex. 1
  assert.equal(irrf(5000, 509.6), 0);         // Ex. 2
  assert.equal(irrf(5000.01, 509.6), 0);      // Ex. 3
  assert.equal(irrf(5250, 544.6), 89.53);     // Ex. 4 (redução 279,61)
  assert.equal(irrf(7350, 838.6), 881.91);    // Ex. 5 (redução zera em 7.350)
  assert.equal(irrf(7350.01, 838.6), 881.91); // Ex. 6 (sem redução)
  assert.equal(irrf(6482.38, 623.18, { pensao: 790.83 * 2 }), 171.44); // Ex. 7 (pensão)
});

test("IRRF 2026: redução calculada e exibida", () => {
  const r = calcularIRRF({ bruto: 5250, inss: 544.6, dependentes: 0 }, tabelas2026);
  assert.equal(r.reducao, 279.61);
  assert.match(r.metodo, /simplificado/i);
});

// --- Salário ---------------------------------------------------------------------

test("Salário: horas extras, INSS, IRRF, líquido e FGTS (fictícia)", () => {
  // hora 15; HE50 = 225; bruto 3225; INSS teto 600; IRRF base 2625 → 62,50
  const r = calcularSalario({ salarioBruto: 3000, horasExtras50: 10, outrosDescontos: 50 }, t);
  assert.deepEqual(r.valores, { bruto: 3225, inss: 600, irrf: 62.5, liquido: 2512.5, fgts: 258 });
});

test("Salário: DSR sobre horas extras", () => {
  const r = calcularSalario({ salarioBruto: 3000, horasExtras50: 10, diasUteis: 25, diasDsr: 5 }, t);
  assert.equal(r.valores.bruto, 3270); // 225 ÷ 25 × 5 = 45
});

test("Salário 2026: R$ 3.000,00 sem dependentes (isento pela redução)", () => {
  const r = calcularSalario({ salarioBruto: 3000 }, tabelas2026);
  // INSS: 121,575 + 1281,84×9% (115,3656) + 97,16×12% (11,6592) = 248,5998 → 248,60
  assert.equal(r.valores.inss, 248.6);
  assert.equal(r.valores.irrf, 0);
  assert.equal(r.valores.liquido, 2751.4);
  assert.equal(r.valores.fgts, 240);
});

// --- Férias ----------------------------------------------------------------------

test("Férias: 30 dias em um período, sem abono", () => {
  const r = calcularFerias({ salario: 3000, periodos: [30] }, t);
  assert.deepEqual(r.valores, {
    bruto: 4000, ferias: 3000, tercoFerias: 1000, abono: 0, tercoAbono: 0,
    inss: 600, irrf: 140, pensao: 0, outrosDescontos: 0, liquido: 3260, fgts: 320,
  });
});

test("Férias: 20 dias + abono (abono sem INSS/IRRF/FGTS)", () => {
  const r = calcularFerias({ salario: 3000, periodos: [20], abono: true }, t);
  assert.equal(r.valores.abono, 1000);
  assert.equal(r.valores.tercoAbono, 333.33);
  assert.equal(r.valores.bruto, 4000);
  assert.equal(r.valores.inss, 500);
  assert.equal(r.valores.irrf, 16.67);
  assert.equal(r.valores.liquido, 3483.33);
  assert.equal(r.valores.fgts, 213.33); // só sobre férias + 1/3 (2.666,67)
});

test("Férias: médias de horas extras e adicionais entram na referência", () => {
  // salário 3000 + HE50 (10 h × 15 × 1,5 = 225) + adicionais 75 = 3300
  const r = calcularFerias({ salario: 3000, mediaHE50: 10, mediaAdicionais: 75, periodos: [30] }, t);
  assert.equal(r.valores.ferias, 3300);
});

test("Férias: divididas em 2 períodos geram 2 recibos", () => {
  const r = calcularFerias({ salario: 3000, periodos: [14, 16] }, t);
  assert.equal(r.recibos.length, 2);
  assert.equal(r.recibos[0].bruto, 1866.67); // 1400 + 466,67
  assert.equal(r.recibos[1].bruto, 2133.33); // 1600 + 533,33
  assert.equal(r.valores.bruto, 4000);
  assert.equal(r.valores.inss, 613.33);
  assert.equal(r.valores.liquido, 3386.67);
});

test("Férias: pensão alimentícia sobre as férias reduz a base do IRRF", () => {
  // 10% de 4000 = 400; IRRF: 4000 − 600 − 400 = 3000 → 100; líquido 4000−600−100−400
  const r = calcularFerias({ salario: 3000, periodos: [30], pensaoPercentual: 10 }, t);
  assert.equal(r.valores.pensao, 400);
  assert.equal(r.valores.irrf, 100);
  assert.equal(r.valores.liquido, 2900);
  const sobreLiquidoInss = calcularFerias(
    { salario: 3000, periodos: [30], pensaoPercentual: 10, pensaoBase: "bruto-inss" }, t);
  assert.equal(sobreLiquidoInss.valores.pensao, 340); // 10% de (4000 − 600)
});

test("Férias: regras de divisão (art. 134, §1º e art. 143)", () => {
  const v = (periodos, abono = false, diasDireito = 30) => validarDivisao({ diasDireito, periodos, abono });
  assert.equal(v([30]), null);
  assert.equal(v([14, 16]), null);
  assert.equal(v([14, 10, 6]), null);
  assert.equal(v([20], true), null);           // 20 gozados + 10 de abono
  assert.equal(v([16], true, 24), null);       // 24 dias de direito: abono de 8
  assert.match(v([30], true), /somar 20/);
  assert.match(v([10, 10, 10]), /14 dias/);    // nenhum período ≥ 14
  assert.match(v([4, 26]), /5 dias/);          // período < 5
  assert.match(v([20]), /somar 30/);           // soma não fecha o direito
  assert.match(v([0, 0, 0]), /ao menos um/);
});

test("Férias: rejeita divisão inválida com mensagem", () => {
  assert.throws(() => calcularFerias({ salario: 3000, periodos: [30], abono: true }, t), /somar 20/);
  assert.throws(() => calcularFerias({ salario: 3000, periodos: [30], pensaoPercentual: 150 }, t), /0% e 100%/);
});

// --- Tabelas ---------------------------------------------------------------------

test("Validação: tabelas 2026 e de teste estão completas; vazias acusam pendência", () => {
  assert.deepEqual(validarTabelas(tabelas2026), []);
  assert.deepEqual(validarTabelas(t), []);
  assert.ok(validarTabelas({ vigencia: {}, inss: { faixas: [] }, irrf: { faixas: [] } }).length > 0);
});

test("dados/tabelas.json é igual a js/tabelas.js", () => {
  const json = JSON.parse(readFileSync(new URL("../dados/tabelas.json", import.meta.url), "utf8"));
  assert.deepEqual(normalizar(json), normalizar(tabelas2026));
  assert.deepEqual(validarTabelas(normalizar(json)), []);
});
