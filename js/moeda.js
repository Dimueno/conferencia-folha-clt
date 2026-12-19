// moeda.js — utilitários de arredondamento, formatação e leitura de números.

/** Arredonda para 2 casas decimais (meio para cima), evitando ruído de ponto flutuante. */
export function arredondar(valor) {
  return Math.round(Number((valor * 100).toPrecision(15))) / 100;
}

const formatadorReais = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Formata número como moeda brasileira: 1234.5 -> "R$ 1.234,50". */
export function formatarReais(valor) {
  return formatadorReais.format(valor);
}

/** Número com vírgula decimal, sem forçar casas: 7.5 -> "7,5". */
export function formatarNumero(valor) {
  return String(valor).replace(".", ",");
}

/**
 * Lê número digitado no padrão brasileiro ("1.234,56", "R$ 1.234,56", "12,5 %")
 * ou simples ("1234.56"). Texto vazio vira 0; texto inválido vira NaN.
 */
export function lerNumero(texto) {
  const limpo = String(texto ?? "")
    .replace(/R\$|%/g, "")
    .replace(/\s/g, "");
  if (limpo === "") return 0;
  const normalizado = limpo.includes(",")
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;
  return Number(normalizado);
}

/**
 * Lê horas no formato "HH:MM:SS" (ou "HH:MM") e devolve horas decimais.
 * "10:30:00" -> 10.5. Minutos/segundos acima de 59 ou formato inválido -> NaN.
 */
export function lerHoras(texto) {
  const t = String(texto ?? "").trim();
  if (t === "") return 0;
  const m = /^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/.exec(t);
  if (!m) return NaN;
  return Number(m[1]) + Number(m[2]) / 60 + Number(m[3] ?? 0) / 3600;
}

/** Formata horas decimais como "HH:MM:SS". 10.5 -> "10:30:00". */
export function formatarHoras(horasDecimais) {
  const total = Math.round(horasDecimais * 3600);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}
