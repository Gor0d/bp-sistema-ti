const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const projetosRoutes = require('./src/routes/projetos');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/projetos', projetosRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n================================================`);
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📊 Sistema de Monitoramento de Projetos`);
  console.log(`================================================\n`);
});
