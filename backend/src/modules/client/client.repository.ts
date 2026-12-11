import type { Client } from "./client.type"

const clients: Client[] = [
    { id: "1" , nome: "Fulano", idade: "32", sexo: "M", email: "@email.com" },
    { id: "2" , nome: "Ciclana", idade: "45", sexo: "F", email: "@email.com" }
]

export const clientRepository = {
    findAll: async (): Promise<Client[]> => clients 
}