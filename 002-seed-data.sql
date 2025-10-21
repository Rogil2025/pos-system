Text file: 002-seed-data.sql
Latest content with line numbers:
1	-- Inserir clientes de exemplo
2	INSERT INTO clientes (nome, cpf_cnpj, email, telefone, endereco, cidade, estado, cep) VALUES
3	('João Silva', '123.456.789-00', 'joao@email.com', '(11) 98765-4321', 'Rua das Flores, 123', 'São Paulo', 'SP', '01234-567'),
4	('Maria Santos', '987.654.321-00', 'maria@email.com', '(11) 91234-5678', 'Av. Paulista, 1000', 'São Paulo', 'SP', '01310-100'),
5	('Empresa XYZ Ltda', '12.345.678/0001-90', 'contato@xyz.com.br', '(11) 3456-7890', 'Rua Comercial, 456', 'São Paulo', 'SP', '04567-890');
6	
7	-- Inserir produtos de exemplo
8	INSERT INTO produtos (codigo, nome, descricao, tipo, preco_custo, preco_venda, estoque_atual, estoque_minimo, unidade) VALUES
9	('PROD001', 'Notebook Dell', 'Notebook Dell Inspiron 15', 'produto', 2500.00, 3500.00, 10, 2, 'UN'),
10	('PROD002', 'Mouse Logitech', 'Mouse sem fio Logitech MX Master', 'produto', 150.00, 250.00, 25, 5, 'UN'),
11	('PROD003', 'Teclado Mecânico', 'Teclado mecânico RGB', 'produto', 200.00, 350.00, 15, 3, 'UN'),
12	('SERV001', 'Manutenção de Computador', 'Serviço de manutenção preventiva', 'servico', 0.00, 150.00, 0, 0, 'HR'),
13	('SERV002', 'Instalação de Software', 'Instalação e configuração de software', 'servico', 0.00, 100.00, 0, 0, 'HR');
14	
15	-- Inserir um caixa de exemplo
16	INSERT INTO caixas (nome, saldo_inicial, saldo_atual, data_abertura, status) VALUES
17	('Caixa Principal', 1000.00, 1000.00, CURRENT_TIMESTAMP, 'aberto');
18	
19	-- Inserir contas a pagar de exemplo
20	INSERT INTO contas_pagar (descricao, fornecedor, valor, data_vencimento, status, categoria) VALUES
21	('Aluguel do escritório', 'Imobiliária ABC', 2500.00, DATE('now', '+5 days'), 'pendente', 'Despesas Fixas'),
22	('Conta de luz', 'Companhia Elétrica', 350.00, DATE('now', '-2 days'), 'vencido', 'Utilidades'),
23	('Fornecedor de produtos', 'Distribuidora Tech', 5000.00, DATE('now', '+15 days'), 'pendente', 'Compras');
24	
25	-- Inserir contas a receber de exemplo
26	INSERT INTO contas_receber (descricao, cliente_id, valor, data_vencimento, status, categoria) VALUES
27	('Venda de notebook', 1, 3500.00, DATE('now', '+10 days'), 'pendente', 'Vendas'),
28	('Serviço de manutenção', 2, 150.00, DATE('now'), 'pendente', 'Serviços'),
29	('Venda parcelada', 3, 1200.00, DATE('now', '-5 days'), 'vencido', 'Vendas');
30	