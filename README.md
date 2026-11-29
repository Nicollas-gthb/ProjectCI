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