// src/server.ts
import { app } from "./app";
import { env } from "./shared/config/env";

app.listen(env.port, () => {
    console.log(`API rodando em http://localhost:${env.port}`);
});