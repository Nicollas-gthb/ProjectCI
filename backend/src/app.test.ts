// src/app.test.ts
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { app } from "./app";
import { pool } from "./db";

afterAll(async () => {
  await pool.end();
});

describe("API", () => {
  it("GET /health responde ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("GET /time consulta o banco", async () => {
    const res = await request(app).get("/time");
    expect(res.status).toBe(200);
    expect(res.body.now).toBeTruthy();
  });
});