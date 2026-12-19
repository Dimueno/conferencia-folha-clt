// =============================================================================
// tabelas.js — CONFIGURAÇÃO DAS TABELAS (INSS, IRRF, FGTS, dependentes)
// =============================================================================
// Valores PADRÃO embutidos no site, conferidos em 18/12/2026 para a competência
// 12/2026 (não localizei nenhuma alteração desde janeiro/2026).
//
// Como atualizar:
//   • Pelo site: botão "Atualizar tabelas" (busca dados/tabelas.json publicado
//     junto com o site e guarda no navegador a data da atualização).
//   • Manualmente: edite este arquivo E o dados/tabelas.json (mantenha iguais;
//     há um teste que confere).
//
// Fontes oficiais:
//   • INSS: Portaria Interministerial MPS/MF nº 13, de 09/01/2026 (DOU 12/01/2026)
//       https://www.gov.br/previdencia
//   • IRRF: Lei nº 9.250/1995, com a redução da Lei nº 15.270/2025 (vigência
//       01/01/2026) — https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas
//   • FGTS: Lei nº 8.036/1990, art. 15 (8% sobre a remuneração).
//
// Convenções:
//   • `aliquota` em PERCENTUAL (7.5 = 7,5%).  • `ate` = limite superior da faixa (R$).
//   • Faixas em ordem crescente. A última faixa do IRRF mantém `ate: Infinity`.
//   • O `ate` da última faixa do INSS é o TETO da contribuição.
// =============================================================================

export const tabelas = {
  vigencia: {
    ano: 2026,
    observacao:
      "INSS: Portaria Interministerial MPS/MF nº 13/2026. IRRF: Lei 9.250/1995 com Lei 15.270/2025. Conferido em 18/12/2026.",
  },

  // INSS do empregado — alíquotas progressivas por faixa
  inss: {
    faixas: [
      { ate: 1621.0, aliquota: 7.5 },
      { ate: 2902.84, aliquota: 9 },
      { ate: 4354.27, aliquota: 12 },
      { ate: 8475.55, aliquota: 14 }, // = teto do INSS
    ],
  },

  // IRRF — tabela progressiva mensal
  irrf: {
    faixas: [
      { ate: 2428.8, aliquota: 0, deducao: 0 },
      { ate: 2826.65, aliquota: 7.5, deducao: 182.16 },
      { ate: 3751.05, aliquota: 15, deducao: 394.16 },
      { ate: 4664.68, aliquota: 22.5, deducao: 675.49 },
      { ate: Infinity, aliquota: 27.5, deducao: 908.73 }, // sem limite superior
    ],
    valorPorDependente: 189.59,
    // Desconto simplificado mensal = 25% de R$ 2.428,80. A calculadora usa o
    // método (deduções legais ou simplificado) que resultar em MENOR imposto.
    descontoSimplificado: 607.2,

    // Redução do imposto (Lei 15.270/2025, art. 3º-A da Lei 9.250/1995), aplicada
    // sobre o imposto da tabela, conforme o rendimento tributável mensal (bruto):
    //   até limiteIsencao ......... redução de até `reducaoMaxima` (zera o imposto)
    //   até limiteSuperior ........ redução = constante − coeficiente × rendimento
    //   acima de limiteSuperior ... sem redução
    // Use `redutor: null` para desativar.
    redutor: {
      limiteIsencao: 5000,
      reducaoMaxima: 312.89,
      limiteSuperior: 7350,
      constante: 978.62,
      coeficiente: 0.133145,
    },
  },

  // FGTS — depósito do EMPREGADOR (não é descontado do empregado)
  fgts: { aliquota: 8 },

  // Horas extras (CLT / Constituição, art. 7º, XVI). Ajuste se a convenção
  // coletiva da categoria for diferente.
  horasExtras: {
    divisor: 220, // divisor mensal de horas (jornada de 44h semanais)
    adicional50: 50,
    adicional100: 100,
  },

  // Onde o botão "Atualizar tabelas" busca os dados (JSON no mesmo formato).
  // Relativo = arquivo publicado junto com o site. Pode apontar para outro JSON.
  atualizacao: {
    url: "dados/tabelas.json",
  },
};
