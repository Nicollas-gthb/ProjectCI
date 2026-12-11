import { type Request, type Response } from "express"
import { clientService } from "./client.service"

export const clientController = {

    async findAll (_req: Request, res: Response){
        const clientes = await clientService.findAll()
        res.status(200).json(clientes)
    },
    /*

    async buscarPorId (req: Request, res: Response) {
        try {
            const id = String(req.params.id)
            const clientes = await clienteService.buscarPorId(id)
            res.status(200).json(clientes)
        } catch (error) {
            res.status(404).json({ message: "CLIENTE NÃO ENCONTRADO" })
            console.error(error)
        }
    }
    */
}