const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const demandasRoutes = require('./src/routes/demandas');

const app = express();
const PORT = process.env.PORT || 3004;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use('/api/demandas', demandasRoutes);

// Rota principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n================================================`);
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📋 Sistema de Demandas Kanban - TI HAB`);
  console.log(`================================================\n`);
});
