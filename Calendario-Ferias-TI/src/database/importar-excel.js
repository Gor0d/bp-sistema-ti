const XLSX = require('xlsx');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const fs = require('fs');
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'ferias.db');
const db = new sqlite3.Database(dbPath);

async function importarExcel() {
  try {
    const workbook = XLSX.readFile('MAPA DE FÉRIAS TI 2026 _ HAB _.xlsx');
    const worksheet = workbook.Sheets['TI SISTEMAS'];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    console.log('📊 Iniciando importação do MAPA DE FÉRIAS...\n');

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM ferias', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    await new Promise((resolve, reject) => {
      db.run('DELETE FROM colaboradores WHERE id > 10', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    console.log('✅ Dados antigos limpos\n');

    const colaboradoresMap = new Map();
    const feriasList = [];

    for (let i = 2; i < data.length; i++) {
      const row = data[i];

      if (!row[0] || !row[1]) break;

      const codHab = row[0];
      const nome = row[1]?.toString().trim();
      const funcao = row[2]?.toString().trim();
      const setor = row[4]?.toString().trim();
      const inicioAquisitivo = row[5];
      const periodoGozo = row[8]?.toString().trim();

      if (!colaboradoresMap.has(codHab)) {
        colaboradoresMap.set(codHab, {
          nome,
          funcao,
          setor,
          data_admissao: converterData(inicioAquisitivo) || '2020-01-01'
        });
      }

      if (periodoGozo && periodoGozo !== 'DEMISSÃO' && periodoGozo.includes('a')) {
        const [dataInicioStr, dataFimStr] = periodoGozo.split(' a ').map(s => s.trim());
        const dataInicio = converterData(dataInicioStr);
        const dataFim = converterData(dataFimStr);

        if (dataInicio && dataFim) {
          const dias = calcularDias(dataInicio, dataFim);
          feriasList.push({
            codHab,
            dataInicio,
            dataFim,
            dias,
            tipo: determinarTipo(dias)
          });
        }
      }
    }

    console.log('👥 Inserindo colaboradores...');
    const colaboradoresIds = new Map();

    for (const [codHab, colab] of colaboradoresMap) {
      const id = await new Promise((resolve, reject) => {
        db.run(
          `INSERT INTO colaboradores (nome, cargo, setor, data_admissao, email, dias_ferias_ano, dias_extras)
           VALUES (?, ?, ?, ?, ?, 30, 0)`,
          [colab.nome, colab.funcao, colab.setor || 'TI Sistemas', colab.data_admissao, ''],
          function(err) {
            if (err) reject(err);
            else resolve(this.lastID);
          }
        );
      });

      colaboradoresIds.set(codHab, id);
      console.log(`   ✓ ${colab.nome} - ${colab.funcao}`);
    }

    console.log('\n📅 Inserindo férias...');
    for (const feria of feriasList) {
      const colaboradorId = colaboradoresIds.get(feria.codHab);

      if (colaboradorId) {
        await new Promise((resolve, reject) => {
          db.run(
            `INSERT INTO ferias (colaborador_id, data_inicio, data_fim, quantidade_dias, tipo_ferias, ano_referencia, status)
             VALUES (?, ?, ?, ?, ?, 2026, 'Planejada')`,
            [colaboradorId, feria.dataInicio, feria.dataFim, feria.dias, feria.tipo],
            function(err) {
              if (err) reject(err);
              else resolve();
            }
          );
        });

        const nomeColab = colaboradoresMap.get(feria.codHab).nome;
        console.log(`   ✓ ${nomeColab}: ${feria.dataInicio} a ${feria.dataFim} (${feria.dias} dias)`);
      }
    }

    console.log('\n✅ Importação concluída com sucesso!');
    console.log(`   📊 ${colaboradoresMap.size} colaboradores importados`);
    console.log(`   📅 ${feriasList.length} períodos de férias importados`);

  } catch (error) {
    console.error('❌ Erro na importação:', error);
  } finally {
    db.close();
  }
}

function converterData(data) {
  if (!data) return null;

  if (typeof data === 'number') {
    const excelEpoch = new Date(1900, 0, 1);
    const jsDate = new Date(excelEpoch.getTime() + (data - 2) * 24 * 60 * 60 * 1000);
    return formatarDataSQL(jsDate);
  }

  if (typeof data === 'string' && data.includes('/')) {
    const [dia, mes, ano] = data.split('/');
    return `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
  }

  return null;
}

function formatarDataSQL(date) {
  const ano = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const dia = String(date.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function calcularDias(dataInicio, dataFim) {
  const inicio = new Date(dataInicio);
  const fim = new Date(dataFim);
  const diffTime = Math.abs(fim - inicio);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

function determinarTipo(dias) {
  if (dias === 30) return 'Férias Completas (30 dias)';
  if (dias === 15) return 'Parcela de 15 dias';
  if (dias === 20) return 'Parcela de 20 dias';
  if (dias === 10) return 'Parcela de 10 dias';
  return `Personalizado (${dias} dias)`;
}

importarExcel();
