[![Português](https://img.shields.io/badge/Leia_em-Português_(BR)-009C3B?style=flat)](README.md)

# Payroll Checker (Brazil, CLT)

🌐 **Try it in the browser:** https://dimueno.github.io/conferencia-folha-clt/

A Brazilian CLT payroll calculator built with **plain HTML, CSS and JavaScript** (no backend, no
dependencies), ready to be published on GitHub Pages. The interface is in Brazilian Portuguese, because
the rules it implements are Brazilian labor and tax law.

> ⚠️ **Study and portfolio project.** It does not replace an official payroll system, nor accounting,
> legal or social-security advice. Always check the current tables and rules and validate the results
> before any professional use.

Built by a payroll analyst (5+ years) who is also a software engineer, to combine business-rule
knowledge with code organization.

## Features

1. **Salary calculation**: gross salary, overtime at 50% and 100% (in `hh:mm:ss`), weekly rest pay (DSR)
   on overtime (optional), dependents and other deductions. It shows the step by step: earnings, INSS
   (social security) by bracket, IRRF (income tax) base and amount (with the reduction from Law
   15.270/2025), net salary and FGTS.
2. **Vacation pay calculation**: salary, **averages** of overtime, premiums and variable pay, **split into
   up to 3 periods** as the CLT allows, cash-out allowance (*abono pecuniário*), **alimony** (with
   percentage and calculation base) and absences that reduce the vacation days. It calculates vacation
   pay, the constitutional 1/3, allowance, INSS, IRRF, alimony, net amount and FGTS for each period.
3. **Table updates**: a button that fetches the published tables and stores in the browser the date and
   time you clicked.

Value fields use a mask (`R$ 0,00`), hours use `00:00:00` and percentages `0,00 %`.

## Screenshots

| Salary | Vacation |
|---|---|
| ![Salary form](docs/img/salario-formulario.png) | ![Vacation form](docs/img/ferias-formulario.png) |
| ![Salary result, with INSS by bracket](docs/img/salario-resultado.png) | ![Vacation result by period, with alimony](docs/img/ferias-resultado.png) |

| Dark mode (vacation with cash-out) | Mobile |
|---|---|
| ![Vacation with cash-out in dark mode](docs/img/ferias-escuro.png) | <img src="docs/img/celular.png" alt="Mobile version" width="260"> |

## How to run

The code uses ES modules (`import`/`export`), so the page must be served over HTTP (double-clicking
`index.html` does not work). In the project folder:

```bash
npm start
```

then open `http://localhost:8080` (a minimal Node server, no dependencies). Once published on GitHub
Pages, just open the site address.

## User guide

### Calculating a salary
1. Open the **Salário** (salary) tab.
2. Type the **gross salary**. Value fields have a mask: type only digits and they fill from right to
   left (`500000` becomes `R$ 5.000,00`).
3. Enter the **overtime** in `hh:mm:ss` (50% and 100%). To calculate **DSR on overtime**, also fill in the
   working days and the Sundays + holidays of the month (optional).
4. Enter the number of **dependents** (IRRF deduction) and **other deductions**, if any.
5. Click **Calcular** (calculate). The result shows every step: earnings, INSS bracket by bracket, the
   IRRF base under both methods (legal deductions or simplified discount, whichever yields less tax),
   the Law 15.270/2025 reduction, the **net salary** and FGTS.

### Calculating vacation pay
1. Open the **Férias** (vacation) tab and enter the **salary**.
2. Under **Médias para as férias** (averages), fill in the averages of overtime, premiums (night shift,
   unhealthy or hazardous work, commissions) and other variable pay, if any. They are added to the
   reference pay.
3. Under **Divisão das férias** (split), choose the **unjustified absences** (this sets 30, 24, 18 or 12
   vacation days) and distribute the days over up to **3 periods**. One period must have at least 14
   days and the others at least 5. Check **Vender 1/3** (sell 1/3) for the cash-out allowance; the days
   taken plus the days sold must add up to the vacation days.
4. Under **Descontos** (deductions), enter dependents, the **alimony percentage** (and whether it applies
   to the gross amount or gross − INSS) and other deductions.
5. Click **Calcular**. Each period gets a receipt with vacation pay, 1/3, INSS, IRRF, alimony, net
   amount and FGTS, followed by the grand total. If the split is invalid, the page explains why.

### Page features
- **Atualizar tabelas** (update tables): fetches the published tables and shows the update date and time.
  **Restaurar padrão** (restore default) goes back to the built-in values.
- **Dark mode**: switches the theme and remembers the choice in the browser.
- **Back-to-top button**: appears at the bottom right when the page is scrolled.
- **Contato** (contact): in the fixed footer, opens WhatsApp, e-mail, LinkedIn, GitHub and Instagram.
- Works on desktop, tablet and phone. Nothing is sent to any server: calculations run in the browser.

## Tables (2026 validity)

They live in [`js/tabelas.js`](js/tabelas.js), already filled in for the **12/2026** period (checked on
12/18/2026; I found no changes since January/2026):

| Item | Value | Source |
|---|---|---|
| INSS (employee) | 7.5% up to R$ 1,621.00; 9% up to R$ 2,902.84; 12% up to R$ 4,354.27; 14% up to R$ 8,475.55 (ceiling) | Interministerial Ordinance MPS/MF No. 13/2026 |
| Monthly IRRF | exempt up to R$ 2,428.80; 7.5% (deduction R$ 182.16) up to R$ 2,826.65; 15% (R$ 394.16) up to R$ 3,751.05; 22.5% (R$ 675.49) up to R$ 4,664.68; 27.5% (R$ 908.73) above | Receita Federal |
| Deduction per dependent | R$ 189.59 | Receita Federal |
| Simplified discount | R$ 607.20 (25% of R$ 2,428.80) | Receita Federal |
| IRRF reduction | up to R$ 5,000: zeroes the tax (up to R$ 312.89); R$ 5,000.01 to R$ 7,350: R$ 978.62 − 0.133145 × income; above: no reduction | Law 15.270/2025 |
| FGTS | 8% (employer deposit) | Law 8.036/1990 |

Sources: [Receita Federal tables](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas) and
[Previdência](https://www.gov.br/previdencia). The INSS values came from several concordant secondary
sources; **check the official ordinance** before relying on them. The official Receita/Sipec notice with
the Law 15.270/2025 calculation examples became an automated test.

### Updating the tables

In the fixed header, the **Atualizar tabelas** button (next to **Dark mode**) fetches
[`dados/tabelas.json`](dados/tabelas.json) (published with the site), validates it and stores it in the
browser, showing right below the buttons "Tabelas de 2026 · atualizadas em dd/mm/yyyy hh:mm", with links
to the official sources. "Restaurar padrão" goes back to the built-in values. When the law changes,
update `dados/tabelas.json` and `js/tabelas.js` (a test ensures they are identical), publish, and users
only need to click update.

**Limitation:** there is no direct fetch from gov.br: the Receita and Previdência sites block requests
from other pages (CORS) and this project has no backend. You can also point `atualizacao.url` to another
JSON in the same format.

## Calculation rules

Values in R$, rounded to 2 decimal places (half up).

### Salary
- **Hourly rate** = salary ÷ divisor (default 220). **Overtime 50%** = rate × 1.5; **overtime 100%** =
  rate × 2.
- **DSR on overtime** (optional) = total overtime ÷ working days × Sundays/holidays.
- **Progressive INSS**: each bracket applies only to the part of the salary inside it; above the ceiling
  there is no additional contribution.
- **IRRF**: base = gross − INSS − dependents × R$ 189.59 − alimony, or gross − simplified discount,
  whichever generates the **lower tax**. Tax = base × rate − deduction; then the **Law 15.270/2025
  reduction** is applied, calculated on the gross taxable income.
- **Net** = gross − INSS − IRRF − other deductions. **FGTS** = 8% of gross (informational).

### Vacation
- **Vacation days** (CLT art. 130): up to 5 absences = 30; 6–14 = 24; 15–23 = 18; 24–32 = 12.
- **Split** (art. 134, §1): up to 3 periods; one with at least 14 calendar days and the others with at
  least 5. **Cash-out allowance** (art. 143): up to 1/3 of the vacation days. Days taken + days sold must
  add up to the vacation days. Each period generates a receipt; the allowance goes on the first. Under
  the CLT, vacation cannot start in the 2 days before a holiday or rest day (not checked by the
  calculator).
- **Reference pay** = salary + overtime average (50%/100%) + premiums average + other averages.
  **Daily value** = reference ÷ 30. **Vacation pay** = days × daily value; **1/3** = vacation pay ÷ 3.
- **Allowance** = days sold × daily value, + 1/3. It is **not** subject to INSS, IRRF or FGTS.
- **Alimony** (optional): a percentage of earnings or of earnings − INSS; it is deducted from the IRRF
  base and from the net amount. Confirm the base set in the court decision.
- **FGTS** = 8% of vacation pay + 1/3 (informational).

### Assumed simplifications
- INSS/IRRF of each vacation receipt are calculated in isolation, without adding the monthly payroll or
  other receipts of the same month.
- Not covered: 13th salary, family allowance, effects on other pay items, double vacation pay,
  termination.

## Project structure

```
index.html            single page (Salary and Vacation tabs)
css/estilo.css        styles
dados/tabelas.json    published tables (source for the "Atualizar tabelas" button)
js/tabelas.js         default tables and parameters (2026)
js/atualizacao.js     fetching/validating/storing updated tables
js/moeda.js           rounding, formatting and parsing of numbers and hours
js/mascaras.js        field masks (R$, hh:mm:ss, %)
js/calculos/          pure business rules (inss, irrf, salario, ferias, validacao)
js/interface.js       the only file that touches the DOM
servidor-local.mjs    static server for local use (npm start)
testes/               unit tests
docs/img/             screenshots used in the README
```

The calculations receive the tables as a parameter and know nothing about the DOM, which makes them easy
to test.

## Tests

Requires Node.js 18 or later (built-in test runner, nothing to install):

```bash
npm test
```

They cover INSS, IRRF (including the examples from the official Law 15.270/2025 notice), salary,
vacation (split, allowance, averages, alimony), masks and the consistency of `dados/tabelas.json`. The
logic tests use **fictitious tables** (`testes/tabelas-teste.js`) to make manual checking easier.

## Publishing on GitHub Pages

1. Create a public repository on GitHub (e.g. `conferencia-folha-clt`).
2. In the project folder:

   ```bash
   git init
   git add .
   git commit -m "First version"
   git branch -M main
   git remote add origin https://github.com/Dimueno/conferencia-folha-clt.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
4. Select the **main** branch and the **/ (root)** folder, then click **Save**.
5. In 1 to 2 minutes the site is live at `https://dimueno.github.io/conferencia-folha-clt/`.

To update: edit, `git commit` and `git push`; Pages republishes automatically.

## License

MIT: free to use for study. No warranty of any kind.

## Developer contact

[![WhatsApp](https://img.shields.io/badge/WhatsApp-25D366?style=flat&logo=whatsapp&logoColor=white)](https://wa.me/5531999791000)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://linkedin.com/in/nanndocruz)
[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=flat&logo=gmail&logoColor=white)](mailto:fernandocruzreis@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat&logo=github&logoColor=white)](https://github.com/Dimueno)

---

© 2026 Fernando Cruz · [GitHub](https://github.com/Dimueno)
