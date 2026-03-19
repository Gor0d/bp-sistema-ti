# Monitoramento de Contratos HAB-CMAB

Sistema completo de gestão e monitoramento de contratos para HAB-CMAB.

## Funcionalidades

- Cadastro completo de contratos com todos os campos necessários
- Listagem de contratos com busca em tempo real
- Edição e exclusão de contratos
- Dashboard com estatísticas (total de contratos e valor total mensal)
- Interface moderna e responsiva
- API REST completa

## Tecnologias Utilizadas

- **Backend**: Node.js + Express
- **Banco de Dados**: SQLite3
- **Frontend**: HTML5, CSS3, JavaScript Vanilla
- **API**: REST

## Estrutura do Projeto

```
Monitoramento-Contratos-HAB-CMAB/
├── src/
│   ├── database/
│   │   ├── database.js      # Configuração do banco de dados
│   │   └── seed.js          # Script para popular dados iniciais
│   ├── controllers/
│   │   └── contratosController.js
│   └── routes/
│       └── contratos.js
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── server.js
└── package.json
```

## Como Usar

### 1. Instalar Dependências (já feito)
```bash
npm install
```

### 2. Popular Banco com Dados de Exemplo
```bash
npm run seed
```

### 3. Iniciar o Servidor
```bash
npm start
```

### 4. Acessar a Aplicação
Abra o navegador em: http://localhost:3000

## API Endpoints

- `GET /api/contratos` - Listar todos os contratos
- `GET /api/contratos/:id` - Buscar contrato por ID
- `POST /api/contratos` - Criar novo contrato
- `PUT /api/contratos/:id` - Atualizar contrato
- `DELETE /api/contratos/:id` - Deletar contrato
- `GET /api/contratos/stats` - Obter estatísticas

## Campos do Contrato

- **CNPJ**: Identificação da empresa
- **Empresa**: Nome da empresa
- **Software**: Nome do software/serviço contratado
- **Valor**: Valor do contrato (R$)
- **Pagamento**: Frequência (Mensal/Anual)
- **Segmento**: Categoria do serviço
- **Contrato**: Tipo de contrato (Mensal/Anual)
- **Grau do Contrato**: GRAU 1, 2 ou 3
- **Renovação**: Automática ou Manual
- **Distrato/Contrato**: Informações sobre distrato
- **Status do Produto**: Status atual (Implantado, Em Implantação, etc.)

## Dados de Exemplo Incluídos

O sistema vem com 4 contratos de exemplo:
- Ágil - I M Ribeiro software
- Alura - Plataforma de treinamento
- AVEERE - Consultoria em informática
- AVEERE - Storage Cloud
