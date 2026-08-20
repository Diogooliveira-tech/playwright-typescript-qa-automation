# Playwright TypeScript QA Automation

[![Playwright Tests](https://github.com/Diogooliveira-tech/playwright-typescript-qa-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/Diogooliveira-tech/playwright-typescript-qa-automation/actions/workflows/playwright.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.x-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E-2ead33?logo=playwright&logoColor=white)](https://playwright.dev/)
[![Allure Report](https://img.shields.io/badge/Allure-Report-fd5f00)](https://allurereport.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Projeto de automacao de testes Web com Playwright + TypeScript para validar o fluxo de produtos no ServeRest Front.

O objetivo e demonstrar uma estrutura proxima de um projeto corporativo de QA Automation/SDET, com Page Object Model, massa dinamica, testes independentes, evidencias de falha, relatorios e pipeline de CI.

Repositorio: https://github.com/Diogooliveira-tech/playwright-typescript-qa-automation

## Destaques do projeto

- Testes E2E reais contra uma aplicacao publica de pratica.
- Page Object Model para separar regra de teste e detalhes de UI.
- Dados dinamicos para evitar conflito entre execucoes.
- Preparacao e limpeza de massa com API publica do ServeRest.
- Execucao cross-browser em Chromium, Firefox e WebKit.
- Relatorios Playwright HTML e Allure.
- Evidencias automaticas de falha: screenshot, video e trace.
- Pipeline GitHub Actions com artifacts de relatorio.
- Tags para execucao seletiva: `@smoke`, `@regression`, `@product`, `@crud`.

## Site escolhido

- Aplicacao: ServeRest Front
- URL: https://front.serverest.dev/login
- API de apoio: https://serverest.dev

O ServeRest foi escolhido porque e uma aplicacao publica criada para pratica e demonstracao de testes. A area administrativa permite cadastrar, listar e excluir produtos pela interface Web.

Importante: a tela administrativa de listagem de produtos nao possui um campo de pesquisa textual. Por isso, o cenario de consulta localiza o produto cadastrado diretamente na tabela real da UI. A API publica do ServeRest e usada apenas para preparacao de massa e limpeza de estado, mantendo os testes independentes.

## Stack

- Node.js
- npm
- TypeScript
- Playwright
- Playwright Test
- Page Object Model
- Playwright HTML Report
- Allure Report
- GitHub Actions

## Arquitetura

```text
playwright-typescript-qa-automation/
|-- .github/
|   `-- workflows/
|       `-- playwright.yml
|-- pages/
|   |-- LoginPage.ts
|   `-- ProductPage.ts
|-- tests/
|   `-- products/
|       |-- create-product.spec.ts
|       |-- search-product.spec.ts
|       `-- delete-product.spec.ts
|-- utils/
|   |-- auth.ts
|   |-- serverest-api.ts
|   `-- test-data.ts
|-- .env.example
|-- .gitignore
|-- package.json
|-- playwright.config.ts
|-- tsconfig.json
`-- README.md
```

Responsabilidades:

- `pages/`: Page Objects com seletores e acoes das paginas.
- `tests/products/`: specs dos cenarios de produto usando Arrange, Act, Assert.
- `utils/`: factories de massa, autenticacao e chamadas auxiliares de API.
- `.github/workflows/`: pipeline de CI com GitHub Actions.
- `playwright.config.ts`: configuracao global do Playwright.
- `.env.example`: modelo de variaveis locais sem credenciais reais.

## Pre-requisitos

- Node.js LTS
- npm
- Git
- Java instalado, apenas se quiser gerar/abrir Allure localmente

Os browsers sao instalados pelo Playwright com:

```bash
npx playwright install
```

## Instalacao

```bash
git clone https://github.com/Diogooliveira-tech/playwright-typescript-qa-automation.git
cd playwright-typescript-qa-automation
npm install
npx playwright install
```

## Variaveis de ambiente

Crie o arquivo `.env` local a partir do exemplo:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Variaveis disponiveis:

```env
BASE_URL=https://front.serverest.dev
API_BASE_URL=https://serverest.dev
USERNAME=
PASSWORD=
USE_STATIC_USER=false
HEADLESS=true
```

- `BASE_URL`: URL base da interface Web.
- `API_BASE_URL`: URL base da API usada para massa e limpeza.
- `USERNAME` e `PASSWORD`: credenciais opcionais de um usuario admin fixo.
- `USE_STATIC_USER`: quando `true`, usa `USERNAME` e `PASSWORD`; quando `false`, cria usuario admin dinamico por API.
- `HEADLESS`: quando `true`, roda sem abrir navegador; quando `false`, abre o navegador.

Por padrao, mantenha `USE_STATIC_USER=false`. Essa configuracao evita depender de contas compartilhadas e reduz falhas por estado externo.

O arquivo `.env` nao deve ser commitado. Ele ja esta listado no `.gitignore`.

## Scripts npm

```bash
npm test
```

Executa todos os testes nos browsers configurados.

```bash
npm run test:chromium
```

Executa apenas no Chromium.

```bash
npm run test:headed
```

Executa com navegador visivel.

```bash
npm run test:debug
```

Executa em modo debug.

```bash
npm run test:ui
```

Abre o Playwright UI Mode.

```bash
npm run test:smoke
```

Executa os testes marcados com `@smoke`.

```bash
npm run report:playwright
```

Abre o relatorio HTML nativo do Playwright.

```bash
npm run report:allure
```

Gera e abre o relatorio Allure.

```bash
npm run report:allure:generate
```

Apenas gera o relatorio Allure em `allure-report/`.

## Execucao por arquivo ou tag

Executar um arquivo especifico:

```bash
npx playwright test tests/products/create-product.spec.ts
```

Executar por tag:

```bash
npx playwright test --grep @smoke
npx playwright test --grep @regression
npx playwright test --grep @product
npx playwright test --grep @crud
```

## Cenarios automatizados

```text
Cadastrar produto
      |
      v
Consultar produto na tabela
      |
      v
Validar dados do produto
      |
      v
Excluir produto
      |
      v
Confirmar exclusao
```

- CT001: cadastrar produto com sucesso.
- CT002: consultar produto cadastrado.
- CT003: excluir produto cadastrado.
- CT004: consultar produto excluido.

Todos os testes sao independentes. Cada teste prepara seu proprio estado e remove dados criados durante a execucao quando necessario.

## Padrao Triple A

Os testes seguem explicitamente o padrao AAA:

- Arrange: prepara o cenario, autentica e gera massa.
- Act: executa a acao principal.
- Assert: valida o resultado esperado.

Exemplo do projeto:

```typescript
// Arrange
const productPage = new ProductPage(page);
product = createProductData('Produto CT001');
await productPage.gotoCreate();

// Act
await productPage.createProduct(product);

// Assert
await expect(productPage.getProductRow(product.name)).toBeVisible();
```

## Page Object Model

Os testes nao concentram seletores e detalhes de interacao. Essas responsabilidades ficam nos Page Objects:

- `LoginPage.ts`: acesso a tela de login e autenticacao.
- `ProductPage.ts`: navegacao para cadastro/listagem, preenchimento, criacao, consulta em tabela e exclusao.

Esse desenho deixa as specs mais focadas em comportamento e validacao.

## Estrategia de seletores

O projeto usa propositalmente diferentes estrategias de localizacao com seletores reais do ServeRest:

- ID: `#email`, `#password`, `#nome`, `#price`, `#description`, `#quantity`.
- Classe CSS: `.btn-primary`, `.table-striped`.
- XPath: linha da tabela e botao `Excluir` dentro da linha do produto.

Esse uso e didatico. Em projetos reais, o Playwright geralmente recomenda priorizar seletores mais resilientes:

```typescript
getByRole()
getByLabel()
getByPlaceholder()
getByText()
getByTestId()
```

Seletores por papel, label, placeholder, texto e test id tendem a representar melhor o comportamento esperado pelo usuario. XPath e classes CSS muito acopladas ao HTML podem quebrar com mudancas internas de estrutura ou estilo, mesmo quando a funcionalidade continua correta.

## Relatorios e evidencias

O projeto esta configurado para gerar:

- screenshot em caso de falha;
- video retido em caso de falha;
- trace no retry;
- logs no terminal;
- Playwright HTML Report;
- Allure Results.

Diretorios gerados:

- `playwright-report/`
- `test-results/`
- `allure-results/`
- `allure-report/`

Esses diretorios nao devem ser commitados e ja estao no `.gitignore`.

Abrir relatorio Playwright:

```bash
npm run report:playwright
```

Gerar e abrir Allure:

```bash
npm run report:allure
```

Abrir trace:

```bash
npx playwright show-trace caminho-do-trace.zip
```

## Configuracao Playwright

Principais configuracoes em `playwright.config.ts`:

- `baseURL` via `BASE_URL`;
- `timeout` global de 45 segundos;
- `expect.timeout` de 10 segundos;
- `screenshot: 'only-on-failure'`;
- `video: 'retain-on-failure'`;
- `trace: 'on-first-retry'`;
- `retries` habilitado no CI;
- `workers` reduzido no CI;
- browsers Chromium, Firefox e WebKit;
- reporters `list`, `html` e `allure-playwright`;
- headless controlado por `HEADLESS`.

## GitHub Actions

O workflow fica em:

```text
.github/workflows/playwright.yml
```

Triggers:

- push para `main`;
- pull request para `main`;
- execucao manual com `workflow_dispatch`;
- execucao agendada semanal.

Etapas da pipeline:

```text
Checkout
   |
   v
Setup Node.js
   |
   v
npm ci
   |
   v
npx playwright install --with-deps
   |
   v
npm test
   |
   v
Upload artifacts
```

Artifacts publicados:

- `playwright-report/`;
- `allure-results/`;
- `test-results/` em caso de falha.

## Dependencias principais

- `@playwright/test`: runner, fixtures, browsers e assertions.
- `typescript`: tipagem e validacao TypeScript.
- `dotenv`: leitura de variaveis do `.env`.
- `allure-playwright`: integracao do Playwright com Allure.
- `allure-commandline`: geracao local do relatorio Allure.

## Validacao local

Antes de abrir pull requests ou publicar alteracoes, execute:

```bash
npx tsc --noEmit
npm run test:chromium
npm run report:allure:generate
```

Para validar a suite completa:

```bash
npm test
```

Os seguintes arquivos e diretorios sao gerados localmente e nao devem ser versionados:

- `.env`
- `node_modules/`
- `playwright-report/`
- `test-results/`
- `allure-results/`
- `allure-report/`

## Autor

Diogo Oliveira

- GitHub: https://github.com/Diogooliveira-tech

## Licenca

Este projeto esta licenciado sob a licenca MIT. Consulte o arquivo [LICENSE](LICENSE).
