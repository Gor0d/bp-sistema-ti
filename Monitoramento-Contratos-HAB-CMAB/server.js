const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const contratosRoutes = require('./src/routes/contratos');
const authRoutes = require('./src/routes/authRoutes');
const { initAuth } = require('./src/database/initAuth');

const app = express();
const PORT = process.env.PORT || 3000;

// Inicializar sistema de autenticação
initAuth().catch(console.error);

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/contratos', contratosRoutes);

// Rota de login
app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Rota principal - serve o frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n================================================`);
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📊 Sistema de Monitoramento de Contratos HAB-CMAB`);
  console.log(`================================================\n`);
});
