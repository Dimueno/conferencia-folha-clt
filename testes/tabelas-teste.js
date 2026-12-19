// tabelas-teste.js — tabelas FICTÍCIAS, usadas apenas para testar a lógica.
// Os valores NÃO representam nenhuma tabela oficial; foram escolhidos para
// facilitar a conferência manual das contas. (Sem redutor do IRRF.)

export const tabelasTeste = {
  vigencia: { ano: 2000, observacao: "fictícia" },
  inss: {
    faixas: [
      { ate: 1000, aliquota: 10 },
      { ate: 2000, aliquota: 20 },
      { ate: 3000, aliquota: 30 },
    ],
  },
  irrf: {
    faixas: [
      { ate: 2000, aliquota: 0, deducao: 0 },
      { ate: 4000, aliquota: 10, deducao: 200 },
      { ate: Infinity, aliquota: 20, deducao: 600 },
    ],
    valorPorDependente: 100,
    descontoSimplificado: null,
    redutor: null,
  },
  fgts: { aliquota: 8 },
  horasExtras: { divisor: 200, adicional50: 50, adicional100: 100 },
};
