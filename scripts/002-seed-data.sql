-- Inserir clientes de exemplo
INSERT INTO clientes (nome, cpf_cnpj, email, telefone, endereco, cidade, estado, cep) VALUES
('João Silva', '123.456.789-00', 'joao@email.com', '(11) 98765-4321', 'Rua das Flores, 123', 'São Paulo', 'SP', '01234-567'),
('Maria Santos', '987.654.321-00', 'maria@email.com', '(11) 91234-5678', 'Av. Paulista, 1000', 'São Paulo', 'SP', '01310-100'),
('Empresa XYZ Ltda', '12.345.678/0001-90', 'contato@xyz.com.br', '(11) 3456-7890', 'Rua Comercial, 456', 'São Paulo', 'SP', '04567-890');

-- Inserir produtos de exemplo
INSERT INTO produtos (codigo, nome, descricao, tipo, preco_custo, preco_venda, estoque_atual, estoque_minimo, unidade) VALUES
('PROD001', 'Notebook Dell', 'Notebook Dell Inspiron 15', 'produto', 2500.00, 3500.00, 10, 2, 'UN'),
('PROD002', 'Mouse Logitech', 'Mouse sem fio Logitech MX Master', 'produto', 150.00, 250.00, 25, 5, 'UN'),
('PROD003', 'Teclado Mecânico', 'Teclado mecânico RGB', 'produto', 200.00, 350.00, 15, 3, 'UN'),
('SERV001', 'Manutenção de Computador', 'Serviço de manutenção preventiva', 'servico', 0.00, 150.00, 0, 0, 'HR'),
('SERV002', 'Instalação de Software', 'Instalação e configuração de software', 'servico', 0.00, 100.00, 0, 0, 'HR');

-- Inserir um caixa de exemplo
INSERT INTO caixas (nome, saldo_inicial, saldo_atual, data_abertura, status) VALUES
('Caixa Principal', 1000.00, 1000.00, CURRENT_TIMESTAMP, 'aberto');

-- Inserir contas a pagar de exemplo
INSERT INTO contas_pagar (descricao, fornecedor, valor, data_vencimento, status, categoria) VALUES
('Aluguel do escritório', 'Imobiliária ABC', 2500.00, CURRENT_DATE + INTERVAL '5 days', 'pendente', 'Despesas Fixas'),
('Conta de luz', 'Companhia Elétrica', 350.00, CURRENT_DATE - INTERVAL '2 days', 'vencido', 'Utilidades'),
('Fornecedor de produtos', 'Distribuidora Tech', 5000.00, CURRENT_DATE + INTERVAL '15 days', 'pendente', 'Compras');

-- Inserir contas a receber de exemplo
INSERT INTO contas_receber (descricao, cliente_id, valor, data_vencimento, status, categoria) VALUES
('Venda de notebook', 1, 3500.00, CURRENT_DATE + INTERVAL '10 days', 'pendente', 'Vendas'),
('Serviço de manutenção', 2, 150.00, CURRENT_DATE, 'pendente', 'Serviços'),
('Venda parcelada', 3, 1200.00, CURRENT_DATE - INTERVAL '5 days', 'vencido', 'Vendas');
