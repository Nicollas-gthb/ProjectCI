import { Router } from "express";
import { clientController } from "./client.controller";

const clientRouter = Router()

clientRouter.get("/", clientController.findAll)
/*

clienteRouter.get("/:id", clienteController.buscarPorId)
*/

export default clientRouter