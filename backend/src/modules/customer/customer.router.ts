import { Router } from "express";
import { customerController } from "./customer.controller";

const customerRouter = Router()

customerRouter.get("/", customerController.findAll)
/*

clienteRouter.get("/:id", clienteController.buscarPorId)
*/

export default customerRouter