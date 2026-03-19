const PDFDocument = require('pdfkit');
const XLSX = require('xlsx');
const db = require('../database/database');

const STATUS_RELATORIO = ['Backlog', 'A Fazer', 'Em Progresso', 'Em Revisao', 'Concluido'];
const STATUS_LABEL = {
  Backlog: 'Backlog',
  'A Fazer': 'A Fazer',
  'Em Progresso': 'Em Progresso',
  'Em Revisao': 'Em Revisão',
  Concluido: 'Concluído'
};

function normalizarStatus(status) {
  if (status === 'Em Revisão') return 'Em Revisao';
  if (status === 'Concluído') return 'Concluido';
  return status;
}

function formatarData(data) {
  if (!data) return '-';
  const valor = new Date(`${data}T00:00:00`);
  return valor.toLocaleDateString('pt-BR');
}

function parseDateOnly(data) {
  if (!data) return null;
  return new Date(`${data}T00:00:00`);
}

function garantirEspaco(doc, alturaMinima) {
  if (doc.y + alturaMinima > doc.page.height - 55) {
    doc.addPage();
  }
}

function desenharTituloSecao(doc, titulo, subtitulo) {
  garantirEspaco(doc, subtitulo ? 52 : 32);
  doc.font('Helvetica-Bold')
    .fontSize(14)
    .fillColor('#0B3C5D')
    .text(titulo);

  if (subtitulo) {
    doc.moveDown(0.2);
    doc.font('Helvetica')
      .fontSize(9)
      .fillColor('#486581')
      .text(subtitulo);
  }

  doc.moveDown(0.5);
}

function adicionarRodape(doc) {
  const range = doc.bufferedPageRange();
  const geradoEm = new Date().toLocaleString('pt-BR');

  for (let i = 0; i < range.count; i += 1) {
    doc.switchToPage(i);
    doc.font('Helvetica')
      .fontSize(8)
      .fillColor('#7A8699')
      .text(
        `Relatório gerado em ${geradoEm} | Página ${i + 1} de ${range.count}`,
        40,
        doc.page.height - 30,
        {
          align: 'center',
          width: doc.page.width - 80
        }
      );
  }
}

function obterResponsaveisFiltro(query) {
  const entrada = query.responsaveis;
  const lista = Array.isArray(entrada) ? entrada : String(entrada || '').split(',');

  return lista
    .map((item) => item.trim())
    .filter(Boolean);
}

function desenharBlocoDemanda(doc, demanda) {
  const largura = doc.page.width - 104;
  const titulo = demanda.titulo || 'Sem título';
  const resumo = [
    demanda.descricao ? `Resumo: ${demanda.descricao}` : null,
    demanda.tempo_estimado ? `Tempo estimado: ${demanda.tempo_estimado}` : null,
    demanda.data_inicio ? `Início: ${formatarData(demanda.data_inicio)}` : null,
    demanda.tags ? `Tags: ${demanda.tags}` : null
  ].filter(Boolean).join(' | ');

  doc.font('Helvetica-Bold').fontSize(10);
  const alturaTitulo = doc.heightOfString(titulo, { width: largura });

  doc.font('Helvetica').fontSize(8);
  const linhaMeta = `Responsável: ${demanda.responsavel || '-'} | Prioridade: ${demanda.prioridade || '-'} | Entrega: ${formatarData(demanda.data_entrega)}`;
  const alturaMeta = doc.heightOfString(linhaMeta, { width: largura });
  const alturaResumo = resumo ? doc.heightOfString(resumo, { width: largura }) : 0;
  const alturaBloco = Math.max(56, 20 + alturaTitulo + alturaMeta + alturaResumo + 16);

  garantirEspaco(doc, alturaBloco + 10);

  const topo = doc.y;
  doc.roundedRect(40, topo, doc.page.width - 80, alturaBloco, 8)
    .fillAndStroke('#F8FAFC', '#D7E3F4');

  doc.fillColor('#12344D')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(titulo, 52, topo + 10, {
      width: largura
    });

  doc.font('Helvetica')
    .fontSize(8)
    .fillColor('#486581')
    .text(linhaMeta, 52, doc.y + 4, {
      width: largura
    });

  if (resumo) {
    doc.font('Helvetica')
      .fontSize(8)
      .fillColor('#243B53')
      .text(resumo, 52, doc.y + 4, {
        width: largura
      });
  }

  doc.y = topo + alturaBloco + 10;
}

function montarResumo(demandas) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const porStatus = {};
  const porResponsavel = {};
  const porPrioridade = { Alta: 0, Media: 0, Baixa: 0 };

  STATUS_RELATORIO.forEach((status) => {
    porStatus[status] = [];
  });

  demandas.forEach((demanda) => {
    const status = normalizarStatus(demanda.status);
    const demandaNormalizada = { ...demanda, status };

    if (!porStatus[status]) {
      porStatus[status] = [];
    }
    porStatus[status].push(demandaNormalizada);

    const responsavel = demanda.responsavel || 'Não definido';
    if (!porResponsavel[responsavel]) {
      porResponsavel[responsavel] = {
        total: 0,
        concluidas: 0,
        emAndamento: 0,
        fila: 0
      };
    }

    porResponsavel[responsavel].total += 1;

    if (status === 'Concluido') {
      porResponsavel[responsavel].concluidas += 1;
    } else if (status === 'Em Progresso' || status === 'Em Revisao') {
      porResponsavel[responsavel].emAndamento += 1;
    } else {
      porResponsavel[responsavel].fila += 1;
    }

    if (porPrioridade[demanda.prioridade] !== undefined) {
      porPrioridade[demanda.prioridade] += 1;
    }
  });

  const pendentes = demandas.filter((demanda) => normalizarStatus(demanda.status) !== 'Concluido');
  const concluidas = (porStatus.Concluido || []).length;
  const emAndamento = (porStatus['Em Progresso'] || []).length + (porStatus['Em Revisao'] || []).length;
  const fila = (porStatus.Backlog || []).length + (porStatus['A Fazer'] || []).length;
  const atrasadas = pendentes.filter((demanda) => {
    const entrega = parseDateOnly(demanda.data_entrega);
    return entrega && entrega < hoje;
  });
  const proximas = pendentes.filter((demanda) => {
    const entrega = parseDateOnly(demanda.data_entrega);
    if (!entrega) return false;
    const diffDias = Math.ceil((entrega - hoje) / 86400000);
    return diffDias >= 0 && diffDias <= 7;
  });

  return {
    total: demandas.length,
    concluidas,
    emAndamento,
    fila,
    atrasadas,
    proximas,
    porStatus,
    porResponsavel,
    porPrioridade,
    taxaConclusao: demandas.length ? Math.round((concluidas / demandas.length) * 100) : 0
  };
}

function gerarRelatorioPdf(res, rows, responsaveisSelecionados = []) {
  const resumo = montarResumo(rows);
  const sufixoFiltro = responsaveisSelecionados.length
    ? ` | Responsáveis: ${responsaveisSelecionados.join(', ')}`
    : '';
  const nomeArquivo = `relatorio-demandas-ti-${new Date().toISOString().slice(0, 10)}.pdf`;

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}"`);

  const doc = new PDFDocument({
    size: 'A4',
    margin: 40,
    bufferPages: true
  });

  doc.pipe(res);

  doc.font('Helvetica-Bold')
    .fontSize(20)
    .fillColor('#0B3C5D')
    .text('Relatório Inteligente de Demandas TI');

  doc.moveDown(0.3);
  doc.font('Helvetica')
    .fontSize(11)
    .fillColor('#486581')
    .text(`Visão consolidada do quadro Kanban com entregas realizadas, atividades em andamento e fila de execução.${sufixoFiltro}`);

  doc.moveDown(0.7);
  const topoResumo = doc.y;
  doc.roundedRect(40, topoResumo, doc.page.width - 80, 92, 10)
    .fillAndStroke('#EEF4FB', '#D7E3F4');

  doc.fillColor('#12344D')
    .font('Helvetica-Bold')
    .fontSize(12)
    .text('Resumo executivo', 52, topoResumo + 12);

  doc.font('Helvetica')
    .fontSize(10)
    .fillColor('#243B53')
    .text(
      `Total de demandas: ${resumo.total} | Concluídas: ${resumo.concluidas} | Em andamento: ${resumo.emAndamento} | Na fila: ${resumo.fila}`,
      52,
      topoResumo + 34,
      { width: doc.page.width - 104 }
    )
    .text(
      `Taxa de conclusão: ${resumo.taxaConclusao}% | Atrasadas: ${resumo.atrasadas.length} | Entrega nos próximos 7 dias: ${resumo.proximas.length}`,
      52,
      doc.y + 6,
      { width: doc.page.width - 104 }
    )
    .text(
      `Alta prioridade: ${resumo.porPrioridade.Alta || 0} | Média prioridade: ${resumo.porPrioridade.Media || 0} | Baixa prioridade: ${resumo.porPrioridade.Baixa || 0}`,
      52,
      doc.y + 6,
      { width: doc.page.width - 104 }
    );

  doc.y = topoResumo + 110;
  doc.font('Helvetica-Bold')
    .fontSize(13)
    .fillColor('#0B3C5D')
    .text('Leitura rápida da equipe');

  const narrativa = [
    resumo.concluidas ? `A equipe já concluiu ${resumo.concluidas} demanda(s).` : 'Ainda não há demandas concluídas.',
    resumo.emAndamento ? `${resumo.emAndamento} demanda(s) seguem em execução ou revisão.` : 'Não há demandas em execução no momento.',
    resumo.fila ? `${resumo.fila} demanda(s) estão na fila entre backlog e a fazer.` : 'Não há fila pendente no quadro.',
    resumo.atrasadas.length ? `${resumo.atrasadas.length} entrega(s) estão atrasadas e pedem priorização.` : 'Não existem entregas atrasadas registradas.'
  ].join(' ');

  doc.font('Helvetica')
    .fontSize(10)
    .fillColor('#243B53')
    .text(narrativa, { align: 'justify' });

  desenharTituloSecao(doc, 'Distribuição por responsável');

  const responsaveisOrdenados = Object.entries(resumo.porResponsavel)
    .sort((a, b) => b[1].total - a[1].total || a[0].localeCompare(b[0]));

  responsaveisOrdenados.forEach(([responsavel, dados]) => {
    garantirEspaco(doc, 28);
    doc.font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#12344D')
      .text(responsavel, { continued: true })
      .font('Helvetica')
      .fillColor('#486581')
      .text(` - Total: ${dados.total} | Concluídas: ${dados.concluidas} | Em andamento: ${dados.emAndamento} | Fila: ${dados.fila}`);
  });

  if (resumo.atrasadas.length || resumo.proximas.length) {
    desenharTituloSecao(doc, 'Alertas de prazo');

    if (resumo.atrasadas.length) {
      doc.font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#A61B1B')
        .text('Demandas atrasadas');

      resumo.atrasadas.slice(0, 8).forEach((demanda) => {
        doc.font('Helvetica')
          .fontSize(9)
          .fillColor('#243B53')
          .text(`- ${demanda.titulo} | ${demanda.responsavel || '-'} | entrega ${formatarData(demanda.data_entrega)}`);
      });
    }

    if (resumo.proximas.length) {
      doc.moveDown(0.4);
      doc.font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#9C6500')
        .text('Demandas com entrega nos próximos 7 dias');

      resumo.proximas.slice(0, 8).forEach((demanda) => {
        doc.font('Helvetica')
          .fontSize(9)
          .fillColor('#243B53')
          .text(`- ${demanda.titulo} | ${demanda.responsavel || '-'} | entrega ${formatarData(demanda.data_entrega)}`);
      });
    }
  }

  STATUS_RELATORIO.forEach((status) => {
    const demandasStatus = resumo.porStatus[status] || [];
    desenharTituloSecao(
      doc,
      `${STATUS_LABEL[status]} (${demandasStatus.length})`,
      demandasStatus.length
        ? `Demandas classificadas em ${STATUS_LABEL[status]}, listadas em sequência.`
        : 'Nenhuma demanda registrada nesta etapa do fluxo.'
    );

    if (!demandasStatus.length) {
      doc.font('Helvetica-Oblique')
        .fontSize(9)
        .fillColor('#7A8699')
        .text('Sem itens para exibir.');
      doc.moveDown(0.4);
      return;
    }

    demandasStatus.forEach((demanda) => {
      desenharBlocoDemanda(doc, demanda);
    });

    doc.moveDown(0.3);
  });

  adicionarRodape(doc);
  doc.end();
}

function gerarRelatorioExcel(res, rows, responsaveisSelecionados = []) {
  const workbook = XLSX.utils.book_new();
  const tituloFiltro = responsaveisSelecionados.length
    ? responsaveisSelecionados.join(', ')
    : 'Todos';
  const dadosDemandas = rows.map((demanda) => ({
    Titulo: demanda.titulo,
    Descricao: demanda.descricao || '',
    Responsavel: demanda.responsavel || '',
    Prioridade: demanda.prioridade || '',
    Status: STATUS_LABEL[normalizarStatus(demanda.status)] || demanda.status || '',
    Tags: demanda.tags || '',
    Inicio: demanda.data_inicio ? formatarData(demanda.data_inicio) : '',
    Entrega: demanda.data_entrega ? formatarData(demanda.data_entrega) : '',
    TempoEstimado: demanda.tempo_estimado || ''
  }));
  const resumo = montarResumo(rows);
  const dadosResumo = STATUS_RELATORIO.map((status) => ({
    Status: STATUS_LABEL[status],
    Quantidade: (resumo.porStatus[status] || []).length
  }));

  dadosResumo.unshift(
    { Status: 'Total de demandas', Quantidade: resumo.total },
    { Status: 'Responsaveis filtrados', Quantidade: tituloFiltro }
  );

  const worksheetDemandas = XLSX.utils.json_to_sheet(dadosDemandas);
  const worksheetResumo = XLSX.utils.json_to_sheet(dadosResumo);

  worksheetDemandas['!cols'] = [
    { wch: 28 }, { wch: 45 }, { wch: 18 }, { wch: 14 }, { wch: 16 },
    { wch: 28 }, { wch: 14 }, { wch: 14 }, { wch: 16 }
  ];
  worksheetResumo['!cols'] = [{ wch: 24 }, { wch: 28 }];

  XLSX.utils.book_append_sheet(workbook, worksheetResumo, 'Resumo');
  XLSX.utils.book_append_sheet(workbook, worksheetDemandas, 'Demandas');

  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  const nomeArquivo = `kanban-demandas-${new Date().toISOString().slice(0, 10)}.xlsx`;

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}"`);
  res.send(buffer);
}

exports.getAll = (req, res) => {
  db.all('SELECT * FROM demandas ORDER BY status, ordem', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return res.json(rows);
  });
};

exports.getById = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM demandas WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Demanda não encontrada' });
    }
    return res.json(row);
  });
};

exports.create = (req, res) => {
  const {
    titulo,
    descricao,
    responsavel,
    prioridade,
    status,
    tags,
    data_inicio,
    data_entrega,
    tempo_estimado
  } = req.body;

  db.run(
    `INSERT INTO demandas (titulo, descricao, responsavel, prioridade, status, tags, data_inicio, data_entrega, tempo_estimado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [titulo, descricao, responsavel, prioridade || 'Media', status || 'Backlog', tags, data_inicio, data_entrega, tempo_estimado],
    function createCallback(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      return res.status(201).json({
        id: this.lastID,
        message: 'Demanda criada com sucesso'
      });
    }
  );
};

exports.update = (req, res) => {
  const { id } = req.params;
  const {
    titulo,
    descricao,
    responsavel,
    prioridade,
    status,
    tags,
    data_inicio,
    data_entrega,
    tempo_estimado
  } = req.body;

  db.run(
    `UPDATE demandas
     SET titulo = ?, descricao = ?, responsavel = ?, prioridade = ?, status = ?,
         tags = ?, data_inicio = ?, data_entrega = ?, tempo_estimado = ?
     WHERE id = ?`,
    [titulo, descricao, responsavel, prioridade, status, tags, data_inicio, data_entrega, tempo_estimado, id],
    function updateCallback(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Demanda não encontrada' });
      }
      return res.json({ message: 'Demanda atualizada com sucesso' });
    }
  );
};

exports.updateStatus = (req, res) => {
  const { id } = req.params;
  const { status, ordem } = req.body;

  db.run(
    'UPDATE demandas SET status = ?, ordem = ? WHERE id = ?',
    [status, ordem || 0, id],
    function updateStatusCallback(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Demanda não encontrada' });
      }
      return res.json({ message: 'Status atualizado com sucesso' });
    }
  );
};

exports.delete = (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM demandas WHERE id = ?', [id], function deleteCallback(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Demanda não encontrada' });
    }
    return res.json({ message: 'Demanda removida com sucesso' });
  });
};

exports.getStats = (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as total FROM demandas', [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    stats.total = row.total;

    db.all('SELECT status, COUNT(*) as count FROM demandas GROUP BY status', [], (err2, rows) => {
      if (err2) {
        return res.status(500).json({ error: err2.message });
      }

      stats.porStatus = {};
      rows.forEach((item) => {
        const statusNormalizado = normalizarStatus(item.status);
        stats.porStatus[item.status] = item.count;

        if (statusNormalizado !== item.status) {
          stats.porStatus[statusNormalizado] = item.count;
        }
      });

      db.all('SELECT responsavel, COUNT(*) as count FROM demandas GROUP BY responsavel', [], (err3, rows3) => {
        if (err3) {
          return res.status(500).json({ error: err3.message });
        }

        stats.porResponsavel = {};
        rows3.forEach((item) => {
          stats.porResponsavel[item.responsavel] = item.count;
        });

        return res.json(stats);
      });
    });
  });
};

exports.downloadRelatorioPdf = (req, res) => {
  const responsaveis = obterResponsaveisFiltro(req.query);
  const query = `
    SELECT *
    FROM demandas
    ${responsaveis.length ? `WHERE responsavel IN (${responsaveis.map(() => '?').join(', ')})` : ''}
    ORDER BY
      CASE
        WHEN status = 'Backlog' THEN 1
        WHEN status = 'A Fazer' THEN 2
        WHEN status = 'Em Progresso' THEN 3
        WHEN status IN ('Em Revisao', 'Em Revisão') THEN 4
        WHEN status IN ('Concluido', 'Concluído') THEN 5
        ELSE 6
      END,
      CASE
        WHEN prioridade = 'Alta' THEN 1
        WHEN prioridade = 'Media' THEN 2
        WHEN prioridade = 'Baixa' THEN 3
        ELSE 4
      END,
      ordem,
      data_entrega,
      titulo
  `;

  db.all(query, responsaveis, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return gerarRelatorioPdf(res, rows, responsaveis);
  });
};

exports.downloadRelatorioExcel = (req, res) => {
  const responsaveis = obterResponsaveisFiltro(req.query);
  const query = `
    SELECT *
    FROM demandas
    ${responsaveis.length ? `WHERE responsavel IN (${responsaveis.map(() => '?').join(', ')})` : ''}
    ORDER BY
      CASE
        WHEN status = 'Backlog' THEN 1
        WHEN status = 'A Fazer' THEN 2
        WHEN status = 'Em Progresso' THEN 3
        WHEN status IN ('Em Revisao', 'Em Revisão') THEN 4
        WHEN status IN ('Concluido', 'Concluído') THEN 5
        ELSE 6
      END,
      ordem,
      titulo
  `;

  db.all(query, responsaveis, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    return gerarRelatorioExcel(res, rows, responsaveis);
  });
};

exports.addComentario = (req, res) => {
  const { demanda_id, autor, comentario } = req.body;

  db.run(
    'INSERT INTO comentarios (demanda_id, autor, comentario) VALUES (?, ?, ?)',
    [demanda_id, autor, comentario],
    function addComentarioCallback(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      return res.status(201).json({ id: this.lastID, message: 'Comentário adicionado' });
    }
  );
};

exports.getComentarios = (req, res) => {
  const { demanda_id } = req.params;

  db.all(
    'SELECT * FROM comentarios WHERE demanda_id = ? ORDER BY created_at DESC',
    [demanda_id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      return res.json(rows);
    }
  );
};
