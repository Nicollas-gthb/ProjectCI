// src/app.ts
import express from "express";



export const app = express();


app.use(express.urlencoded({ extended: true }))
app.use(express.json())

import { customerRouter } from "./modules/customer";

app.use("/v1/cliente", customerRouter)

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

