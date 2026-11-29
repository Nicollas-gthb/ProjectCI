// src/app.ts
import express from "express";
import { pool } from "./db";

export const app = express();

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.get("/time", async (_req, res) => {
    const result = await pool.query("SELECT NOW() AS now");
    res.json({ now: result.rows[0].now });
});