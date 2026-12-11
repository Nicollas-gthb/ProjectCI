// src/app.ts
import express from "express";



export const app = express();


app.use(express.urlencoded({ extended: true }))
app.use(express.json())

import { clientRouter } from "./modules/client";

app.use("/v1/cliente", clientRouter)

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

