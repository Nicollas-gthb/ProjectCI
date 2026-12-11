import { clientRepository } from "./client.repository"

export const clientService = {

    findAll: async () => clientRepository.findAll(),
}