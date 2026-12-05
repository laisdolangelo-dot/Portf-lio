// Demonstrações independentes. Todos os registros abaixo são fictícios.
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const validDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const examples = {
  'fluxo-de-caixa': {
    inputHeaders: ['Vencimento', 'Lançamento', 'Previsto', 'Realizado'],
    input: [
      ['2030-01-03', 'Entrada de exemplo', 1500, 1400],
      ['2030-01-05', 'Pagamento A', -300, -320],
      ['2030-01-12', 'Pagamento B', -420, -390],
    ],
    outputHeaders: ['Vencimento', 'Lançamento', 'Saldo projetado', 'Saldo realizado', 'Diferença (realizado − projetado)'],
    run(scenario) {
      let projected = 0;
      let actual = 0;
      return [...this.input].sort(([a], [b]) => a.localeCompare(b)).map(([date, label, plan, paid]) => {
        projected += scenario === 'Conservador' && plan > 0 ? plan * 0.85 : plan;
        actual += paid;
        return [date, label, money.format(projected), money.format(actual), money.format(actual - projected)];
      });
    },
  },
  'documentos-financeiros': {
    inputHeaders: ['Mensagem', 'Assunto', 'Data', 'Valor'],
    input: [
      ['M-01', 'Comprovante de exemplo', '2030-01-05', 125],
      ['M-02', 'Documento de cobrança de exemplo', '2030-01-32', 270],
      ['M-03', 'Comunicado de exemplo', '2030-01-12', 0],
    ],
    outputHeaders: ['Mensagem', 'Categoria', 'Triagem'],
    run() {
      return this.input.map(([id, subject, date, amount]) => {
        const category = subject.includes('Comprovante') ? 'Comprovante'
          : subject.includes('cobrança') ? 'Cobrança' : 'Comunicado';
        if (category === 'Comunicado') return [id, category, 'Fora da triagem financeira'];
        const issues = [!validDate(date) && 'data inválida', amount <= 0 && 'valor inválido'].filter(Boolean);
        return [id, category, issues.length ? issues.join(', ') : 'Aguardando confirmação'];
      });
    },
  },
  'documentos-cobranca': {
    inputHeaders: ['Documento esperado', 'Anexos recebidos'],
    input: [['CB-01', 2], ['CB-02', 0], ['CB-03', 1]],
    outputHeaders: ['Documento', 'Situação', 'Duplicados'],
    run() {
      return this.input.map(([id, count]) => [id, count ? 'Novo' : 'Ausente', Math.max(0, count - 1)]);
    },
  },
  'validacao-xml': {
    inputHeaders: ['Arquivo fictício', 'Conteúdo XML'],
    input: [
      ['exemplo-a.xml', '<registro><id>A</id><data>2030-01-08</data></registro>'],
      ['exemplo-b.xml', '<registro><id>B</id></registro>'],
      ['exemplo-c.xml', '<registro>'],
    ],
    outputHeaders: ['Arquivo', 'Validação'],
    run(_option, parseXml) {
      return this.input.map(([file, xml]) => {
        const doc = parseXml(xml);
        if (doc.querySelector('parsererror')) return [file, 'XML malformado'];
        const root = doc.documentElement;
        const id = root.querySelector('id')?.textContent.trim();
        const date = root.querySelector('data')?.textContent.trim() ?? '';
        return [file, id && validDate(date) ? 'Válido no exemplo' : 'Identificador ou data inválida'];
      });
    },
  },
  'conferencia-de-arquivos': {
    inputHeaders: ['Linha', 'Referência', 'Data'],
    input: [['1', 'REF-A', '2030-02-10'], ['2', '', '2030-02-14'], ['3', 'REF-C', '2030-02-30']],
    outputHeaders: ['Linha', 'Conferência'],
    run() {
      return this.input.map(([line, ref, date]) => {
        const issues = [!ref && 'Referência ausente', !validDate(date) && 'Data inválida'].filter(Boolean);
        return [line, issues.length ? issues.join(', ') : 'Pronta para lote'];
      });
    },
  },
  'comparador-de-bases': {
    inputHeaders: ['Versão', 'Código', 'Categoria'],
    input: [['Anterior', 'A', 'Grupo 1'], ['Anterior', 'B', 'Grupo 2'], ['Atual', 'A', 'Grupo 2'], ['Atual', 'C', 'Grupo 1']],
    outputHeaders: ['Código', 'Anterior', 'Atual', 'Situação'],
    run() {
      const version = (name) => new Map(this.input.filter(([source]) => source === name).map(([, id, value]) => [id, value]));
      const previous = version('Anterior');
      const current = version('Atual');
      return [...new Set([...previous.keys(), ...current.keys()])].sort().map((id) => {
        const before = previous.get(id);
        const after = current.get(id);
        const status = !previous.has(id) ? 'Inclusão' : !current.has(id) ? 'Exclusão'
          : before === after ? 'Sem alteração' : 'Alteração';
        return [id, before ?? '—', after ?? '—', status];
      });
    },
  },
  'painel-de-operacoes': {
    inputHeaders: ['Processo', 'Etapa', 'Pendência'],
    input: [['OP-A', 'Triagem', 'Conferir anexo'], ['OP-B', 'Conferência', 'Aguardar confirmação'], ['OP-C', 'Concluído', 'Nenhuma']],
    outputHeaders: ['Processo', 'Etapa', 'Pendência'],
    run(stage) {
      return this.input.filter(([, step]) => stage === 'Todas' || step === stage);
    },
  },
  'solicitacoes-e-relatorios': {
    inputHeaders: ['Registro', 'Período', 'Categoria', 'Situação'],
    input: [
      ['SOL-A', 'Janeiro', 'Conferência', 'Pendente'],
      ['SOL-A', 'Janeiro', 'Conferência', 'Pendente'],
      ['SOL-B', 'Janeiro', 'Conferência', 'Concluída'],
      ['SOL-C', 'Fevereiro', 'Cadastro', 'Pendente'],
    ],
    outputHeaders: ['Categoria', 'Registros únicos', 'Pendências'],
    run(period) {
      const unique = new Map(this.input.map((row) => [row[0], row]));
      const groups = new Map();
      for (const [, month, category, status] of unique.values()) {
        if (period !== 'Todos' && month !== period) continue;
        const totals = groups.get(category) ?? { records: 0, open: 0 };
        totals.records++;
        if (status === 'Pendente') totals.open++;
        groups.set(category, totals);
      }
      return [...groups].map(([category, { records, open }]) => [category, records, open]);
    },
  },
};
