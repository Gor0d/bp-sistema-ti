const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'contratos.db');
const db = new sqlite3.Database(dbPath);

// Função para converter valor em formato brasileiro para número
function parseValor(valorStr) {
  if (!valorStr) return 0;
  // Remove R$, espaços e pontos de milhar, substitui vírgula por ponto
  return parseFloat(valorStr.replace(/[R$\s.]/g, '').replace(',', '.'));
}

const dadosCompletos = [
  { cnpj: '17.327.623/0001-76', empresa: 'Ágil', software: 'I M Ribeiro software (Isaque) terceiro', valor: 10842.95, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '05.555.382/0001-33', empresa: 'Alura', software: 'Plataforma de treinamento equipe TI', valor: 15810.00, pagamento: 'Mensal', segmento: 'Compliance', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '22.546.577/0001-36', empresa: 'AVEERE', software: 'Consultoria em informática', valor: 9092.43, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '22.546.577/0001-36', empresa: 'AVEERE', software: 'Storage Cloud', valor: 4500.00, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '22.546.577/0001-36', empresa: 'AVEERE', software: 'Veeam Backup', valor: 2536.53, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '04.724.924/0001-91', empresa: 'CERTIFICADO DIGITAL', software: '.cmab.org.br', valor: 690.00, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '04.724.924/0001-91', empresa: 'CERTIFICADO DIGITAL', software: '.garantiadesaude.org.br', valor: 690.00, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 4', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: 'Não tem', empresa: 'OpenAI', software: 'ChatGPT', valor: 3412.20, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '10.878.438/0001-20', empresa: 'Covek', software: 'Suporte BD + SMS', valor: 10000.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '13.480.093/0001-40', empresa: 'Delphi DevExpress', software: 'Optimum VCL', valor: 5111.31, pagamento: 'Anual', segmento: 'Dev', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '13.480.093/0001-40', empresa: 'Delphi DevExpress', software: 'Subscription Renewal', valor: 3699.47, pagamento: 'Anual', segmento: 'Dev', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '13.480.093/0001-40', empresa: 'Delphi', software: 'ImageEn Licença com Código Fonte', valor: 2837.81, pagamento: 'Anual', segmento: 'Dev', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '13.480.093/0001-40', empresa: 'Delphi', software: '10.2 Tokyo Enterprise', valor: 3412.20, pagamento: 'Anual', segmento: 'Dev', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '13.480.093/0001-40', empresa: 'Delphi', software: '10.2 Tokyo Arch', valor: 7812.18, pagamento: 'Anual', segmento: 'Dev', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '13.480.093/0001-40', empresa: 'Delphi', software: 'Proposta Total Delphi', valor: 18752.36, pagamento: 'Anual', segmento: 'Dev', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '27.756.052/0001-49', empresa: 'DPO Direct', software: 'Sistema de gerenciamento de LGPD', valor: 489.99, pagamento: 'Mensal', segmento: 'Juridico', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '04.872.613/0001-70', empresa: 'EFCAZ', software: 'Sistema de gerenciamento de terceiros', valor: 3949.00, pagamento: 'Mensal', segmento: 'Juridico', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '40.432.544/0001-47', empresa: 'EMBRATEL', software: 'Linha SiP 91 30848686 / Link dados', valor: 7825.53, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '40.432.544/0001-47', empresa: 'EMBRATEL', software: 'Gerenciamento', valor: 185.14, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '40.432.544/0001-47', empresa: 'EMBRATEL', software: 'Cloud', valor: 348.89, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '40.432.544/0001-47', empresa: 'EMBRATEL', software: '0800 / Proasa', valor: 27.14, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '40.432.544/0001-47', empresa: 'EMBRATEL', software: 'DDD', valor: 88.70, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '10.542.126-000494', empresa: 'EPIMED', software: 'Qualidade, CCIH, CETIN E CTI', valor: 15121.86, pagamento: 'Anual', segmento: 'Enfermagem', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '33.097.500/0001-42', empresa: 'FORTINET', software: 'Firewall - Hospital Adventista de Barcarena', valor: 2025.57, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '33.097.500/0001-42', empresa: 'FORTINET', software: 'Firewall HAB 200E', valor: 35121.11, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '33.097.500/0001-42', empresa: 'FORTINET', software: 'Firewall HAB 200F', valor: 34453.71, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '60.397.874/0001-56', empresa: 'Fujifilm', software: 'Synapse', valor: 6240.56, pagamento: 'Mensal', segmento: 'Suad', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '25.012.398/0001-07', empresa: 'Google', software: 'Serviço DNS', valor: 68.38, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'GREEN', software: 'SAME Digital (Same, DP e Contabilidade)', valor: 13769.48, pagamento: 'Mensal', segmento: 'Same / DP / Contabilidade', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '28.287.705/0001-50', empresa: 'GREEN', software: 'Gif (Faturamento)', valor: 6829.23, pagamento: 'Mensal', segmento: 'Faturamento', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'GREEN', software: 'RH Digital', valor: 3290.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '38.200.831/0001-80', empresa: 'GT-PLAN', software: 'Orçamentos COMPRAS', valor: 4736.60, pagamento: 'Mensal', segmento: 'Compras', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '15.754.475/0001-40', empresa: 'HOSTGATOR', software: 'Provedores de serviços de aplicação', valor: 1971.73, pagamento: 'Mensal', segmento: 'ASCOM', contrato: '3 em 3 anos', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '43.586.056/0024-79', empresa: 'IATEC', software: 'Microsoft 365 Business Standard - 60', valor: 43221.60, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '43.586.056/0024-79', empresa: 'IATEC', software: 'Planner and Project Plan - 3', valor: 1749.24, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '43.586.056/0024-79', empresa: 'IATEC', software: 'Power BI Pro', valor: 3496.32, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '43.586.056/0024-79', empresa: 'IATEC', software: 'Viso P2', valor: 874.08, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 4', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '43.586.056/0024-79', empresa: 'IATEC', software: 'Microsoft 365 Business Standard - 02', valor: 1440.72, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '30.621.542/0001-42', empresa: 'Infinity', software: 'Implantação Pronto Atendimento', valor: 12500.00, pagamento: 'Uma vez', segmento: 'Consultorios', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '30.621.542/0001-42', empresa: 'Infinity', software: 'Mensalidade Pronto Atendimento', valor: 12980.00, pagamento: 'Mensal', segmento: 'Consultorios', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '30.621.542/0001-42', empresa: 'Infinity', software: 'Implantação Notificador', valor: 12500.00, pagamento: 'Uma vez', segmento: 'Consultorios', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '30.621.542/0001-42', empresa: 'Infinity', software: 'Mensalidade Notificador', valor: 2990.00, pagamento: 'Mensal', segmento: 'Consultorios', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '30.621.542/0001-42', empresa: 'Infinity', software: 'Implantação Chatbot', valor: 12500.00, pagamento: 'Uma vez', segmento: 'Consultorios', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '30.621.542/0001-42', empresa: 'Infinity', software: 'Mensalidade Chatbot', valor: 4990.00, pagamento: 'Mensal', segmento: 'Consultorios', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '01.771.935/0002-15', empresa: 'INGRAN / GREEN LACKE', software: 'Aluguel servidor', valor: 78491.50, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '01.701.089/0001-86', empresa: 'Laboratório', software: 'ND - Softlab', valor: 3248.50, pagamento: 'Mensal', segmento: 'Laboratório', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '00.261.668/0001-01', empresa: 'MDAEMON', software: 'E-mails Geral', valor: 11041.72, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '50.681.225/0001-29', empresa: 'MEGA NET', software: 'Link - Hospital Adventista de Barcarena', valor: 998.00, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '40.737.771/0001-80', empresa: 'MILVUS', software: 'SISTEMA HELP DESK', valor: 3457.79, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '41.644.220/0015-30', empresa: 'MOB - DB3 SERVIÇOS', software: 'Link Dados', valor: 4200.00, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '41.644.220/0015-30', empresa: 'MOB - DB3 SERVIÇOS', software: 'Link Transporte - HAB', valor: 3669.05, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '22.295.834/0001-04', empresa: 'MONSTA', software: 'Monitoramento de dispositivo', valor: 500.00, pagamento: 'Anual', segmento: 'Infraestrutura', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'APPs Soul Mobile', valor: 3690.35, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Sistema Soul', valor: 32669.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Plataforma Global Health (Agenda)', valor: 11377.54, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Soul MV + Estratégico + Qualidade', valor: 56561.35, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Soul Saúde', valor: 2913.64, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'App Medic CC', valor: 4500.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Soul Saúde (Proasa Saúde PA)', valor: 2913.64, pagamento: 'Mensal', segmento: 'Proasa Saúde PA', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Painel de Indicadores', valor: 1933.25, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '03.124.977/0001-09', empresa: 'MV', software: 'Vivace (Exames de Imagem)', valor: 11399.89, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Subscrição Mensal', valor: 5887.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Implantação Digitalização', valor: 32300.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Implantação MR Recovery', valor: 12920.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - MR Recovery Mensal', valor: 1275.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Implantação Coletor do PEP', valor: 30600.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Coletor do PEP Mensal', valor: 2200.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Motor de assinatura Mensal', valor: 2035.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Portal Green Mensal', valor: 4125.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Remessa Digital Mensal', valor: 2640.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '05.620.302/0002-67', empresa: 'MV', software: 'Green - Implantação Remessa Digital', valor: 43615.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Hospitalar - Consultoria/Implantação', valor: 131800.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Global Health - Implantação Teleconsulta', valor: 14900.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Global Health - Teleconsulta Mensal', valor: 1000.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Hospitalar - App Medic Mensal', valor: 4000.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Hospitalar - App Painel CC Mensal', valor: 500.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Hospitalar - Implantação App Painel CC', valor: 79800.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Global Health - Implantação Personal Health', valor: 14900.00, pagamento: 'Uma vez', segmento: 'Sistemas', contrato: 'Uma vez', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '92.306.257/0007-80', empresa: 'MV', software: 'Global Health - Personal Health Mensal', valor: 5000.00, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'A ser Implantado' },
  { cnpj: '07.229.827/0001-10', empresa: 'Neovero', software: 'Manutenção', valor: 2545.29, pagamento: 'Mensal', segmento: 'Manutenção', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '36.655.012/0001-00', empresa: 'NoHarm.AI', software: 'Plataforma Farmacia', valor: 5454.71, pagamento: 'Mensal', segmento: 'Farmácia', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: 'Automatica', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '16.435.589/0001-90', empresa: 'Nuria', software: 'Valid (Recepções Elegibilidade)', valor: 2946.84, pagamento: 'Mensal', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '76.535.764/0023-59', empresa: 'OI', software: 'Telefone - HAB 91 37547500', valor: 689.39, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '59.456.277/0001-76', empresa: 'Oracle X8', software: 'Suporte BD', valor: 23239.08, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: 'Automático', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '59.456.277/0001-76', empresa: 'Oracle X8', software: 'Licença de uso', valor: 52530.98, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '59.456.277/0001-76', empresa: 'Oracle X9', software: 'Suporte', valor: 3433.69, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '59.456.277/0001-76', empresa: 'Oracle X9', software: 'Suporte', valor: 6191.95, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '59.456.277/0001-76', empresa: 'Oracle X9', software: 'Manutenção', valor: 39434.26, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '59.456.277/0001-76', empresa: 'Oracle X9', software: 'Licença de uso', valor: 7828.94, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '59.456.277/0001-76', empresa: 'Oracle X9', software: 'Licença de uso', valor: 13996.61, pagamento: 'Anual', segmento: 'Sistemas', contrato: 'Anual', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '19.499.210-000102', empresa: 'ORPEN', software: 'Voz e WhatsApp', valor: 11000.78, pagamento: 'Mensal', segmento: 'Call center', contrato: 'Mensal', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '07.611.485/0001-07', empresa: 'PROATIVA (RH)', software: 'PROATIVA (RH)', valor: 6118.47, pagamento: 'Mensal', segmento: 'Recursos Humanos', contrato: 'Mensal', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '04.612.766/0007.73', empresa: 'PRONTO NET', software: 'Link Transporte - Serviço Social', valor: 750.00, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '28.193.385/0001-70', empresa: 'RHGestor', software: 'Recursos Humanos', valor: 3998.32, pagamento: 'Mensal', segmento: 'Recursos Humanos', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '80.680.093/0001-81', empresa: 'SENIOR', software: 'RELOGIO DE PONTO', valor: 2487.81, pagamento: 'Mensal', segmento: 'DP', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '52.704.921/0001-39', empresa: 'SIMPRO', software: 'SIMPRO', valor: 1091.00, pagamento: 'Mensal', segmento: 'Faturamento', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '14.454.963/0001-70', empresa: 'SISQUAL', software: 'Registro de Ponto', valor: 22216.50, pagamento: 'Mensal', segmento: 'DP', contrato: 'Mensal', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '04.988.631/0001-11', empresa: 'SKYTEF', software: 'Estacionamento', valor: 425.37, pagamento: 'Mensal', segmento: 'Gestão de Acesso', contrato: 'Anual', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '09.234.227/0001-76', empresa: 'Validador TISS', software: 'Validador TISS', valor: 990.00, pagamento: 'Mensal', segmento: 'Faturamento', contrato: 'Semestral', grau_contrato: 'GRAU 3', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '02.558.157/0001-62', empresa: 'VIVO - Telefonica', software: 'Linha SIP 91 31941100', valor: 1225.60, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '02.558.157/0001-62', empresa: 'VIVO - Telefonica', software: 'Alugueis computadores', valor: 13817.35, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '02.558.157/0001-62', empresa: 'VIVO - Telefonica', software: 'Celulares Corporativos', valor: 1248.74, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '02.558.157/0001-62', empresa: 'VIVO - Telefonica', software: 'Link dados', valor: 327.09, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '14.644.092/0001-57', empresa: 'W-LAN', software: 'Link - Hospital Adventista de Barcarena', valor: 850.00, pagamento: 'Mensal', segmento: 'Infraestrutura', contrato: 'Mensal', grau_contrato: 'GRAU 1', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '08.250.880/0001-66', empresa: 'DRG', software: 'DRG - Brasil', valor: 246000.00, pagamento: 'Anual', segmento: 'Dr. Edgar', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' },
  { cnpj: '04.225.761/0001-00', empresa: 'WPS', software: 'Estacionamento', valor: 1363.71, pagamento: 'Mensal', segmento: 'Gestão de Acesso', contrato: 'Anual', grau_contrato: 'GRAU 2', renovacao: '', distrato_contrato: '', status_produto: 'Implantado' }
];

function criarTabela() {
  return new Promise((resolve, reject) => {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS contratos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cnpj TEXT NOT NULL,
        empresa TEXT NOT NULL,
        software TEXT NOT NULL,
        valor REAL NOT NULL,
        pagamento TEXT NOT NULL,
        segmento TEXT NOT NULL,
        contrato TEXT NOT NULL,
        grau_contrato TEXT NOT NULL,
        renovacao TEXT,
        distrato_contrato TEXT,
        status_produto TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    db.run(createTableSQL, (err) => {
      if (err) {
        reject(err);
      } else {
        console.log('✅ Tabela de contratos criada ou já existe.\n');
        resolve();
      }
    });
  });
}

function limparTabela() {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM contratos', (err) => {
      if (err) {
        reject(err);
      } else {
        console.log('🗑️  Tabela limpa para receber novos dados.\n');
        resolve();
      }
    });
  });
}

async function popularDados() {
  console.log('==================================================');
  console.log('📋 Iniciando população completa do banco de dados');
  console.log('==================================================\n');

  try {
    await criarTabela();
    await limparTabela();
  } catch (err) {
    console.error('❌ Erro ao preparar banco:', err.message);
    return;
  }

  const sql = `
    INSERT INTO contratos (
      cnpj, empresa, software, valor, pagamento, segmento,
      contrato, grau_contrato, renovacao, distrato_contrato, status_produto
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  let contador = 0;
  let erros = 0;

  for (let i = 0; i < dadosCompletos.length; i++) {
    const contrato = dadosCompletos[i];

    await new Promise((resolve) => {
      db.run(
        sql,
        [
          contrato.cnpj,
          contrato.empresa,
          contrato.software,
          contrato.valor,
          contrato.pagamento,
          contrato.segmento,
          contrato.contrato,
          contrato.grau_contrato,
          contrato.renovacao || null,
          contrato.distrato_contrato || null,
          contrato.status_produto
        ],
        function (err) {
          if (err) {
            erros++;
            console.error(`❌ Erro ao inserir ${contrato.empresa}:`, err.message);
          } else {
            contador++;
            if (contador % 10 === 0) {
              console.log(`✅ ${contador} contratos inseridos...`);
            }
          }
          resolve();
        }
      );
    });
  }

  console.log('\n==================================================');
  console.log(`🎉 População concluída!`);
  console.log(`✅ ${contador} contratos inseridos com sucesso`);
  if (erros > 0) {
    console.log(`❌ ${erros} erros encontrados`);
  }
  console.log('==================================================\n');

  db.close((err) => {
    if (err) {
      console.error('Erro ao fechar banco:', err.message);
    } else {
      console.log('Banco de dados fechado.\n');
    }
  });
}

popularDados();
