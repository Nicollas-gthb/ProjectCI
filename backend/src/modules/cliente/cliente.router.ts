import { Router } from "express";
import { clienteController } from "./cliente.controller";

const clienteRouter = Router()

clienteRouter.get("/", clienteController.findAll)
/*

clienteRouter.get("/:id", clienteController.buscarPorId)
*/

export default clienteRouter