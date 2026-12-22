[![English](https://img.shields.io/badge/Read_in-English-009C3B?style=flat)](README.en.md)

# Conferência de Folha de Pagamento (CLT)

🌐 **Testar no navegador:** https://dimueno.github.io/conferencia-folha-clt/

Calculadora de folha de pagamento CLT feita em **HTML, CSS e JavaScript puro** (sem backend e sem
dependências), pronta para publicar no GitHub Pages.

> ⚠️ **Projeto de estudo e portfólio.** Não substitui o sistema oficial de folha de pagamento, nem
> orientação contábil, jurídica ou previdenciária. Confira sempre as tabelas e regras vigentes e valide
> os resultados antes de qualquer uso profissional.

Criado por um analista de folha de pagamento (5+ anos) que também é engenheiro de software, para unir
conhecimento de regra de negócio e organização de código.

## Funcionalidades

1. **Cálculo de salário** — salário bruto, horas extras 50% e 100% (em `hh:mm:ss`), DSR sobre horas
   extras (opcional), dependentes e outros descontos. Mostra o passo a passo de proventos, INSS por
   faixa, base e valor do IRRF (com a redução da Lei 15.270/2025), salário líquido e FGTS.
2. **Cálculo de férias** — salário, **médias** de horas extras, adicionais e variáveis, **divisão em até
   3 períodos** conforme a CLT, abono pecuniário, **pensão alimentícia** (com percentual e base) e
   faltas que reduzem os dias de direito. Calcula férias, 1/3, abono, INSS, IRRF, pensão, líquido e FGTS
   de cada período.
3. **Atualização das tabelas** — botão que busca as tabelas publicadas e guarda no navegador a data e
   hora em que você clicou.

Campos de valor usam máscara (`R$ 0,00`), horas usam `00:00:00` e percentuais `0,00 %`.

## Capturas de tela

| Salário | Férias |
|---|---|
| ![Formulário de salário](docs/img/salario-formulario.png) | ![Formulário de férias](docs/img/ferias-formulario.png) |
| ![Resultado do cálculo de salário, com INSS por faixa](docs/img/salario-resultado.png) | ![Resultado do cálculo de férias por período, com pensão](docs/img/ferias-resultado.png) |

| Modo escuro (férias com abono) | Celular |
|---|---|
| ![Férias com abono no modo escuro](docs/img/ferias-escuro.png) | <img src="docs/img/celular.png" alt="Versão para celular" width="260"> |

## Como usar

Como o código usa módulos ES (`import`/`export`), a página precisa ser servida por HTTP (abrir o
`index.html` com duplo clique não funciona). Na pasta do projeto:

```bash
npm start
```

e acesse `http://localhost:8080` (servidor mínimo em Node, sem dependências). Publicado no GitHub Pages,
basta abrir o endereço do site.

## Manual de instruções

### Calcular um salário
1. Abra a aba **Salário**.
2. Digite o **salário bruto**. Os campos de valor têm máscara: digite só os números e eles entram da
   direita para a esquerda (`500000` vira `R$ 5.000,00`).
3. Informe as **horas extras** em `hh:mm:ss` (50% e 100%). Para calcular o **DSR sobre horas extras**,
   preencha também os dias úteis e os domingos + feriados do mês (opcional).
4. Informe o número de **dependentes** (dedução do IRRF) e **outros descontos**, se houver.
5. Clique em **Calcular**. O resultado mostra cada etapa: proventos, INSS faixa a faixa, a base do IRRF
   pelos dois métodos (deduções legais ou desconto simplificado, vale o que gera menos imposto), a
   redução da Lei 15.270/2025, o **salário líquido** e o FGTS.

### Calcular férias
1. Abra a aba **Férias** e informe o **salário**.
2. Em **Médias para as férias**, preencha as médias de horas extras, adicionais (noturno,
   insalubridade, periculosidade, comissões) e outras variáveis, se existirem. Elas entram na
   remuneração de referência.
3. Em **Divisão das férias**, escolha as **faltas injustificadas** (define se são 30, 24, 18 ou 12 dias de
   direito) e distribua os dias em até **3 períodos**. Um período precisa ter pelo menos 14 dias, e os
   demais, pelo menos 5. Marque **Vender 1/3** para o abono pecuniário; os dias de gozo mais os dias
   vendidos devem somar os dias de direito.
4. Em **Descontos**, informe dependentes, o **percentual de pensão alimentícia** (e se incide sobre o
   bruto ou sobre bruto − INSS) e outros descontos.
5. Clique em **Calcular**. Cada período gera um recibo com férias, 1/3, INSS, IRRF, pensão, líquido e FGTS,
   seguido do total geral. Se a divisão for inválida, a página explica o motivo.

### Recursos da página
- **Atualizar tabelas**: busca as tabelas publicadas e mostra a data e a hora da atualização. **Restaurar
  padrão** volta aos valores embutidos.
- **Modo escuro**: alterna o tema e lembra a escolha no navegador.
- **Botão de voltar ao topo**: aparece no canto inferior direito quando a tela é rolada.
- **Contato**: no rodapé fixo, abre WhatsApp, e-mail, LinkedIn, GitHub e Instagram.
- Funciona em computador, tablet e celular. Nada é enviado a servidores: os cálculos rodam no navegador.

## Tabelas (vigência 2026)

Ficam em [`js/tabelas.js`](js/tabelas.js), já preenchidas para a competência **12/2026**
(conferidas em 18/12/2026; não encontrei alterações desde janeiro/2026):

| Item | Valor | Fonte |
|---|---|---|
| INSS (empregado) | 7,5% até R$ 1.621,00; 9% até R$ 2.902,84; 12% até R$ 4.354,27; 14% até R$ 8.475,55 (teto) | Portaria Interministerial MPS/MF nº 13/2026 |
| IRRF mensal | isento até R$ 2.428,80; 7,5% (ded. R$ 182,16) até R$ 2.826,65; 15% (R$ 394,16) até R$ 3.751,05; 22,5% (R$ 675,49) até R$ 4.664,68; 27,5% (R$ 908,73) acima | Receita Federal |
| Dedução por dependente | R$ 189,59 | Receita Federal |
| Desconto simplificado | R$ 607,20 (25% de R$ 2.428,80) | Receita Federal |
| Redução do IRRF | até R$ 5.000: zera o imposto (até R$ 312,89); R$ 5.000,01 a R$ 7.350: R$ 978,62 − 0,133145 × rendimento; acima: sem redução | Lei 15.270/2025 |
| FGTS | 8% (depósito do empregador) | Lei 8.036/1990 |

Fontes: [Receita Federal — tabelas](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas) e
[Previdência](https://www.gov.br/previdencia). Os valores do INSS vieram de várias fontes secundárias
concordantes; **confira na portaria oficial** antes de usar. O comunicado oficial da Receita/Sipec com os
exemplos de cálculo da Lei 15.270/2025 virou teste automatizado.

### Atualizar as tabelas

No cabeçalho fixo, o botão **Atualizar tabelas** (ao lado do **Modo escuro**) busca [`dados/tabelas.json`](dados/tabelas.json) (publicado junto com o
site), valida e guarda no navegador, mostrando logo abaixo dos botões "Tabelas de 2026 · atualizadas em
dd/mm/aaaa hh:mm", com os links das fontes oficiais. "Restaurar padrão"
volta aos valores embutidos. Quando a lei mudar, atualize `dados/tabelas.json` e `js/tabelas.js` (um teste
garante que são iguais), publique, e os usuários só precisam clicar em atualizar.

**Limitação:** não há busca direta em gov.br: os sites da Receita e da Previdência bloqueiam consulta por
outras páginas (CORS) e este projeto não tem backend. Também é possível apontar `atualizacao.url` para
outro JSON no mesmo formato.

## Regras de cálculo

Valores em R$, arredondados em 2 casas (meio para cima).

### Salário
- **Valor da hora** = salário ÷ divisor (padrão 220). **HE 50%** = hora × 1,5; **HE 100%** = hora × 2.
- **DSR sobre horas extras** (opcional) = total de HE ÷ dias úteis × domingos/feriados.
- **INSS progressivo**: cada faixa incide só sobre a parcela do salário contida nela; acima do teto não há
  contribuição adicional.
- **IRRF**: base = bruto − INSS − dependentes × R$ 189,59 − pensão, ou bruto − desconto simplificado,
  o que gerar **menor imposto**. Imposto = base × alíquota − parcela a deduzir; depois aplica-se a
  **redução da Lei 15.270/2025**, calculada sobre o rendimento tributável bruto.
- **Líquido** = bruto − INSS − IRRF − outros descontos. **FGTS** = 8% do bruto (informativo).

### Férias
- **Dias de direito** (art. 130 CLT): até 5 faltas = 30; 6–14 = 24; 15–23 = 18; 24–32 = 12.
- **Divisão** (art. 134, §1º): até 3 períodos; um com pelo menos 14 dias corridos e os demais com pelo
  menos 5. **Abono** (art. 143): até 1/3 dos dias de direito. Gozo + abono deve somar os dias de direito.
  Cada período gera um recibo; o abono vai no 1º. Pela CLT, não pode iniciar nos 2 dias que antecedem
  feriado ou dia de repouso (não verificado pela calculadora).
- **Referência** = salário + média de HE (50%/100%) + média de adicionais + outras médias.
  **Valor do dia** = referência ÷ 30. **Férias** = dias × valor do dia; **1/3** = férias ÷ 3.
- **Abono** = dias vendidos × valor do dia, + 1/3. **Não** sofre INSS, IRRF nem FGTS.
- **Pensão alimentícia** (opcional): percentual sobre os proventos ou sobre proventos − INSS; é deduzida
  da base do IRRF e do líquido. Confirme a base definida na decisão judicial.
- **FGTS** = 8% sobre férias + 1/3 (informativo).

### Simplificações assumidas
- INSS/IRRF de cada recibo de férias são calculados isoladamente, sem somar com a folha mensal nem com
  outros recibos do mesmo mês.
- Não cobre: 13º salário, salário-família, reflexos em outras verbas, férias em dobro, rescisão.

## Estrutura do projeto

```
index.html            página única (abas Salário e Férias)
css/estilo.css        estilos
dados/tabelas.json    tabelas publicadas (fonte do botão "Atualizar tabelas")
js/tabelas.js         tabelas e parâmetros padrão (2026)
js/atualizacao.js     busca/validação/guarda das tabelas atualizadas
js/moeda.js           arredondamento, formatação e leitura de números e horas
js/mascaras.js        máscaras dos campos (R$, hh:mm:ss, %)
js/calculos/          regras de negócio puras (inss, irrf, salario, ferias, validacao)
js/interface.js       único arquivo que mexe no DOM
servidor-local.mjs    servidor estático para uso local (npm start)
testes/               testes unitários
```

Os cálculos recebem as tabelas como parâmetro e não conhecem o DOM, o que os torna fáceis de testar.

## Testes

Requer Node.js 18 ou superior (test runner nativo, sem instalar nada):

```bash
npm test
```

Cobrem INSS, IRRF (incluindo os exemplos do comunicado oficial da Lei 15.270/2025), salário, férias
(divisão, abono, médias, pensão), máscaras e a consistência de `dados/tabelas.json`. Os testes de lógica
usam **tabelas fictícias** (`testes/tabelas-teste.js`) para facilitar a conferência manual.

## Publicar no GitHub Pages

1. Crie um repositório público no GitHub (ex.: `conferencia-folha-clt`).
2. Na pasta do projeto:

   ```bash
   git init
   git add .
   git commit -m "Primeira versão"
   git branch -M main
   git remote add origin https://github.com/Dimueno/conferencia-folha-clt.git
   git push -u origin main
   ```
3. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
4. Selecione a branch **main** e a pasta **/ (root)**, e clique em **Save**.
5. Em 1 a 2 minutos o site fica em `https://dimueno.github.io/conferencia-folha-clt/`.

Para atualizar: edite, `git commit` e `git push`; o Pages republica sozinho.

## Licença

MIT — uso livre para estudo. Sem garantia de qualquer tipo.

## Contato do desenvolvedor

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=flat&logo=whatsapp&logoColor=white)](https://wa.me/5531999791000)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://linkedin.com/in/nanndocruz)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=flat&logo=gmail&logoColor=white)](mailto:fernandocruzreis@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white)](https://github.com/Dimueno)

---

© 2026 Fernando Cruz · [GitHub](https://github.com/Dimueno)
