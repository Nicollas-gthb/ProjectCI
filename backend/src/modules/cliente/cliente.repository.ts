import type { Cliente } from "./cliente.type"

const clientes: Cliente[] = [
    { id: "1" , nome: "Fulano", idade: "32", sexo: "M", email: "@email.com" },
    { id: "2" , nome: "Ciclana", idade: "45", sexo: "F", email: "@email.com" }
]

export const clienteRepository = {
    findAll: async (): Promise<Cliente[]> => clientes 
}