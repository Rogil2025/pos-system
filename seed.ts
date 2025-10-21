

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log(`Start seeding ...`)

  // Inserir clientes de exemplo
  await prisma.cliente.createMany({
    data: [
      { nome: 'João Silva', cpf_cnpj: '123.456.789-00', email: 'joao@email.com', telefone: '(11) 98765-4321', endereco: 'Rua das Flores, 123', cidade: 'São Paulo', estado: 'SP', cep: '01234-567' },
      { nome: 'Maria Santos', cpf_cnpj: '987.654.321-00', email: 'maria@email.com', telefone: '(11) 91234-5678', endereco: 'Av. Paulista, 1000', cidade: 'São Paulo', estado: 'SP', cep: '01310-100' },
      { nome: 'Empresa XYZ Ltda', cpf_cnpj: '12.345.678/0001-90', email: 'contato@xyz.com.br', telefone: '(11) 3456-7890', endereco: 'Rua Comercial, 456', cidade: 'São Paulo', estado: 'SP', cep: '04567-890' },
    ],
    skipDuplicates: true,
  })

  // Inserir produtos de exemplo
  await prisma.produto.createMany({
    data: [
      { codigo: 'PROD001', nome: 'Notebook Dell', descricao: 'Notebook Dell Inspiron 15', tipo: 'produto', preco_custo: 2500.00, preco_venda: 3500.00, estoque_atual: 10, estoque_minimo: 2, unidade: 'UN' },
      { codigo: 'PROD002', nome: 'Mouse Logitech', descricao: 'Mouse sem fio Logitech MX Master', tipo: 'produto', preco_custo: 150.00, preco_venda: 250.00, estoque_atual: 25, estoque_minimo: 5, unidade: 'UN' },
      { codigo: 'PROD003', nome: 'Teclado Mecânico', descricao: 'Teclado mecânico RGB', tipo: 'produto', preco_custo: 200.00, preco_venda: 350.00, estoque_atual: 15, estoque_minimo: 3, unidade: 'UN' },
      { codigo: 'SERV001', nome: 'Manutenção de Computador', descricao: 'Serviço de manutenção preventiva', tipo: 'servico', preco_custo: 0.00, preco_venda: 150.00, estoque_atual: 0, estoque_minimo: 0, unidade: 'HR' },
      { codigo: 'SERV002', nome: 'Instalação de Software', descricao: 'Instalação e configuração de software', tipo: 'servico', preco_custo: 0.00, preco_venda: 100.00, estoque_atual: 0, estoque_minimo: 0, unidade: 'HR' },
    ],
    skipDuplicates: true,
  })

  // Inserir um caixa de exemplo
  await prisma.caixa.createMany({
    data: [
      { nome: 'Caixa Principal', saldo_inicial: 1000.00, saldo_atual: 1000.00, data_abertura: new Date(), status: 'aberto' },
    ],
    skipDuplicates: true,
  })

  console.log(`Seeding finished.`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

