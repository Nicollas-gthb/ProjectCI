// src/app.ts
import express from "express";

import { pool } from "./db";

export const app = express();


app.use(express.urlencoded({ extended: true }))
app.use(express.json())

import { clienteRouter } from "./modules/cliente/";

app.use("/v1/cliente", clienteRouter)

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

