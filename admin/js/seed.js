// Dados FICTÍCIOS, usados só no modo demonstração (sem Firebase configurado).
const d = (offsetDays) => { const t = new Date(); t.setDate(t.getDate() + offsetDays); return t.toISOString().slice(0, 10); };
const monthDay = (monthsAgo, day) => { const t = new Date(); t.setDate(1); t.setMonth(t.getMonth() - monthsAgo); t.setDate(day); return t.toISOString().slice(0, 10); };

export function seed() {
  const now = new Date().toISOString();
  const c = (id, nome, empresa, ramo, cidade, origem, status, tags, criadoDias) =>
    ({ id, nome, empresa, ramo, cidade, origem, status, tags, whatsapp: "(00) 00000-0000", email: "", doc: "", obs: "Cliente fictício do modo demonstração.", criadoEm: d(-criadoDias) + "T12:00:00.000Z", atualizadoEm: now });
  const clientes = [
    c("c1", "Marina Exemplo", "Clínica Exemplo", "Saúde", "Campinas, SP", "Instagram", "ativo", ["VIP"], 200),
    c("c2", "Rafael Fictício", "Barbearia Modelo", "Beleza", "São Paulo, SP", "Indicação", "ativo", [], 150),
    c("c3", "Ana Demonstração", "Doceria Teste", "Alimentação", "Curitiba, PR", "Site", "ativo", [], 90),
    c("c4", "Paulo Amostra", "Oficina Amostra", "Automotivo", "Belo Horizonte, MG", "WhatsApp", "inativo", [], 320),
    c("c5", "Luiza Protótipo", "Studio Protótipo", "Beleza", "Recife, PE", "Instagram", "negociacao", ["Prioridade"], 5)
  ];
  const s = (id, clienteId, frente, titulo, status, inicio, entrega, valorImplantacao, mensalidade, ferramentas) =>
    ({ id, clienteId, frente, titulo, status, inicio, entrega, valorImplantacao, mensalidade, diaVencimento: 10, ferramentas, descricao: "", links: "", criadoEm: inicio + "T12:00:00.000Z", atualizadoEm: now });
  const servicos = [
    s("s1", "c1", "atendimento", "Agente de WhatsApp para agendamentos", "manutencao", monthDay(6, 5), monthDay(5, 20), 1500, 297, "WhatsApp Business API, n8n, IA"),
    s("s2", "c1", "site", "Site institucional + logo", "entregue", monthDay(7, 1), monthDay(6, 25), 900, 0, "HTML, Firebase Hosting"),
    s("s3", "c2", "tarefas", "Lembretes automáticos de horário", "manutencao", monthDay(4, 2), monthDay(4, 15), 600, 149, "n8n, Google Agenda"),
    s("s4", "c3", "site", "Site com cardápio e pedidos pelo WhatsApp", "andamento", monthDay(0, 1), "", 800, 0, "HTML, Firebase Hosting"),
    s("s5", "c4", "logo", "Logo avulso", "entregue", monthDay(10, 3), monthDay(10, 12), 350, 0, "Figma"),
    s("s6", "c5", "sistema", "Sistema de controle de clientes", "proposta", d(-3), "", 2500, 199, "Firebase")
  ];
  const cobrancas = [];
  const cb = (clienteId, servicoId, tipo, descricao, valor, vencimento, pagoEm, forma) =>
    cobrancas.push({ id: "b" + (cobrancas.length + 1), clienteId, servicoId, tipo, descricao, valor, vencimento, pagoEm, forma, status: pagoEm ? "paga" : "aberta", criadoEm: vencimento + "T12:00:00.000Z", atualizadoEm: now });
  cb("c1", "s2", "implantacao", "Site institucional + logo", 900, monthDay(7, 10), monthDay(7, 9), "pix");
  cb("c1", "s1", "implantacao", "Agente de WhatsApp", 1500, monthDay(6, 10), monthDay(6, 10), "pix");
  for (let m = 5; m >= 0; m--) cb("c1", "s1", "mensalidade", "Mensalidade agente WhatsApp", 297, monthDay(m, 10), m === 0 ? "" : monthDay(m, 10 + (m % 3)), "pix");
  cb("c2", "s3", "implantacao", "Lembretes automáticos", 600, monthDay(4, 10), monthDay(4, 12), "cartao");
  for (let m = 3; m >= 0; m--) cb("c2", "s3", "mensalidade", "Mensalidade lembretes", 149, monthDay(m, 10), m <= 1 ? "" : monthDay(m, 11), "boleto");
  cb("c3", "s4", "implantacao", "Site (entrada 50%)", 400, monthDay(0, 3), monthDay(0, 3), "pix");
  cb("c3", "s4", "implantacao", "Site (restante 50%)", 400, d(12), "", "pix");
  cb("c4", "s5", "avulso", "Logo avulso", 350, monthDay(10, 12), monthDay(10, 12), "pix");
  const historico = [
    { id: "h1", clienteId: "c1", data: d(-30), tipo: "nota", texto: "Pediu para incluir lembrete de retorno no agente.", criadoEm: now, atualizadoEm: now },
    { id: "h2", clienteId: "c5", data: d(-3), tipo: "nota", texto: "Reunião de diagnóstico feita. Enviar proposta até sexta.", criadoEm: now, atualizadoEm: now }
  ];
  return { clientes, servicos, cobrancas, historico };
}
