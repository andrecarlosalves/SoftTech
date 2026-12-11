// Painel SoftTech: telas e regras de negócio.
import { DEMO } from "./config.js";
import * as S from "./store.js";

/* =================== constantes =================== */
const FRENTES = { site: "Site e Logo", atendimento: "Atendimento com IA", tarefas: "Tarefas automáticas", sistema: "Sistema próprio", logo: "Logo avulso" };
const ST_CLI = { negociacao: "Em negociação", ativo: "Ativo", inativo: "Ex-cliente" };
const ST_SERV = { proposta: "Proposta", andamento: "Em andamento", entregue: "Entregue", manutencao: "Em manutenção", cancelado: "Cancelado" };
const TIPO_COB = { implantacao: "Implantação", mensalidade: "Mensalidade", avulso: "Avulso" };
const FORMAS = { pix: "Pix", boleto: "Boleto", cartao: "Cartão", transferencia: "Transferência", dinheiro: "Dinheiro" };
const ORIGENS = ["Instagram", "Facebook", "Site", "WhatsApp", "Google", "Indicação", "Outro"];
const ST_COB = { aberta: "Aberta", atrasada: "Atrasada", paga: "Paga", cancelada: "Cancelada" };
const RECORRENTE = ["manutencao", "entregue"]; // serviços cuja mensalidade está valendo
const PERIODS = { mes: "Este mês", mesPassado: "Mês passado", tri: "Últimos 3 meses", ano: "Este ano", anoPassado: "Ano passado", tudo: "Desde o início", custom: "Escolher datas" };

/* =================== utilidades =================== */
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = n => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const brlShort = n => { n = Number(n) || 0; return n >= 1000 ? "R$ " + (n / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil" : brl(n); };
const iso = dt => { const z = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
const today = () => iso(new Date());
const fdate = s => s ? s.slice(0, 10).split("-").reverse().join("/") : "—";
const monthName = (y, m) => new Date(y, m, 1).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
const cliente = id => S.db.clientes.find(c => c.id === id);
const servico = id => S.db.servicos.find(s => s.id === id);
const cliName = id => { const c = cliente(id); return c ? (c.empresa || c.nome) : "Cliente removido"; };
const cobStatus = c => c.status === "paga" || c.pagoEm ? "paga" : c.status === "cancelada" ? "cancelada" : (c.vencimento < today() ? "atrasada" : "aberta");
const pct = (a, b) => b ? Math.round((a - b) / b * 100) : null;
const debounce = (fn, ms = 150) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const waLink = (phone, text) => { let d = String(phone || "").replace(/\D/g, ""); if (d && d.length <= 11) d = "55" + d; return d ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : ""; };

/* ---------- Pix (BR Code estático, padrão do Banco Central) ---------- */
const pixCfg = () => S.db.config.find(x => x.id === "pix" && x.chave);
const plain = (t, n) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 .,-]/g, "").trim().toUpperCase().slice(0, n);
function crc16(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) { crc ^= str.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1; crc &= 0xFFFF; }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
function pixPayload({ chave, nome, cidade }, valor, txid) {
  const f = (id, v) => id + String(v.length).padStart(2, "0") + v;
  const tx = String(txid || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const body = f("00", "01") + f("26", f("00", "br.gov.bcb.pix") + f("01", chave.trim())) + f("52", "0000") + f("53", "986") +
    (Number(valor) > 0 ? f("54", Number(valor).toFixed(2)) : "") + f("58", "BR") + f("59", plain(nome, 25) || "SOFTTECH") + f("60", plain(cidade, 15) || "SAO PAULO") + f("62", f("05", tx)) + "6304";
  return body + crc16(body);
}
function qrSvg(text) {
  if (typeof qrcode !== "function") return "";
  const q = qrcode(0, "M"); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
}

const ICON = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.6"/>',
  box: '<path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>',
  money: '<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="3"/><path d="M6 10v5M18 10v5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  wa: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.3-1.3-2-1-1 .8a4 4 0 0 1-2.3-2.3l.8-1-1-2z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  out: '<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  pix: '<path d="M12 2.5l4 4-4 4-4-4zM12 13.5l4 4-4 4-4-4zM2.5 12l4-4 4 4-4 4zM13.5 12l4-4 4 4-4 4z"/>'
};
const ic = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

/* =================== estado =================== */
const state = JSON.parse(sessionStorage.getItem("st-admin-ui") || "null") || { period: "mes", from: "", to: "" };
const persistUi = () => sessionStorage.setItem("st-admin-ui", JSON.stringify(state));

function rangeFor(p = state.period) {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth();
  switch (p) {
    case "mes": return [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))];
    case "mesPassado": return [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))];
    case "tri": return [iso(new Date(y, m - 2, 1)), iso(new Date(y, m + 1, 0))];
    case "ano": return [iso(new Date(y, 0, 1)), iso(new Date(y, 11, 31))];
    case "anoPassado": return [iso(new Date(y - 1, 0, 1)), iso(new Date(y - 1, 11, 31))];
    case "custom": return [state.from || iso(new Date(y, m, 1)), state.to || today()];
    default: return ["0000-01-01", "9999-12-31"];
  }
}
function prevRange([a, b]) {
  if (a === "0000-01-01") return null;
  const A = new Date(a + "T00:00"), B = new Date(b + "T00:00");
  // períodos que são meses inteiros: compara com o mesmo número de meses antes
  if (A.getDate() === 1 && new Date(B.getFullYear(), B.getMonth(), B.getDate() + 1).getDate() === 1) {
    const months = (B.getFullYear() - A.getFullYear()) * 12 + B.getMonth() - A.getMonth() + 1;
    return [iso(new Date(A.getFullYear(), A.getMonth() - months, 1)), iso(new Date(A.getFullYear(), A.getMonth(), 0))];
  }
  const days = Math.round((B - A) / 864e5) + 1;
  return [iso(new Date(A.getTime() - days * 864e5)), iso(new Date(A.getTime() - 864e5))];
}
const inR = (d, [a, b]) => d && d.slice(0, 10) >= a && d.slice(0, 10) <= b;
const received = r => S.live("cobrancas").filter(c => cobStatus(c) === "paga" && inR(c.pagoEm, r)).reduce((s, c) => s + Number(c.valor || 0), 0);
const mrr = () => S.live("servicos").filter(s => RECORRENTE.includes(s.status) && Number(s.mensalidade) > 0).reduce((t, s) => t + Number(s.mensalidade), 0);

function periodBar() {
  const opts = Object.entries(PERIODS).map(([k, v]) => `<option value="${k}" ${state.period === k ? "selected" : ""}>${v}</option>`).join("");
  const [a, b] = rangeFor();
  return `<div class="period">
    <label class="sel"><span class="sr">Período</span><select data-act="period">${opts}</select></label>
    ${state.period === "custom" ? `<input type="date" data-act="from" value="${a}" aria-label="De"><span class="muted">até</span><input type="date" data-act="to" value="${b}" aria-label="Até">` : `<span class="muted small">${a === "0000-01-01" ? "todos os lançamentos" : fdate(a) + " a " + fdate(b)}</span>`}
  </div>`;
}

/* =================== histórico automático =================== */
async function log(clienteId, texto, tipo = "auto") {
  if (!clienteId) return;
  await S.save("historico", { clienteId, data: today(), tipo, texto });
}

/* =================== formulários =================== */
const F = {
  cliente: () => [
    { k: "nome", label: "Nome do contato", req: true },
    { k: "empresa", label: "Empresa / negócio" },
    { k: "whatsapp", label: "WhatsApp", type: "tel", ph: "(11) 99999-9999" },
    { k: "email", label: "E-mail", type: "email" },
    { k: "doc", label: "CPF ou CNPJ", ph: "Opcional" },
    { k: "ramo", label: "Ramo", ph: "Ex.: Saúde, Beleza, Alimentação" },
    { k: "cidade", label: "Cidade / UF" },
    { k: "origem", label: "Como chegou", type: "select", options: Object.fromEntries(ORIGENS.map(o => [o, o])) },
    { k: "status", label: "Situação", type: "select", options: ST_CLI, def: "negociacao" },
    { k: "tags", label: "Etiquetas", type: "tags", ph: "Separadas por vírgula. Ex.: VIP, Prioridade" },
    { k: "obs", label: "Observações", type: "textarea", wide: true }
  ],
  servico: (clienteId) => [
    { k: "clienteId", label: "Cliente", type: "select", options: Object.fromEntries(S.live("clientes").map(c => [c.id, c.empresa || c.nome])), req: true, def: clienteId },
    { k: "frente", label: "Frente", type: "select", options: FRENTES, req: true },
    { k: "titulo", label: "O que foi contratado", req: true, wide: true, ph: "Ex.: Agente de WhatsApp para agendamentos" },
    { k: "status", label: "Situação", type: "select", options: ST_SERV, def: "proposta" },
    { k: "inicio", label: "Início", type: "date", def: today() },
    { k: "entrega", label: "Entrega", type: "date" },
    { k: "valorImplantacao", label: "Valor de implantação (R$)", type: "money" },
    { k: "mensalidade", label: "Mensalidade (R$)", type: "money" },
    { k: "diaVencimento", label: "Dia de vencimento da mensalidade", type: "number", min: 1, max: 28, def: 10 },
    { k: "ferramentas", label: "Ferramentas usadas", ph: "Ex.: n8n, WhatsApp API, Firebase", wide: true },
    { k: "descricao", label: "Descrição / aplicações feitas", type: "textarea", wide: true },
    { k: "links", label: "Links (site, fluxos, pasta)", type: "textarea", wide: true, ph: "Um por linha" }
  ],
  cobranca: (clienteId, servicoId) => [
    { k: "clienteId", label: "Cliente", type: "select", options: Object.fromEntries(S.live("clientes").map(c => [c.id, c.empresa || c.nome])), req: true, def: clienteId },
    { k: "servicoId", label: "Serviço", type: "select", options: { "": "Nenhum", ...Object.fromEntries(S.live("servicos").map(s => [s.id, `${cliName(s.clienteId)} · ${s.titulo}`])) }, def: servicoId || "" },
    { k: "tipo", label: "Tipo", type: "select", options: TIPO_COB, def: "implantacao" },
    { k: "descricao", label: "Descrição", req: true },
    { k: "valor", label: "Valor (R$)", type: "money", req: true },
    { k: "vencimento", label: "Vencimento", type: "date", req: true, def: today() },
    { k: "forma", label: "Forma de pagamento", type: "select", options: FORMAS, def: "pix" },
    { k: "pagoEm", label: "Pago em", type: "date", hint: "Deixe vazio se ainda não foi pago" },
    { k: "status", label: "Cancelada?", type: "select", options: { "": "Não", cancelada: "Sim, cancelada" } }
  ],
  nota: (clienteId) => [
    { k: "clienteId", type: "hidden", def: clienteId },
    { k: "data", label: "Data", type: "date", def: today() },
    { k: "texto", label: "Anotação", type: "textarea", req: true, wide: true }
  ]
};

function fieldHtml(f, v) {
  if (f.type === "hidden") return `<input type="hidden" name="${f.k}" value="${esc(v)}">`;
  const id = "f_" + f.k, req = f.req ? "required" : "", ph = f.ph ? `placeholder="${esc(f.ph)}"` : "";
  let input;
  if (f.type === "select") input = `<select id="${id}" name="${f.k}" ${req}>${f.req && !v ? '<option value="">Escolha…</option>' : ""}${Object.entries(f.options).map(([k, t]) => `<option value="${esc(k)}" ${String(v ?? "") === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  else if (f.type === "textarea") input = `<textarea id="${id}" name="${f.k}" rows="3" ${req} ${ph}>${esc(v)}</textarea>`;
  else if (f.type === "tags") input = `<input id="${id}" name="${f.k}" value="${esc((v || []).join(", "))}" ${ph}>`;
  else if (f.type === "money") input = `<input id="${id}" name="${f.k}" type="number" step="0.01" min="0" inputmode="decimal" value="${v ?? ""}" ${req} ${ph}>`;
  else input = `<input id="${id}" name="${f.k}" type="${f.type || "text"}" ${f.min ? `min="${f.min}"` : ""} ${f.max ? `max="${f.max}"` : ""} value="${esc(v)}" ${req} ${ph}>`;
  return `<label class="fld ${f.wide ? "wide" : ""}" for="${id}"><span>${esc(f.label)}${f.req ? " *" : ""}</span>${input}${f.hint ? `<small>${esc(f.hint)}</small>` : ""}</label>`;
}

function openForm({ title, fields, data = {}, onSave, danger }) {
  const dlg = $("#modal");
  dlg.innerHTML = `<form method="dialog" class="mform">
    <header><h2>${esc(title)}</h2><button type="button" class="ibtn" data-close aria-label="Fechar">×</button></header>
    <div class="grid">${fields.map(f => fieldHtml(f, data[f.k] ?? f.def)).join("")}</div>
    <footer>${danger ? `<button type="button" class="btn ghost danger" data-danger>${ic("trash")} ${esc(danger.label)}</button>` : ""}<span class="sp"></span>
      <button type="button" class="btn ghost" data-close>Cancelar</button><button class="btn primary" type="submit">Salvar</button></footer>
  </form>`;
  dlg.showModal();
  const form = $("form", dlg);
  dlg.querySelectorAll("[data-close]").forEach(b => b.onclick = () => dlg.close());
  if (danger) $("[data-danger]", dlg).onclick = async () => { if (await ask(danger.confirm, danger.label)) { await danger.run(); dlg.close(); render(); } };
  form.onsubmit = async e => {
    e.preventDefault();
    const out = { ...data };
    for (const f of fields) {
      const raw = form.elements[f.k]?.value ?? "";
      out[f.k] = f.type === "money" || f.type === "number" ? (raw === "" ? 0 : Number(raw)) : f.type === "tags" ? raw.split(",").map(t => t.trim()).filter(Boolean) : raw.trim();
    }
    const btn = $("button[type=submit]", form); btn.disabled = true; btn.textContent = "Salvando…";
    try { await onSave(out); dlg.close(); render(); toast("Salvo"); }
    catch (err) { console.error(err); btn.disabled = false; btn.textContent = "Salvar"; toast("Não foi possível salvar. Confira a conexão.", true); }
  };
  setTimeout(() => form.querySelector("input:not([type=hidden]),select,textarea")?.focus(), 30);
}

async function saveCliente(d) {
  const isNew = !d.id; const r = await S.save("clientes", d);
  if (isNew) await log(r.id, "Cliente cadastrado");
  return r;
}
async function saveServico(d) {
  const old = d.id ? servico(d.id) : null; const r = await S.save("servicos", d);
  if (!old) await log(r.clienteId, `Novo serviço: ${r.titulo} (${FRENTES[r.frente] || ""})`);
  else if (old.status !== r.status) await log(r.clienteId, `${r.titulo}: ${ST_SERV[old.status]} → ${ST_SERV[r.status]}`);
  return r;
}
async function saveCobranca(d) {
  if (d.pagoEm) d.status = "paga"; else if (d.status !== "cancelada") d.status = "aberta";
  const old = d.id ? S.db.cobrancas.find(c => c.id === d.id) : null; const r = await S.save("cobrancas", d);
  if (!old) await log(r.clienteId, `Cobrança criada: ${r.descricao}, ${brl(r.valor)}, vence ${fdate(r.vencimento)}`);
  if (r.pagoEm && !old?.pagoEm) await log(r.clienteId, `Pagamento recebido: ${r.descricao}, ${brl(r.valor)}`);
  return r;
}
async function markPaid(id) {
  const c = S.db.cobrancas.find(x => x.id === id);
  await saveCobranca({ ...c, pagoEm: today() }); render(); toast("Marcado como pago");
}

/* =================== mensalidades =================== */
function pendingMonthly(y, m) {
  const ym = `${y}-${String(m + 1).padStart(2, "0")}`;
  return S.live("servicos").filter(s => RECORRENTE.includes(s.status) && Number(s.mensalidade) > 0 && cliente(s.clienteId)?.status !== "inativo" && (s.inicio || "") <= `${ym}-31`)
    .filter(s => !S.db.cobrancas.some(c => c.servicoId === s.id && c.tipo === "mensalidade" && (c.vencimento || "").startsWith(ym)))
    .map(s => ({ s, venc: `${ym}-${String(Math.min(Number(s.diaVencimento) || 10, 28)).padStart(2, "0")}` }));
}
async function generateMonthly(auto = false) {
  const n = new Date(), list = pendingMonthly(n.getFullYear(), n.getMonth());
  if (auto && !list.length) return;
  for (const { s, venc } of list) await saveCobranca({ clienteId: s.clienteId, servicoId: s.id, tipo: "mensalidade", descricao: `Mensalidade ${monthName(n.getFullYear(), n.getMonth())}/${n.getFullYear()} · ${s.titulo}`, valor: Number(s.mensalidade), vencimento: venc, forma: "pix", pagoEm: "", status: "aberta" });
  render(); toast(auto ? `${list.length} mensalidade(s) de ${monthName(n.getFullYear(), n.getMonth())} geradas automaticamente` : `${list.length} mensalidade(s) gerada(s)`);
}

/* =================== previsão =================== */
// Próximos 6 meses: o que já está lançado (cobranças em aberto) + mensalidades que ainda vão ser geradas
function forecast() {
  const n = new Date(), t = today();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(n.getFullYear(), n.getMonth() + i, 1), ym = iso(d).slice(0, 7);
    const lanc = S.live("cobrancas").filter(c => cobStatus(c) === "aberta" && (c.vencimento || "").startsWith(ym) && c.vencimento >= t).reduce((s, c) => s + Number(c.valor), 0);
    const prev = i === 0 ? 0 : pendingMonthly(d.getFullYear(), d.getMonth()).reduce((s, x) => s + Number(x.s.mensalidade), 0);
    return { label: monthName(d.getFullYear(), d.getMonth()), a: lanc, b: prev };
  });
}
function stackChart(series) {
  const W = 640, H = 200, pad = 40, max = Math.max(1, ...series.map(s => s.a + s.b)), bw = (W - pad) / series.length, sc = v => (H - 30) * v / max;
  return `<svg viewBox="0 0 ${W} ${H + 24}" class="chart" role="img" aria-label="Previsão de recebimentos nos próximos 6 meses">
    ${series.map((s, i) => { const x = pad + i * bw + bw * .2, w = bw * .6, ha = sc(s.a), hb = sc(s.b), tot = s.a + s.b;
      return `<g><title>${s.label}: ${brl(s.a)} lançado + ${brl(s.b)} de mensalidades previstas</title>
      <rect x="${x}" y="${H - ha}" width="${w}" height="${ha}" class="bar cur"/><rect x="${x}" y="${H - ha - hb}" width="${w}" height="${hb}" class="bar prev"/>
      ${tot ? `<text x="${x + w / 2}" y="${H - ha - hb - 8}" class="ax c v">${axis(tot)}</text>` : ""}<text x="${x + w / 2}" y="${H + 18}" class="ax c">${s.label}</text></g>`; }).join("")}
    <line x1="${pad}" x2="${W}" y1="${H}" y2="${H}" class="base"/></svg>
    <div class="legend"><span><i class="cur"></i>Cobranças já lançadas</span><span><i class="prev"></i>Mensalidades previstas</span></div>`;
}

/* =================== componentes =================== */
const badge = (txt, tone = "") => `<span class="badge ${tone}">${esc(txt)}</span>`;
const cobBadge = c => { const s = cobStatus(c); return badge(ST_COB[s], { paga: "ok", atrasada: "bad", aberta: "warn", cancelada: "" }[s]); };
const cliBadge = c => badge(ST_CLI[c.status] || "—", { ativo: "ok", negociacao: "info", inativo: "" }[c.status]);
const servBadge = s => badge(ST_SERV[s.status] || "—", { andamento: "info", manutencao: "ok", entregue: "ok", proposta: "warn", cancelado: "" }[s.status]);
const empty = (txt, btn = "") => `<div class="empty"><p>${txt}</p>${btn}</div>`;

function kpi(label, value, sub = "", tone = "") {
  return `<div class="kpi ${tone}"><span class="lbl">${label}</span><strong>${value}</strong>${sub ? `<span class="sub">${sub}</span>` : ""}</div>`;
}
function delta(cur, prev) {
  const p = pct(cur, prev);
  if (p === null) return prev === 0 && cur > 0 ? '<span class="up">novo</span> vs. período anterior' : "";
  return `<span class="${p >= 0 ? "up" : "down"}">${p >= 0 ? "▲" : "▼"} ${Math.abs(p)}%</span> vs. período anterior (${brlShort(prev)})`;
}

function cobMsg(c) {
  const cl = cliente(c.clienteId), pix = pixCfg();
  return `Olá, ${cl?.nome?.split(" ")[0] || ""}! Tudo bem? Passando para lembrar da cobrança "${c.descricao}" no valor de ${brl(c.valor)}, com vencimento em ${fdate(c.vencimento)}.` +
    (pix ? `\n\nPara pagar com Pix, copie o código abaixo e cole no app do seu banco, em "Pix copia e cola":\n\n${pixPayload(pix, c.valor, c.id)}` : "") +
    `\n\nQualquer dúvida, estou à disposição.\nSoftTech • Soluções em IA`;
}

function cobTable(list, { showCli = true } = {}) {
  if (!list.length) return empty("Nenhuma cobrança aqui.");
  return `<div class="tbl"><table><thead><tr>${showCli ? "<th>Cliente</th>" : ""}<th>Descrição</th><th>Vencimento</th><th>Pago em</th><th class="r">Valor</th><th>Situação</th><th></th></tr></thead><tbody>
  ${list.map(c => {
    const st = cobStatus(c), cl = cliente(c.clienteId);
    const msg = cobMsg(c);
    const wa = (st === "aberta" || st === "atrasada") ? waLink(cl?.whatsapp, msg) : "";
    return `<tr>${showCli ? `<td><a href="#/cliente/${c.clienteId}">${esc(cliName(c.clienteId))}</a></td>` : ""}
      <td><span class="t">${esc(c.descricao)}</span><span class="muted small">${esc(TIPO_COB[c.tipo] || "")}${c.forma ? " · " + esc(FORMAS[c.forma] || c.forma) : ""}</span></td>
      <td>${fdate(c.vencimento)}</td><td>${fdate(c.pagoEm)}</td><td class="r num">${brl(c.valor)}</td><td>${cobBadge(c)}</td>
      <td class="acts">${st === "aberta" || st === "atrasada" ? `<button class="ibtn sm" data-act="pay" data-id="${c.id}" title="Marcar como pago" aria-label="Marcar como pago">${ic("check")}</button>` : ""}
        ${st === "aberta" || st === "atrasada" ? `<button class="ibtn sm" data-act="pix" data-id="${c.id}" title="Pix (QR Code e copia e cola)" aria-label="Pix">${ic("pix")}</button>` : ""}
        ${wa ? `<a class="ibtn sm" href="${wa}" target="_blank" rel="noopener" title="Cobrar pelo WhatsApp" aria-label="Cobrar pelo WhatsApp">${ic("wa")}</a>` : ""}
        <button class="ibtn sm" data-act="editCob" data-id="${c.id}" title="Editar" aria-label="Editar">${ic("edit")}</button></td></tr>`;
  }).join("")}</tbody></table></div>`;
}

const axis = v => v >= 1000 ? (v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil" : Math.round(v).toLocaleString("pt-BR");
function barsChart(series) {
  const W = 640, H = 220, pad = 28, max = Math.max(1, ...series.map(s => s.v)), bw = (W - pad) / series.length;
  return `<svg viewBox="0 0 ${W} ${H + 24}" class="chart" role="img" aria-label="Recebido por mês nos últimos 12 meses">
    ${[0.5, 1].map(f => `<line x1="${pad}" x2="${W}" y1="${H - (H - 20) * f}" y2="${H - (H - 20) * f}" class="grid"/><text x="0" y="${H - (H - 20) * f + 4}" class="ax">${axis(max * f)}</text>`).join("")}
    ${series.map((s, i) => { const h = (H - 20) * s.v / max, x = pad + i * bw + bw * .18; return `<g><title>${s.label}: ${brl(s.v)}</title><rect x="${x}" y="${H - h}" width="${bw * .64}" height="${Math.max(h, s.v ? 2 : 0)}" rx="4" class="${s.cur ? "bar cur" : "bar"}"/><text x="${x + bw * .32}" y="${H + 18}" class="ax c">${s.label}</text></g>`; }).join("")}
    <line x1="${pad}" x2="${W}" y1="${H}" y2="${H}" class="base"/></svg>`;
}

/* =================== telas =================== */
const V = {};

V.inicio = () => {
  const r = rangeFor(), pr = prevRange(r), rec = received(r), prev = pr ? received(pr) : null;
  const cobs = S.live("cobrancas"), t = today();
  const late = cobs.filter(c => cobStatus(c) === "atrasada");
  const open = cobs.filter(c => cobStatus(c) === "aberta" && inR(c.vencimento, r));
  const y = new Date().getFullYear();
  const ativos = S.live("clientes").filter(c => c.status === "ativo").length;
  const n = new Date();
  const series = Array.from({ length: 12 }, (_, i) => { const d = new Date(n.getFullYear(), n.getMonth() - 11 + i, 1); const a = iso(d), b = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); return { label: monthName(d.getFullYear(), d.getMonth()), v: received([a, b]), cur: i === 11 }; });
  const porFrente = Object.entries(FRENTES).map(([k, name]) => ({ name, v: cobs.filter(c => cobStatus(c) === "paga" && inR(c.pagoEm, r) && servico(c.servicoId)?.frente === k).reduce((s, c) => s + Number(c.valor), 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  const maxF = Math.max(1, ...porFrente.map(x => x.v));
  const soon = cobs.filter(c => cobStatus(c) === "aberta" && c.vencimento >= t && c.vencimento <= iso(new Date(Date.now() + 15 * 864e5))).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  const fc = forecast(), fcTot = fc.reduce((t, x) => t + x.a + x.b, 0);
  const top = Object.values(cobs.filter(c => cobStatus(c) === "paga" && inR(c.pagoEm, r)).reduce((acc, c) => { (acc[c.clienteId] ||= { id: c.clienteId, v: 0 }).v += Number(c.valor); return acc; }, {})).sort((a, b) => b.v - a.v).slice(0, 5);
  const andamento = S.live("servicos").filter(s => s.status === "andamento" || s.status === "proposta");

  return `<div class="head"><div><h1>Olá${S.currentUser()?.displayName && !DEMO ? ", " + esc(S.currentUser().displayName.split(" ")[0]) : ""}</h1><p class="muted">${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p></div>${periodBar()}</div>
  <section class="kpis">
    ${kpi(`Recebido · ${PERIODS[state.period]}`, brl(rec), prev !== null ? delta(rec, prev) : "", "hero")}
    ${kpi("A receber no período", brl(open.reduce((s, c) => s + Number(c.valor), 0)), `${open.length} cobrança(s) em aberto`)}
    ${kpi("Em atraso", brl(late.reduce((s, c) => s + Number(c.valor), 0)), late.length ? `${late.length} cobrança(s) vencida(s)` : "Nada atrasado", late.length ? "bad" : "")}
    ${kpi("Receita recorrente", brl(mrr()) + "<small>/mês</small>", "Soma das mensalidades ativas")}
    ${kpi(`Acumulado em ${y}`, brl(received([`${y}-01-01`, `${y}-12-31`])), `Desde o início: ${brlShort(received(["0000-01-01", "9999-12-31"]))}`)}
    ${kpi("Clientes ativos", ativos, `${S.live("clientes").filter(c => c.status === "negociacao").length} em negociação`)}
  </section>
  <section class="cols">
    <div class="card span2"><h2>Recebido por mês</h2><p class="muted small">Últimos 12 meses, pela data do pagamento</p>${barsChart(series)}</div>
    <div class="card"><h2>Por frente</h2><p class="muted small">${PERIODS[state.period]}</p>
      ${porFrente.length ? `<ul class="hbars">${porFrente.map(f => `<li><span>${esc(f.name)}</span><b>${brl(f.v)}</b><i style="--w:${(f.v / maxF * 100).toFixed(1)}%"></i></li>`).join("")}</ul>` : empty("Nenhum recebimento no período.")}
      <h2 class="mt">Clientes que mais pagaram</h2>
      ${top.length ? `<ol class="rank">${top.map(x => `<li><a href="#/cliente/${x.id}">${esc(cliName(x.id))}</a><b>${brl(x.v)}</b></li>`).join("")}</ol>` : empty("—")}
    </div>
  </section>
  <section class="cols">
    <div class="card span2"><h2>Previsão de recebimentos</h2><p class="muted small">Próximos 6 meses: ${brl(fcTot)} esperados, se todos pagarem em dia</p>${stackChart(fc)}</div>
    <div class="card"><h2>Mensalidades</h2><p class="muted small">Geradas automaticamente no começo de cada mês</p>
      <dl class="dl"><div><dt>Por mês</dt><dd><b>${brl(mrr())}</b></dd></div><div><dt>Por ano</dt><dd>${brl(mrr() * 12)}</dd></div><div><dt>Contratos</dt><dd>${S.live("servicos").filter(s => RECORRENTE.includes(s.status) && Number(s.mensalidade) > 0).length} ativos</dd></div></dl></div>
  </section>
  <section class="cols">
    <div class="card span2"><h2>Atrasadas</h2>${cobTable(late.sort((a, b) => a.vencimento.localeCompare(b.vencimento)))}
      <h2 class="mt">Vencem nos próximos 15 dias</h2>${cobTable(soon)}</div>
    <div class="card"><h2>Serviços em andamento</h2>${andamento.length ? `<ul class="list">${andamento.map(s => `<li><a href="#/cliente/${s.clienteId}"><b>${esc(s.titulo)}</b><span class="muted small">${esc(cliName(s.clienteId))}</span></a>${servBadge(s)}</li>`).join("")}</ul>` : empty("Nenhum serviço em andamento.")}</div>
  </section>`;
};

V.clientes = (q = "") => {
  const f = state.cliFilter || "todos";
  let list = S.live("clientes");
  if (f !== "todos") list = list.filter(c => c.status === f);
  const s = (state.cliQ || "").toLowerCase();
  if (s) list = list.filter(c => [c.nome, c.empresa, c.ramo, c.cidade, c.whatsapp, c.email, ...(c.tags || [])].join(" ").toLowerCase().includes(s));
  list.sort((a, b) => (a.empresa || a.nome).localeCompare(b.empresa || b.nome, "pt-BR"));
  const paid = id => S.live("cobrancas").filter(c => c.clienteId === id && cobStatus(c) === "paga").reduce((t, c) => t + Number(c.valor), 0);
  const mens = id => S.live("servicos").filter(s => s.clienteId === id && RECORRENTE.includes(s.status)).reduce((t, s) => t + Number(s.mensalidade || 0), 0);
  const late = id => S.live("cobrancas").some(c => c.clienteId === id && cobStatus(c) === "atrasada");
  const chip = (k, t) => `<button class="chip ${f === k ? "on" : ""}" data-act="cliFilter" data-v="${k}">${t} <span>${k === "todos" ? S.live("clientes").length : S.live("clientes").filter(c => c.status === k).length}</span></button>`;
  return `<div class="head"><div><h1>Clientes</h1><p class="muted">Cadastro, situação e histórico de cada cliente</p></div><button class="btn primary" data-act="newCli">${ic("plus")} Novo cliente</button></div>
  <div class="toolbar"><div class="chips">${chip("todos", "Todos")}${chip("ativo", "Ativos")}${chip("negociacao", "Em negociação")}${chip("inativo", "Ex-clientes")}</div>
    <label class="search sm">${ic("search")}<input data-act="cliQ" value="${esc(state.cliQ || "")}" placeholder="Filtrar por nome, ramo, cidade, etiqueta…"></label></div>
  ${list.length ? `<div class="tbl"><table><thead><tr><th>Cliente</th><th>Ramo</th><th>Situação</th><th class="r">Mensalidade</th><th class="r">Total pago</th><th>Desde</th></tr></thead><tbody>
    ${list.map(c => `<tr class="link" data-href="#/cliente/${c.id}"><td><a href="#/cliente/${c.id}"><span class="t">${esc(c.empresa || c.nome)}</span></a><span class="muted small">${esc(c.empresa ? c.nome : "")}${(c.tags || []).map(t => ` <span class="tag">${esc(t)}</span>`).join("")}${late(c.id) ? ' <span class="tag bad">em atraso</span>' : ""}</span></td>
      <td>${esc(c.ramo || "—")}</td><td>${cliBadge(c)}</td><td class="r num">${mens(c.id) ? brl(mens(c.id)) : "—"}</td><td class="r num">${brl(paid(c.id))}</td><td>${fdate(c.criadoEm)}</td></tr>`).join("")}
  </tbody></table></div>` : empty(S.live("clientes").length ? "Nenhum cliente com esse filtro." : "Você ainda não cadastrou clientes.", `<button class="btn primary" data-act="newCli">${ic("plus")} Cadastrar o primeiro</button>`)}`;
};

V.cliente = (id) => {
  const c = cliente(id);
  if (!c || c.excluidoEm) return empty("Cliente não encontrado.", `<a class="btn" href="#/clientes">Voltar para clientes</a>`);
  const tab = state.cliTab || "resumo";
  const servs = S.live("servicos").filter(s => s.clienteId === id).sort((a, b) => (b.inicio || "").localeCompare(a.inicio || ""));
  const cobs = S.live("cobrancas").filter(x => x.clienteId === id).sort((a, b) => (b.vencimento || "").localeCompare(a.vencimento || ""));
  const hist = S.live("historico").filter(h => h.clienteId === id).sort((a, b) => (b.data + b.criadoEm).localeCompare(a.data + a.criadoEm));
  const paid = cobs.filter(x => cobStatus(x) === "paga").reduce((t, x) => t + Number(x.valor), 0);
  const aberto = cobs.filter(x => ["aberta", "atrasada"].includes(cobStatus(x))).reduce((t, x) => t + Number(x.valor), 0);
  const mens = servs.filter(s => RECORRENTE.includes(s.status)).reduce((t, s) => t + Number(s.mensalidade || 0), 0);
  const wa = waLink(c.whatsapp, `Olá, ${c.nome.split(" ")[0]}! `);
  const T = (k, t, n) => `<button class="tab ${tab === k ? "on" : ""}" data-act="cliTab" data-v="${k}">${t}${n !== undefined ? ` <span>${n}</span>` : ""}</button>`;
  const info = (l, v) => v ? `<div><dt>${l}</dt><dd>${v}</dd></div>` : "";
  let body = "";
  if (tab === "resumo") body = `<div class="cols"><div class="card"><h2>Dados</h2><dl class="dl">
      ${info("Contato", esc(c.nome))}${info("Empresa", esc(c.empresa))}${info("WhatsApp", wa ? `<a href="${wa}" target="_blank" rel="noopener">${esc(c.whatsapp)}</a>` : esc(c.whatsapp))}
      ${info("E-mail", c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : "")}${info("CPF/CNPJ", esc(c.doc))}${info("Ramo", esc(c.ramo))}${info("Cidade", esc(c.cidade))}${info("Como chegou", esc(c.origem))}${info("Cliente desde", fdate(c.criadoEm))}
      ${info("Etiquetas", (c.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join(" "))}</dl>
      ${c.obs ? `<p class="obs">${esc(c.obs)}</p>` : ""}</div>
    <div class="card span2"><h2>Últimos acontecimentos</h2>${hist.length ? timeline(hist.slice(0, 6)) : empty("Sem histórico ainda.")}</div></div>`;
  if (tab === "servicos") body = `<div class="row-end"><button class="btn primary sm" data-act="newServ" data-cli="${id}">${ic("plus")} Novo serviço</button></div>${servList(servs, false)}`;
  if (tab === "financeiro") body = `<div class="row-end"><button class="btn primary sm" data-act="newCob" data-cli="${id}">${ic("plus")} Nova cobrança</button></div>${cobTable(cobs, { showCli: false })}`;
  if (tab === "historico") body = `<div class="row-end"><button class="btn primary sm" data-act="newNota" data-cli="${id}">${ic("plus")} Anotação</button></div>${hist.length ? timeline(hist) : empty("Sem histórico ainda.")}`;
  return `<a class="back" href="#/clientes">${ic("back")} Clientes</a>
  <div class="head"><div><h1>${esc(c.empresa || c.nome)} ${cliBadge(c)}</h1><p class="muted">${esc([c.empresa ? c.nome : "", c.ramo, c.cidade].filter(Boolean).join(" · "))}</p></div>
    <div class="btns">${wa ? `<a class="btn wa" href="${wa}" target="_blank" rel="noopener">${ic("wa")} WhatsApp</a>` : ""}<button class="btn ghost" data-act="editCli" data-id="${id}">${ic("edit")} Editar</button></div></div>
  <section class="kpis four">${kpi("Total pago", brl(paid))}${kpi("Em aberto", brl(aberto), "", cobs.some(x => cobStatus(x) === "atrasada") ? "bad" : "")}${kpi("Mensalidade", mens ? brl(mens) : "—")}${kpi("Serviços", servs.length)}</section>
  <nav class="tabs">${T("resumo", "Resumo")}${T("servicos", "Serviços", servs.length)}${T("financeiro", "Financeiro", cobs.length)}${T("historico", "Histórico", hist.length)}</nav>
  ${body}`;
};

function timeline(list) {
  return `<ol class="timeline">${list.map(h => `<li class="${h.tipo === "nota" ? "nota" : ""}"><time>${fdate(h.data)}</time><p>${esc(h.texto)}</p>${h.tipo === "nota" ? `<button class="ibtn sm" data-act="editNota" data-id="${h.id}" aria-label="Editar anotação">${ic("edit")}</button>` : ""}</li>`).join("")}</ol>`;
}

function servList(list, showCli = true) {
  if (!list.length) return empty("Nenhum serviço cadastrado.");
  return `<div class="tbl"><table><thead><tr>${showCli ? "<th>Cliente</th>" : ""}<th>Serviço</th><th>Frente</th><th>Situação</th><th>Início</th><th>Entrega</th><th class="r">Implantação</th><th class="r">Mensalidade</th><th></th></tr></thead><tbody>
  ${list.map(s => `<tr>${showCli ? `<td><a href="#/cliente/${s.clienteId}">${esc(cliName(s.clienteId))}</a></td>` : ""}<td><span class="t">${esc(s.titulo)}</span>${s.ferramentas ? `<span class="muted small">${esc(s.ferramentas)}</span>` : ""}</td>
    <td>${esc(FRENTES[s.frente] || "—")}</td><td>${servBadge(s)}</td><td>${fdate(s.inicio)}</td><td>${fdate(s.entrega)}</td><td class="r num">${brl(s.valorImplantacao)}</td><td class="r num">${Number(s.mensalidade) ? brl(s.mensalidade) : "—"}</td>
    <td class="acts"><button class="ibtn sm" data-act="newCob" data-cli="${s.clienteId}" data-serv="${s.id}" title="Nova cobrança deste serviço" aria-label="Nova cobrança">${ic("money")}</button><button class="ibtn sm" data-act="editServ" data-id="${s.id}" title="Editar" aria-label="Editar">${ic("edit")}</button></td></tr>`).join("")}
  </tbody></table></div>`;
}

V.servicos = () => {
  const f = state.servFilter || "todos", fr = state.servFrente || "";
  let list = S.live("servicos");
  if (f !== "todos") list = list.filter(s => s.status === f);
  if (fr) list = list.filter(s => s.frente === fr);
  list.sort((a, b) => (b.inicio || "").localeCompare(a.inicio || ""));
  const chip = (k, t) => `<button class="chip ${f === k ? "on" : ""}" data-act="servFilter" data-v="${k}">${t}</button>`;
  return `<div class="head"><div><h1>Serviços</h1><p class="muted">Tudo o que foi contratado, por cliente e por frente</p></div><button class="btn primary" data-act="newServ">${ic("plus")} Novo serviço</button></div>
  <div class="toolbar"><div class="chips">${chip("todos", "Todos")}${Object.entries(ST_SERV).map(([k, t]) => chip(k, t)).join("")}</div>
    <label class="sel"><span class="sr">Frente</span><select data-act="servFrente"><option value="">Todas as frentes</option>${Object.entries(FRENTES).map(([k, t]) => `<option value="${k}" ${fr === k ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
  ${servList(list)}`;
};

V.cobrancas = () => {
  const r = rangeFor(), f = state.cobFilter || "todas", tp = state.cobTipo || "";
  let list = S.live("cobrancas").filter(c => {
    const st = cobStatus(c);
    if (f === "atrasada") return st === "atrasada";              // atrasadas: de qualquer data
    const ref = st === "paga" ? c.pagoEm : c.vencimento;          // pagas pela data do pagamento, demais pelo vencimento
    return inR(ref, r) && (f === "todas" || st === f);
  });
  if (tp) list = list.filter(c => c.tipo === tp);
  list.sort((a, b) => (b.pagoEm || b.vencimento).localeCompare(a.pagoEm || a.vencimento));
  state._cobList = list;
  const sum = st => list.filter(c => cobStatus(c) === st).reduce((t, c) => t + Number(c.valor), 0);
  const chip = (k, t) => `<button class="chip ${f === k ? "on" : ""}" data-act="cobFilter" data-v="${k}">${t}</button>`;
  return `<div class="head"><div><h1>Financeiro</h1><p class="muted">Cobranças, recebimentos e mensalidades</p></div><div class="btns"><button class="btn ghost" data-act="genMonthly">Gerar mensalidades do mês</button><button class="btn primary" data-act="newCob">${ic("plus")} Nova cobrança</button></div></div>
  <div class="toolbar">${periodBar()}<label class="sel"><span class="sr">Tipo</span><select data-act="cobTipo"><option value="">Todos os tipos</option>${Object.entries(TIPO_COB).map(([k, t]) => `<option value="${k}" ${tp === k ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
  <div class="toolbar"><div class="chips">${chip("todas", "Todas")}${chip("paga", "Pagas")}${chip("aberta", "Em aberto")}${chip("atrasada", "Atrasadas")}${chip("cancelada", "Canceladas")}</div>
    <button class="btn ghost sm" data-act="csv">${ic("dl")} Exportar para Excel</button></div>
  <section class="kpis three">${kpi("Recebido", brl(sum("paga")))}${kpi("Em aberto", brl(sum("aberta")))}${kpi("Atrasado", brl(sum("atrasada")), "", sum("atrasada") ? "bad" : "")}</section>
  ${cobTable(list)}`;
};

V.config = () => {
  const u = S.currentUser();
  const trash = ["clientes", "servicos", "cobrancas", "historico"].flatMap(col => S.db[col].filter(x => x.excluidoEm).map(x => ({ col, x })));
  const label = ({ col, x }) => col === "clientes" ? (x.empresa || x.nome) : col === "servicos" ? x.titulo : col === "cobrancas" ? `${x.descricao} (${brl(x.valor)})` : x.texto;
  return `<div class="head"><div><h1>Configurações</h1><p class="muted">Conta, backup e lixeira</p></div></div>
  <section class="cols">
    <div class="card"><h2>Conta</h2>${DEMO ? `<p>Você está no <b>modo demonstração</b>. Os dados são fictícios e ficam só neste navegador.</p><button class="btn ghost sm mt" data-act="resetDemo">Restaurar dados de exemplo</button>` :
      `<dl class="dl"><div><dt>Nome</dt><dd>${esc(u?.displayName)}</dd></div><div><dt>Login</dt><dd>${esc(u?.email)}</dd></div><div><dt>ID do usuário</dt><dd><code>${esc(u?.uid)}</code></dd></div></dl>`}
      <button class="btn ghost sm mt" data-act="logout">${ic("out")} Sair</button></div>
    <div class="card"><h2>Pix</h2>${pixCfg() ? `<dl class="dl"><div><dt>Chave</dt><dd>${esc(pixCfg().chave)}</dd></div><div><dt>Nome</dt><dd>${esc(pixCfg().nome)}</dd></div><div><dt>Cidade</dt><dd>${esc(pixCfg().cidade)}</dd></div></dl>` : `<p class="muted">Cadastre sua chave para gerar QR Code e Pix copia e cola em cada cobrança.</p>`}
      <button class="btn ${pixCfg() ? "ghost" : "primary"} sm mt" data-act="editPix">${pixCfg() ? "Alterar" : "Cadastrar chave Pix"}</button></div>
    <div class="card"><h2>Backup</h2><p class="muted">Baixe uma cópia completa dos dados. Recomendo uma vez por semana, guardada no seu Google Drive.</p>
      <div class="btns mt"><button class="btn primary sm" data-act="backup">${ic("dl")} Baixar backup</button><label class="btn ghost sm">Importar backup<input type="file" accept=".json" data-act="import" hidden></label></div></div>
    <div class="card"><h2>Lixeira</h2>${trash.length ? `<ul class="list">${trash.map(t => `<li><span><b>${esc(label(t))}</b><span class="muted small">${{ clientes: "Cliente", servicos: "Serviço", cobrancas: "Cobrança", historico: "Anotação" }[t.col]} · apagado em ${fdate(t.x.excluidoEm)}</span></span><span class="btns"><button class="btn ghost sm" data-act="restore" data-col="${t.col}" data-id="${t.x.id}">Restaurar</button><button class="ibtn sm" data-act="destroy" data-col="${t.col}" data-id="${t.x.id}" aria-label="Apagar de vez">${ic("trash")}</button></span></li>`).join("")}</ul>` : empty("A lixeira está vazia.")}</div>
  </section>`;
};

/* =================== busca geral =================== */
function searchResults(q) {
  q = q.trim().toLowerCase(); if (q.length < 2) return "";
  const m = s => String(s || "").toLowerCase().includes(q);
  const cl = S.live("clientes").filter(c => m(c.nome) || m(c.empresa) || m(c.whatsapp) || m(c.email) || (c.tags || []).some(m)).slice(0, 5);
  const sv = S.live("servicos").filter(s => m(s.titulo) || m(s.ferramentas) || m(s.descricao)).slice(0, 5);
  const cb = S.live("cobrancas").filter(c => m(c.descricao)).slice(0, 5);
  const it = (href, t, sub) => `<a href="${href}" class="res"><b>${esc(t)}</b><span class="muted small">${esc(sub)}</span></a>`;
  const out = [cl.length && `<h3>Clientes</h3>${cl.map(c => it(`#/cliente/${c.id}`, c.empresa || c.nome, c.empresa ? c.nome : c.ramo || "")).join("")}`,
    sv.length && `<h3>Serviços</h3>${sv.map(s => it(`#/cliente/${s.clienteId}`, s.titulo, cliName(s.clienteId))).join("")}`,
    cb.length && `<h3>Cobranças</h3>${cb.map(c => it(`#/cliente/${c.clienteId}`, c.descricao, `${cliName(c.clienteId)} · ${brl(c.valor)} · ${ST_COB[cobStatus(c)]}`)).join("")}`].filter(Boolean).join("");
  return out || `<p class="muted small pad">Nada encontrado.</p>`;
}

/* =================== ações =================== */
const A = {
  period: el => { state.period = el.value; persistUi(); render(); },
  from: el => { state.from = el.value; persistUi(); render(); },
  to: el => { state.to = el.value; persistUi(); render(); },
  cliFilter: el => { state.cliFilter = el.dataset.v; render(); },
  cliTab: el => { state.cliTab = el.dataset.v; render(); },
  servFilter: el => { state.servFilter = el.dataset.v; render(); },
  servFrente: el => { state.servFrente = el.value; render(); },
  cobFilter: el => { state.cobFilter = el.dataset.v; render(); },
  cobTipo: el => { state.cobTipo = el.value; render(); },
  newCli: () => openForm({ title: "Novo cliente", fields: F.cliente(), onSave: async d => { const r = await saveCliente(d); location.hash = `#/cliente/${r.id}`; } }),
  editCli: el => { const c = cliente(el.dataset.id); openForm({ title: "Editar cliente", fields: F.cliente(), data: c, onSave: saveCliente, danger: { label: "Apagar", confirm: "Mandar este cliente para a lixeira? Os serviços e cobranças dele continuam guardados.", run: async () => { await S.trash("clientes", c.id); location.hash = "#/clientes"; } } }); },
  newServ: el => { if (!S.live("clientes").length) return toast("Cadastre um cliente primeiro.", true); openForm({ title: "Novo serviço", fields: F.servico(el.dataset.cli), onSave: saveServico }); },
  editServ: el => { const s = servico(el.dataset.id); openForm({ title: "Editar serviço", fields: F.servico(), data: s, onSave: saveServico, danger: { label: "Apagar", confirm: "Mandar este serviço para a lixeira?", run: () => S.trash("servicos", s.id) } }); },
  newCob: el => { if (!S.live("clientes").length) return toast("Cadastre um cliente primeiro.", true); const s = el.dataset.serv && servico(el.dataset.serv); openForm({ title: "Nova cobrança", fields: F.cobranca(el.dataset.cli, el.dataset.serv), data: s ? { descricao: s.titulo, valor: s.valorImplantacao || "" } : {}, onSave: saveCobranca }); },
  editCob: el => { const c = S.db.cobrancas.find(x => x.id === el.dataset.id); openForm({ title: "Editar cobrança", fields: F.cobranca(), data: { ...c, status: c.status === "cancelada" ? "cancelada" : "" }, onSave: saveCobranca, danger: { label: "Apagar", confirm: "Mandar esta cobrança para a lixeira?", run: () => S.trash("cobrancas", c.id) } }); },
  newNota: el => openForm({ title: "Nova anotação", fields: F.nota(el.dataset.cli), onSave: d => S.save("historico", { ...d, tipo: "nota" }) }),
  editNota: el => { const h = S.db.historico.find(x => x.id === el.dataset.id); openForm({ title: "Editar anotação", fields: F.nota(h.clienteId), data: h, onSave: d => S.save("historico", d), danger: { label: "Apagar", confirm: "Mandar esta anotação para a lixeira?", run: () => S.trash("historico", h.id) } }); },
  pay: el => markPaid(el.dataset.id),
  editPix: () => openForm({ title: "Chave Pix", data: pixCfg() || {}, fields: [
      { k: "chave", label: "Chave Pix", req: true, wide: true, ph: "CPF, CNPJ, e-mail, celular (+5519...) ou chave aleatória" },
      { k: "nome", label: "Nome do recebedor", req: true, ph: "Como aparece no seu banco" },
      { k: "cidade", label: "Cidade", req: true, ph: "Ex.: Jaguariuna" }],
    onSave: d => S.save("config", { ...d, id: "pix" }) }),
  pix: el => {
    const c = S.db.cobrancas.find(x => x.id === el.dataset.id), cfg = pixCfg();
    if (!cfg) { toast("Cadastre sua chave Pix em Ajustes primeiro.", true); location.hash = "#/config"; return; }
    const code = pixPayload(cfg, c.valor, c.id), wa = waLink(cliente(c.clienteId)?.whatsapp, cobMsg(c)), d = $("#modal");
    d.innerHTML = `<div class="mform"><header><h2>Pix · ${brl(c.valor)}</h2><button class="ibtn" data-close aria-label="Fechar">×</button></header>
      <div class="pixbox"><div class="qr">${qrSvg(code)}</div><p class="muted small">${esc(cliName(c.clienteId))} · ${esc(c.descricao)} · vence ${fdate(c.vencimento)}</p>
      <label class="fld wide"><span>Pix copia e cola</span><textarea rows="3" readonly>${esc(code)}</textarea></label></div>
      <footer><span class="sp"></span><button class="btn ghost" data-copy>Copiar código</button>${wa ? `<a class="btn wa" href="${wa}" target="_blank" rel="noopener">${ic("wa")} Enviar pelo WhatsApp</a>` : ""}</footer></div>`;
    d.showModal(); $("[data-close]", d).onclick = () => d.close();
    $("[data-copy]", d).onclick = async () => { try { await navigator.clipboard.writeText(code); toast("Código copiado"); } catch { $("textarea", d).select(); toast("Selecione e copie o código", true); } };
  },
  genMonthly: () => generateMonthly(),
  csv: () => {
    const rows = [["Cliente", "Descrição", "Tipo", "Valor", "Vencimento", "Pago em", "Forma", "Situação"], ...(state._cobList || []).map(c => [cliName(c.clienteId), c.descricao, TIPO_COB[c.tipo], String(c.valor).replace(".", ","), fdate(c.vencimento), c.pagoEm ? fdate(c.pagoEm) : "", FORMAS[c.forma] || "", ST_COB[cobStatus(c)]])];
    download(`cobrancas-${today()}.csv`, "﻿" + rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n"), "text/csv");
  },
  backup: () => download(`backup-painel-softtech-${today()}.json`, S.backupJson(), "application/json"),
  import: async el => { const f = el.files[0]; if (!f) return; if (!(await ask("Importar este backup? Registros com o mesmo código serão substituídos.", "Importar"))) return; try { await S.importJson(await f.text()); render(); toast("Backup importado"); } catch (e) { console.error(e); toast("Arquivo de backup inválido.", true); } },
  restore: async el => { await S.restore(el.dataset.col, el.dataset.id); render(); toast("Restaurado"); },
  destroy: async el => { if (await ask("Apagar de vez? Isso não pode ser desfeito.", "Apagar de vez")) { await S.destroy(el.dataset.col, el.dataset.id); render(); } },
  resetDemo: async () => { if (await ask("Voltar aos dados de exemplo?", "Restaurar")) S.resetDemo(); },
  logout: () => S.logout()
};

// Confirmação dentro do painel (no lugar do confirm() do navegador)
function ask(msg, ok = "Confirmar") {
  return new Promise(res => {
    const d = $("#confirm");
    d.innerHTML = `<div class="mform"><div class="grid one"><p>${esc(msg)}</p></div><footer><span class="sp"></span><button class="btn ghost" data-no>Cancelar</button><button class="btn primary" data-yes>${esc(ok)}</button></footer></div>`;
    const done = v => { d.close(); res(v); };
    $("[data-no]", d).onclick = () => done(false); $("[data-yes]", d).onclick = () => done(true);
    d.oncancel = e => { e.preventDefault(); done(false); };
    d.showModal(); $("[data-yes]", d).focus();
  });
}

function download(name, text, type) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function toast(msg, bad = false) {
  const t = $("#toast"); t.textContent = msg; t.className = "toast show" + (bad ? " bad" : ""); clearTimeout(toast._t); toast._t = setTimeout(() => t.className = "toast", 2600);
}

/* =================== roteamento e render =================== */
const NAV = [["inicio", "Início", "home"], ["clientes", "Clientes", "users"], ["servicos", "Serviços", "box"], ["cobrancas", "Financeiro", "money"], ["config", "Ajustes", "gear"]];
function route() { const [, p = "inicio", id] = (location.hash || "#/inicio").split("/"); return { p, id }; }

function render() {
  const { p, id } = route();
  const view = p === "cliente" ? () => V.cliente(id) : (V[p] || V.inicio);
  const sect = p === "cliente" ? "clientes" : p;
  document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === sect));
  $("#view").innerHTML = view();
  document.querySelectorAll("#view table").forEach(t => { const h = [...t.querySelectorAll("thead th")].map(th => th.textContent); t.querySelectorAll("tbody tr").forEach(r => [...r.cells].forEach((td, i) => td.dataset.l = h[i] || "")); });
  document.title = `${(NAV.find(n => n[0] === sect) || [, "Painel"])[1]} · Painel SoftTech`;
}

function shell() {
  $("#app").innerHTML = `
  <aside class="side"><a class="brand" href="#/inicio"><img src="assets/logo-mark.svg" alt="" width="32" height="32"><span>SoftTech<small>Painel</small></span></a>
    <nav>${NAV.map(([k, t, i]) => `<a href="#/${k}" data-nav="${k}">${ic(i)}<span>${t}</span></a>`).join("")}</nav>
    <button class="new" data-act="quick">${ic("plus")} Novo</button></aside>
  <div class="main"><header class="top"><label class="search">${ic("search")}<input id="q" placeholder="Buscar cliente, serviço ou cobrança" autocomplete="off"></label><div id="results" class="results" hidden></div>
    ${DEMO ? `<span class="demo" title="Dados fictícios, guardados só neste navegador">Demonstração</span>` : ""}<button class="btn primary sm quick-m" data-act="quick" aria-label="Novo">${ic("plus")}</button></header>
    <main id="view" class="view"></main></div>
  <nav class="bottom">${NAV.map(([k, t, i]) => `<a href="#/${k}" data-nav="${k}">${ic(i)}<span>${t}</span></a>`).join("")}</nav>
  <dialog id="modal"></dialog><dialog id="confirm" class="small"></dialog><div id="toast" class="toast" role="status"></div>`;

  A.quick = () => { const d = $("#modal"); d.innerHTML = `<div class="mform quickm"><header><h2>Novo</h2><button class="ibtn" data-close aria-label="Fechar">×</button></header><div class="qgrid">
    <button class="qbtn" data-act="newCli">${ic("users")}<b>Cliente</b></button><button class="qbtn" data-act="newServ">${ic("box")}<b>Serviço</b></button><button class="qbtn" data-act="newCob">${ic("money")}<b>Cobrança</b></button></div></div>`;
    d.showModal(); $("[data-close]", d).onclick = () => d.close(); };

  document.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (el && el.tagName !== "SELECT" && el.tagName !== "INPUT" && A[el.dataset.act]) {
      e.preventDefault();
      if ($("#modal").open && el.closest(".quickm")) $("#modal").close();
      A[el.dataset.act](el); return;
    }
    const row = e.target.closest("tr[data-href]");
    if (row && !e.target.closest("a,button")) location.hash = row.dataset.href;
    if (!e.target.closest(".search,.results")) $("#results").hidden = true;
  });
  document.addEventListener("change", e => { const el = e.target.closest("select[data-act],input[type=date][data-act],input[type=file][data-act]"); if (el && A[el.dataset.act]) A[el.dataset.act](el); });
  const cliQ = debounce(el => { state.cliQ = el.value; const pos = el.selectionStart; render(); const n = $('[data-act="cliQ"]'); n.focus(); n.setSelectionRange(pos, pos); });
  document.addEventListener("input", e => { if (e.target.matches('[data-act="cliQ"]')) cliQ(e.target); });
  const q = $("#q"), res = $("#results");
  q.addEventListener("input", debounce(() => { const h = searchResults(q.value); res.innerHTML = h; res.hidden = !h; }));
  q.addEventListener("keydown", e => { if (e.key === "Escape") { q.value = ""; res.hidden = true; } if (e.key === "Enter") res.querySelector("a")?.click(); });
  res.addEventListener("click", e => { if (e.target.closest("a")) { res.hidden = true; q.value = ""; } });
  document.addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } });
  window.addEventListener("hashchange", () => { if (route().p !== "cliente") state.cliTab = "resumo"; render(); window.scrollTo(0, 0); });
  render();
}

/* =================== início =================== */
function loginScreen(msg = "") {
  $("#app").innerHTML = `<div class="login"><div class="lcard"><img src="assets/logo-mark.svg" alt="" width="56" height="56"><h1>Painel SoftTech</h1><p class="muted">Área restrita de gestão de clientes</p>
    ${msg ? `<div class="alert bad">${msg}</div>` : ""}<button class="btn primary lg" id="go">Entrar com Google</button></div></div>`;
  $("#go").onclick = async () => { try { await S.login(); } catch (e) { console.error(e); loginScreen("Não foi possível entrar. Tente de novo."); } };
}

S.initAuth(async u => {
  if (!u) return loginScreen();
  $("#app").innerHTML = `<div class="login"><div class="spin" aria-label="Carregando"></div></div>`;
  try { await S.loadAll(); shell(); generateMonthly(true).catch(console.error); }
  catch (e) {
    console.error(e);
    if (e.code === "permission-denied") {
      $("#app").innerHTML = `<div class="login"><div class="lcard"><h1>Acesso não liberado</h1><p class="muted">A conta <b>${esc(u.email)}</b> não tem permissão para este painel.</p>
        <p class="small">Se esta é a conta do administrador, cadastre o ID abaixo no Firestore (coleção <code>admins</code>):</p><code class="uid">${esc(u.uid)}</code>
        <button class="btn ghost mt" id="out">Sair e usar outra conta</button></div></div>`;
      $("#out").onclick = () => S.logout();
    } else loginScreen("Erro ao carregar os dados. Confira a internet e tente de novo.");
  }
}).catch(e => { console.error(e); loginScreen("Não foi possível carregar o login."); });

