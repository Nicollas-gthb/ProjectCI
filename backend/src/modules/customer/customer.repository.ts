import type { Customer } from "./customer.type"

const customers: Customer[] = [
    { id: "1" , nome: "Fulano", idade: "32", sexo: "M", email: "@email.com" },
    { id: "2" , nome: "Ciclana", idade: "45", sexo: "F", email: "@email.com" }
]

export const customerRepository = {
    findAll: async (): Promise<Customer[]> => customers 
}