import { customerRepository } from "./customer.repository"

export const customerService = {

    findAll: async () => customerRepository.findAll(),
}