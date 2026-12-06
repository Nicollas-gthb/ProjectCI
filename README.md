Pré-requisitos

Node 22 ou superior, Git, Docker (com Compose), e uma conta no GitHub.


# Passo 1: estrutura e Git

```
mkdir meu-projeto && cd meu-projeto
git init -b main
```


Crie o .gitignore na raiz:

```
node_modules/
dist/
.env
```

# Passo 2: backend

```
mkdir backend && cd backend
npm init -y
npm i express pg
npm i -D typescript tsx vitest supertest @types/node @types/express @types/pg @types/supertest
```

No package.json, substitua o bloco "scripts" por este e apague a linha "main":

```
"scripts": {
  "dev": "tsx watch src/server.ts",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "build": "tsc -p tsconfig.build.json"
}
```

Crie tsconfig.json:

```
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

E tsconfig.build.json, que é o mesmo config sem os arquivos de teste:

```
{
  "extends": "./tsconfig.json",
  "exclude": ["src/**/*.test.ts"]
}
```

Essa separação existe por um motivo prático: se o build compilar os testes para dist/, o Vitest passa a tentar rodar esses arquivos compilados e falha. O typecheck continua verificando os testes, e o build só gera o que vai para produção.

# Passo 3: banco com Docker e testes locais

Na raiz do projeto, crie docker-compose.yml:

```
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: app
    ports:
      - "5432:5432"
```

```
docker compose up -d      # sobe o Postgres em segundo plano
cd backend
npm test                  # os dois testes devem passar
```

Se o /time falhar logo após subir o container, espere uns segundos e rode de novo, pois o banco leva um instante para aceitar conexões. Para desligar depois, use ```docker compose down```.

# Passo 4: frontend

Na raiz do projeto:

```
npm create vite@latest frontend -- --template react-ts --no-interactive
cd frontend
npm install
```

O template já traz os scripts que o CI precisa: lint (hoje com oxlint) e build (que já roda o tsc antes do Vite, então ele também faz o typecheck). Nesta primeira versão deixe o frontend como o template o gerou. Ligar o React à API fica para depois, porque o objetivo agora é o CI.

# Passo 5: checklist local, a regra de ouro

Antes de escrever uma linha de YAML, confirme que tudo passa na sua máquina:

```
cd backend  && npm run typecheck && npm test && npm run build
cd ../frontend && npm run lint && npm run build
```

Se isso está verde, o CI é só repetir esses comandos em uma máquina vazia.


# Passo 6: o workflow

Crie ```.github/workflows/ci.yml``` na raiz:

```
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  backend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    services:
      postgres:
        image: postgres:17
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: app
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 5s
          --health-timeout 5s
          --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:postgres@localhost:5432/app
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: backend/package-lock.json
      - run: npm ci
      - run: npm run typecheck
      - run: npm test
      - run: npm run build

  frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm run build
```

O que há de novo em relação ao exemplo anterior:

Dois jobs (backend e frontend) rodam em paralelo, cada um em sua própria máquina. Se um falha, o outro continua, e você vê qual dos dois quebrou.
```defaults.run.working-directory``` faz todo run: daquele job executar dentro da pasta indicada, em vez de repetir cd backend em cada passo.
```cache-dependency-path``` diz ao setup-node onde está o package-lock.json, já que ele não está na raiz.
services é o equivalente do seu docker compose no CI: o GitHub sobe um container do Postgres ao lado do job. A parte options é um health check, que faz o job só começar quando o banco está pronto, evitando a falha intermitente mencionado no passo 3.
```DATABASE_URL``` no env do job é a mesma variável que o ```db.ts``` lê. Como o job roda direto na máquina do runner, o banco fica em localhost:5432, igual na sua máquina.

As versões das actions (@v7) e do Node (24) são as atuais pelo que encontrei, mas confira no README de actions/setup-node quando criar o arquivo, porque elas mudam.

# Passo 7: subir e ver rodar

Crie um repositório vazio no GitHub (sem README) e envie o projeto:

```
git add .
git commit -m "chore: projeto inicial com CI"
git remote add origin git@github.com:SEU_USUARIO/meu-projeto.git
git push -u origin main
```

Abra a aba Actions do repositório. Você verá o workflow com os dois jobs; clique em cada um para ver os logs, passo a passo.

Depois, quebre de propósito para ver o CI cumprir seu papel:

```
git switch -c teste-quebra
```

Em ```backend/src/app.ts```, troque "ok" por "ko", faça commit, git push -u origin teste-quebra e abra um pull request. O job backend vai ficar vermelho no passo npm test, e o PR mostra o ✗. Reverta a mudança, faça push, e o check fica verde. Esse ciclo é o que fixa o conceito.

Com o primeiro run verde, vá em Settings → Branches (ou Rules) e exija que backend e frontend passem antes do merge na main.

Se algo falhar

- npm ci falha no CI: o package-lock.json não foi commitado, ou está fora de sincronia com o package.json. Rode npm install localmente e commite o lockfile.

- Teste /time falha só no CI: confira se o DATABASE_URL do workflow bate com as credenciais do services.

- Falha só no build do backend: rode npm run build localmente, porque o erro é de TypeScript e aparece igual lá.

- Erro estranho de versão: rode node -v localmente e compare com o node-version do workflow.


# Testes com  Vitest

1. A ideia central: um teste é uma afirmação executável

Todo teste responde a uma pergunta: "dado este cenário, o que deve acontecer?" Ele tem sempre três partes, conhecidas como AAA:

Arrange: monta o cenário (dados de entrada, objetos).
Act: executa a coisa que está sendo testada.
Assert: afirma o resultado esperado.

Um teste existe para travar uma decisão que o código toma. Se você muda o código e o comportamento muda sem querer, um teste vermelho avisa.

2. A sintaxe do Vitest, por camadas
```
import { describe, expect, it } from "vitest";

describe("calcularDesconto", () => {        // agrupa testes de uma mesma coisa
  it("aplica 10% com o cupom PROMO10", () => {   // um cenário, escrito como frase
    expect(calcularDesconto(150, "PROMO10")).toBeCloseTo(15);  // assert
  });
});
```
describe só agrupa e dá nome. Não executa nada sozinho.
it (ou test, que é igual) é um cenário. O nome deve ser uma frase que descreva o comportamento, para que, quando ficar vermelho, só pelo nome você saiba o que quebrou.
expect(valor).matcher(esperado) é a afirmação. Os matchers mais usados:

| Matcher |	Uso |
|---------|------------------------------------------------------| 
| toBe(x)	| igualdade estrita, para números, strings e booleanos |
| toEqual(x) | igualdade profunda, para objetos e arrays |
| toBeCloseTo(x) | números decimais (porque 0.1 + 0.2 não dá exatamente 0.3) |
| toThrow("msg")	| espera que a função lance um erro (passe a função, sem chamá-la) |
| rejects.toThrow("msg") |	o mesmo, para funções async |
| toHaveBeenCalledWith(...) |	verifica que um fake foi chamado com certos argumentos |
| not.toHaveBeenCalled() |	verifica que algo não foi chamado| 

Mais três ferramentas que aparecem logo:

- it.each([...]) roda o mesmo teste com várias entradas, ideal para valores de borda.
- beforeEach roda antes de cada teste, para montar o cenário e evitar repetição. (Existem também afterEach, beforeAll e afterAll, como o afterAll que fecha o pool no seu teste atual.)
- vi.fn() cria uma função falsa que registra como foi chamada. Você usa isso para substituir uma dependência (um repositório, uma API externa).


3. Como "enxergar" onde cabe um teste

Olhe para o código procurando decisões. A pergunta-chave é: "se alguém mudar esta linha por engano, o que aconteceria de errado, e quem avisaria?" Procure estes sinais:

- Um if, switch ou ternário. Cada ramo é um comportamento diferente, portanto cada ramo merece pelo menos um teste.
- Uma comparação com limite (>=, <, length > 0). O erro mais comum vive na borda, então teste o valor exato do limite e um de cada lado.
- Uma transformação de dados (cálculo, formatação, mapeamento). Teste entradas representativas e uma entrada "estranha" (vazia, zero, com espaços).
- Um erro previsto (throw, return null, resposta 404). O caminho de falha é comportamento também.
- Uma regra de negócio cara de errar (dinheiro, permissão, validação).
- Um bug que já aconteceu. Escreva o teste que o reproduz antes de consertar.
- Uma fronteira com o mundo externo (banco, HTTP). Aí o teste é de integração, não unitário.