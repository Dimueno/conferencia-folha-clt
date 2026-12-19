// mascaras.js — máscaras de digitação para os campos (só manipula inputs).

const soDigitos = (texto) => texto.replace(/\D/g, "");

/** Moeda: os dígitos entram pela direita, como em maquininha. Padrão "R$ 0,00". */
export function formatarMoedaDigitada(texto) {
  const digitos = soDigitos(texto).slice(0, 13).replace(/^0+/, "").padStart(3, "0");
  const inteiro = Number(digitos.slice(0, -2)).toLocaleString("pt-BR");
  return `R$ ${inteiro},${digitos.slice(-2)}`;
}

/** Percentual com 2 casas: "12,50 %". Padrão "0,00 %". */
export function formatarPercentualDigitado(texto) {
  const digitos = soDigitos(texto).slice(0, 5).replace(/^0+/, "").padStart(3, "0");
  return `${Number(digitos.slice(0, -2))},${digitos.slice(-2)} %`;
}

/** Horas "HH:MM:SS": dígitos entram pela direita. Padrão "00:00:00". */
export function formatarHorasDigitadas(texto) {
  const digitos = soDigitos(texto).slice(0, 8).replace(/^0+/, "").padStart(6, "0");
  const s = digitos.slice(-2);
  const m = digitos.slice(-4, -2);
  const h = digitos.slice(0, -4);
  return `${h}:${m}:${s}`;
}

export const inteiroDigitado = (texto) => soDigitos(texto).slice(0, 3).replace(/^0+(?=\d)/, "");

export const MASCARAS = {
  moeda: { inicial: "R$ 0,00", formatar: formatarMoedaDigitada, modo: "numeric" },
  percentual: { inicial: "0,00 %", formatar: formatarPercentualDigitado, modo: "numeric" },
  horas: { inicial: "00:00:00", formatar: formatarHorasDigitadas, modo: "numeric" },
  inteiro: { inicial: "0", formatar: (t) => inteiroDigitado(t) || "0", modo: "numeric" },
};

/** Liga a máscara ao input: reformata a cada digitação e seleciona tudo ao focar. */
export function aplicarMascara(input, tipo) {
  const { formatar } = MASCARAS[tipo];
  input.addEventListener("input", () => {
    input.value = formatar(input.value);
  });
  input.addEventListener("focus", () => input.select());
}
