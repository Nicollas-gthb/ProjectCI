import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../../app";

describe("CLIENTE", () => {

    it("GET /v1/cliente responde ok", async () => {
        const res = await request(app).get("/v1/cliente")

        expect(res.status).toBe(200)
        expect(res.body.length).toEqual(2)
    })
})