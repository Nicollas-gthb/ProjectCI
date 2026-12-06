import { clienteRepository } from "./cliente.repository"

export const clienteService = {

    findAll: async () => clienteRepository.findAll(),
}