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