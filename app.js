/* Auditoria de Vendas — app (PWA). Sem dependências externas. */
'use strict';

const CFG = window.APP_CONFIG || {};
const DEMO = typeof window.DEMO_API === 'function';
const APP_VERSION = '1.8.8';
const MIN_SERVER = '1.8.6';

/* ============================ Utilidades ============================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const NUM = new Intl.NumberFormat('pt-BR');
const money = v => BRL.format(+v || 0);
const moneyShort = v => {
  v = +v || 0;
  if (Math.abs(v) >= 1e6) return 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' mi';
  if (Math.abs(v) >= 1e4) return 'R$ ' + (v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil';
  return BRL.format(v);
};
const kShort = v => { v = +v || 0; return v >= 1e6 ? (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'mi' : v >= 1e3 ? (v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: v >= 1e4 ? 0 : 1 }) + 'k' : String(Math.round(v)); };
const int = v => NUM.format(Math.round(+v || 0));
const pad = n => String(n).padStart(2, '0');
const ymdOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymdOf(new Date());
const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return ymdOf(d); };
const isMaster = () => !!(S.user && S.user.perfil === 'Master');
const isConsulta = () => !!(S.user && S.user.perfil === 'Consulta');
const veAnalises = () => isMaster() || isConsulta();
const inicioPerfil = () => isConsulta() ? 'painel' : 'rota';
const verLt = (a, b) => { const x = String(a || '0').split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); } return false; };
const nowStr = () => { const d = new Date(); return ymdOf(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const dBR = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
const dShort = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
const dtBR = s => s ? dBR(s.slice(0, 10)) + (s.length > 10 ? ' ' + s.slice(11, 16) : '') : '';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DOW = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const mesNome = m => MESES[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const daysIn = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
const addMonth = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const diaLongo = s => { const d = new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)); return DOW[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(4))).map(b => b.toString(16).padStart(2, '0')).join('');
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const initials = s => String(s || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const HUES = [160, 200, 25, 280, 340, 45, 120, 230, 0, 185];
const hueOf = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return HUES[h % HUES.length]; };

const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
  cloudOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 20 20"/><path d="M5.8 5.8A6 6 0 0 0 6.5 17H17m3.6-1.2A4.5 4.5 0 0 0 17.5 9h-1A7 7 0 0 0 9.4 4.3"/></svg>',
  store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 4.5 4h15L21 9.5"/><path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>',
  hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  dollar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M17 6.5C17 4.6 14.8 4 12 4S7 5 7 7.5s2.5 3 5 3.5 5.5 1 5.5 3.7S15 19.5 12 19.5s-5.5-.8-5.5-3"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/></svg>',
  mall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l1 13H5Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'
};

/* ============================ Armazenamento local ============================ */
const KV = (() => {
  let dbp = null;
  const mem = {};
  function db() {
    if (!dbp) {
      dbp = new Promise((res, rej) => {
        try {
          const r = indexedDB.open('auditoria-vendas', 1);
          r.onupgradeneeded = () => r.result.createObjectStore('kv');
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        } catch (e) { rej(e); }
      }).catch(() => null);
    }
    return dbp;
  }
  async function get(k) {
    const d = await db();
    if (!d) return mem[k];
    return new Promise(res => {
      try {
        const q = d.transaction('kv').objectStore('kv').get(k);
        q.onsuccess = () => res(q.result);
        q.onerror = () => res(mem[k]);
      } catch (e) { res(mem[k]); }
    });
  }
  /* devolvem true só quando o aparelho confirmou a gravação */
  async function gravar(fn) {
    const d = await db();
    if (!d) return false;
    return new Promise(res => {
      try {
        const tx = d.transaction('kv', 'readwrite');
        fn(tx.objectStore('kv'));
        tx.oncomplete = () => res(true);
        tx.onerror = tx.onabort = () => res(false);
      } catch (e) { res(false); }
    });
  }
  function set(k, v) { mem[k] = v; return gravar(st => st.put(v, k)); }
  function del(k) { delete mem[k]; return gravar(st => st.delete(k)); }
  /* todos os registros cuja chave começa com o prefixo (null = não deu para ler) */
  async function todos(prefixo) {
    const d = await db();
    if (!d) return null;
    return new Promise(res => {
      try {
        const q = d.transaction('kv').objectStore('kv').getAll(IDBKeyRange.bound(prefixo, prefixo + '\uffff'));
        q.onsuccess = () => res(q.result);
        q.onerror = () => res(null);
      } catch (e) { res(null); }
    });
  }
  return { get, set, del, todos };
})();

/* ============================ Estado ============================ */
const COLMAP = {
  VendaId: 'id', HoraRegistro: 'hora', Data: 'data', Auditor: 'auditor', Contrato: 'contrato', Loja: 'loja',
  'Nome Fantasia': 'nome', ABL: 'abl', Piso: 'piso', Tipo: 'tipo', Categoria: 'categoria', Segmento: 'segmento',
  Vendas: 'vendas', Ticket: 'ticket', Responsavel: 'resp', Assinatura: 'assin', Email: 'email',
  Vendas1: 'v1', Vendas2: 'v2', Vendas3: 'v3'
};

const uiPadrao = () => ({ filtro: 'todas', piso: '', ordem: 'luc', busca: '', inativas: false, ref: '', histTab: 'vendas', histMes: '', histAud: '', histBusca: '', painelMes: '', rankBy: 'vendas', buscaAberta: false });
const S = {
  apiUrl: '',
  user: null,          // {id, nome, senha}
  data: null,          // resposta do bootstrap
  vmap: new Map(),     // vendas conhecidas do servidor (id -> venda)
  queue: [],           // alterações aguardando envio (só as de quem está usando o app)
  filaOutros: [],      // o que outras pessoas deixaram neste aparelho sem enviar: espera a própria pessoa entrar
  logos: {},
  lojaFetched: new Set(),
  mesFetched: new Set(),
  lastSync: 0,
  syncing: false,
  syncErr: '',
  ver: 0,              // muda sempre que os dados mudam
  stack: [{ v: 'lojas', p: {} }],
  ui: uiPadrao(),
  installEvt: null,
  fotos: {},
  audList: null,
  auditoresLogin: []
};

function rowsToVendas(cols, rows) {
  const keys = cols.map(c => COLMAP[c] || c);
  return rows.map(r => { const o = {}; keys.forEach((k, i) => { o[k] = r[i]; }); return o; });
}

async function persist() {
  await KV.set('state', {
    queue: (S.filaVelha || []).filter(q => !filaTirada.has(q.qid)),   // só se a fila antiga não coube nos registros
    apiUrl: S.apiUrl, user: S.user, data: S.data, lastSync: S.lastSync, ui: { filtro: S.ui.filtro, ordem: S.ui.ordem, piso: S.ui.piso, inativas: S.ui.inativas }
  });
}
async function persistLogos() { await KV.set('logos', S.logos); }

/* ============================ Acesso ao servidor ============================ */
/* Erro que veio do servidor. e.ocupado = a planilha não respondeu a tempo: não é recusa, tenta de novo depois */
function erroServidor(texto) {
  texto = String(texto || 'Erro no servidor');
  const e = new Error(texto.replace(/^(AUTH|DUPLICADO|PERMISSAO|BLOQUEADO|OCUPADO):\s*/, ''));
  e.server = true;
  if (/^(AUTH|BLOQUEADO)/.test(texto)) e.auth = true;
  if (/^BLOQUEADO/.test(texto)) e.bloq = true;
  if (/^DUPLICADO/.test(texto)) e.dup = true;
  if (/^PERMISSAO/.test(texto)) e.perm = true;
  // o servidor até a 1.8.7 não manda "OCUPADO:"; reconhece pelo texto do próprio Google
  if (/^OCUPADO/.test(texto) || /\block\b|bloqueio do processo|timed? ?out|tempo limite|Service (error|unavailable|invoked)|Serviço .*(falh|indispon)|server error|erro no servidor ocorreu|simultaneous|try again/i.test(texto)) e.ocupado = true;
  return e;
}
/* importações e análises demoram mais que um lançamento */
const limiteApi = action => /^(importar|analises|unificar|mesclar|numerar|atualizarInd)/.test(action) ? 360e3 : action === 'bootstrap' ? 180e3 : 90e3;
async function api(action, payload = {}, opts = {}) {
  const body = Object.assign({ action }, payload);
  // o aparelho guarda só a chave de acesso recebida no login (a senha não fica no celular)
  if (opts.auth !== false && S.user) body.auth = S.user.token ? { id: S.user.id, token: S.user.token } : { id: S.user.id, nome: S.user.nome, senha: S.user.senha };
  let j;
  if (DEMO) {
    await new Promise(r => setTimeout(r, 120));
    j = window.DEMO_API(JSON.stringify(body));
  } else {
    if (!S.apiUrl) throw Object.assign(new Error('Endereço do servidor não configurado'), { config: true });
    // sinal ruim: depois do limite desiste, e a fila tenta de novo (antes ficava "Sincronizando…" sem fim)
    const ctl = new AbortController();
    const lim = setTimeout(() => ctl.abort(), limiteApi(action));
    const semRede = msg => Object.assign(new Error(ctl.signal.aborted ? 'O servidor demorou demais para responder. O sinal pode estar ruim.' : msg), { network: true });
    try {
      let r;
      try {
        r = await fetch(S.apiUrl, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: ctl.signal });
      } catch (e) { throw semRede('Sem conexão com o servidor'); }
      try { j = await r.json(); } catch (e) {
        throw semRede('Resposta inválida do servidor. Confira se o App da Web foi publicado com acesso "Qualquer pessoa".');
      }
    } finally { clearTimeout(lim); }
  }
  if (!j.ok) throw erroServidor(j.error);
  return j;
}

function applyBootstrap(b) {
  const vendas = rowsToVendas(b.cols, b.vendas);
  // substitui as vendas recentes; mantém as antigas carregadas sob demanda
  for (const [id, v] of S.vmap) if (v.data >= b.corte) S.vmap.delete(id);
  vendas.forEach(v => S.vmap.set(v.id, v));
  S.data = Object.assign({}, b, { vendas, solicitacoes: b.solicitacoes || [] });
  S.serverOld = verLt(b.version, MIN_SERVER);
  if (b.me && S.user && b.me.perfil !== S.user.perfil) { S.user.perfil = b.me.perfil; }
  S.ver++;
}

function rebuildFromData() {
  S.vmap = new Map();
  if (S.data && S.data.vendas) S.data.vendas.forEach(v => S.vmap.set(v.id, v));
  S.ver++;
}

/* Vendas = servidor + fila local (ainda não enviada) */
let mergedCache = { ver: -1, qlen: -1, list: [], byId: new Map() };
function merged() {
  const qsig = S.queue.length + ':' + S.queue.map(q => q.qid + (q.error || '')).join(',');
  if (mergedCache.ver === S.ver && mergedCache.qlen === qsig) return mergedCache;
  const byId = new Map(S.vmap);
  for (const q of S.queue) {
    if (q.type === 'venda') {
      const base = byId.get(q.venda.VendaId) || {};
      const loja = lojaById(q.venda.Loja) || {};
      byId.set(q.venda.VendaId, Object.assign({}, base, {
        id: q.venda.VendaId, data: q.venda.Data, loja: q.venda.Loja, vendas: +q.venda.Vendas, ticket: +q.venda.Ticket,
        v1: q.venda.Vendas1 != null ? +q.venda.Vendas1 : base.v1, v2: q.venda.Vendas2 != null ? +q.venda.Vendas2 : base.v2, v3: q.venda.Vendas3 != null ? +q.venda.Vendas3 : base.v3,
        resp: q.venda.Responsavel, hora: base.hora || q.hora, auditor: base.auditor || (S.user && S.user.nome),
        nome: loja.NomeFantasia, contrato: loja.Contrato, abl: loja.ABL, piso: loja.Piso, tipo: loja.Tipo,
        categoria: loja.Categoria, segmento: loja.Segmento, assin: base.assin || '', email: base.email || '',
        _pending: true, _error: q.error || '', _sig: q.assinatura || base._sig
      }));
    } else if (q.type === 'excluirVenda') {
      byId.delete(q.id);
    }
  }
  const list = Array.from(byId.values());
  // índices prontos (antes cada loja da lista percorria todos os lançamentos)
  const byLojaData = new Map(), diasMes = new Map(), motDias = new Map();
  for (const v of list) {
    byLojaData.set(v.loja + '|' + v.data, v);
    const k = v.loja + '|' + String(v.data).slice(0, 7);
    if (!diasMes.has(k)) diasMes.set(k, new Set());
    diasMes.get(k).add(v.data);
  }
  for (const m of motivosAll()) {
    if (!motDias.has(m.loja)) motDias.set(m.loja, new Set());
    diasDoMotivo(m).forEach(d => motDias.get(m.loja).add(d));
  }
  mergedCache = { ver: S.ver, qlen: qsig, list, byId, byLojaData, diasMes, motDias };
  return mergedCache;
}
/* Dias de venda que um motivo justifica. Desde a 1.8.8 o motivo diz o dia (gravado às 12:00:00);
   os antigos só têm a hora do registro e valem para aquele dia e para a véspera. */
function diasDoMotivo(m) {
  const d = String(m.data || '').slice(0, 10);
  return String(m.data).slice(11) === '12:00:00' ? [d] : [d, addDias(d, -1)];
}
const temMotivo = (lojaId, dia) => { const s = merged().motDias.get(lojaId); return !!s && s.has(dia); };

function motivosAll() {
  const base = (S.data && S.data.motivos) || [];
  const pend = S.queue.filter(q => q.type === 'motivo').map(q => Object.assign({}, q.motivo, { auditor: S.user && S.user.id, _pending: true, _error: q.error || '' }));
  return base.concat(pend);
}

function solicAll() {
  const base = (S.data && S.data.solicitacoes) || [];
  const pend = S.queue.filter(q => q.type === 'solic').map(q => Object.assign({}, q.solic, { Solicitante: S.user && S.user.nome, Status: 'Pendente', _pending: true, _error: q.error || '' }));
  return base.concat(pend);
}
function solicPendente(vendaId) { return solicAll().find(x => x.VendaId === vendaId && x.Status === 'Pendente'); }
/* aprovação em andamento (o master já tocou em Aprovar/Recusar e o servidor ainda está gravando) */
const resolvendo = id => (S.resolvendo || {})[id];
const solicAberta = x => x.Status === 'Pendente' && !(resolvendo(x.id_solicitacao) && !resolvendo(x.id_solicitacao).erro);

function lojas() { return (S.data && S.data.lojas) || []; }
function lojaById(id) {
  const q = S.queue.filter(x => x.type === 'loja' && x.loja.IdLoja === id).pop();
  if (q) return q.loja;
  return lojas().find(l => l.IdLoja === id);
}
function lojasAll() {
  const list = lojas().slice();
  for (const q of S.queue) {
    if (q.type !== 'loja') continue;
    const i = list.findIndex(l => l.IdLoja === q.loja.IdLoja);
    if (i >= 0) list[i] = Object.assign({}, list[i], q.loja, { _pending: true });
    else list.push(Object.assign({}, q.loja, { _pending: true }));
  }
  return list;
}
function audNome(x) {
  if (!x) return '';
  const a = ((S.data && S.data.auditores) || []).find(a => a.id === x);
  return a ? a.nome : x;
}

/* ============================ Fila e sincronização ============================ */
/* Cada item da fila é um registro próprio no aparelho ("q:" + código), com o nome de quem lançou.
   Assim duas janelas do app não apagam a fila uma da outra. */
const filaGuardada = new Set(), filaTirada = new Set();
async function guardarItem(item) {
  const ok = await KV.set('q:' + item.qid, item);
  if (filaTirada.has(item.qid)) { KV.del('q:' + item.qid); return true; }   // saiu da fila enquanto gravava
  if (ok) filaGuardada.add(item.qid);
  const antes = S.semEspaco; S.semEspaco = !ok;
  if (!ok || antes) refresh(true);
  return ok;
}
function tirarDaFila(item) {
  filaTirada.add(item.qid);
  S.queue = S.queue.filter(q => q.qid !== item.qid);
  S.filaOutros = S.filaOutros.filter(q => q.qid !== item.qid);
  S.ver++;
  return KV.del('q:' + item.qid);
}
/* separa o que é de quem está usando do que é de outra pessoa */
function separarFila(todos) {
  todos = todos.slice().sort((a, b) => (a.at || 0) - (b.at || 0));
  const meu = q => !!(S.user && q.de && q.de.id === S.user.id);
  S.queue = todos.filter(meu); S.filaOutros = todos.filter(q => !meu(q));
  S.ver++;
}
/* confere o que outra janela do app gravou ou já enviou */
async function recarregarFila() {
  const g = await KV.todos('q:'); if (!g) return;
  const noDisco = new Set(g.map(q => q.qid));
  const atuais = S.queue.concat(S.filaOutros);
  const fica = atuais.filter(q => noDisco.has(q.qid) || !filaGuardada.has(q.qid));
  const novos = g.filter(q => !filaTirada.has(q.qid) && !atuais.some(x => x.qid === q.qid));
  novos.forEach(q => filaGuardada.add(q.qid));
  if (novos.length || fica.length !== atuais.length) separarFila(fica.concat(novos));
}
/* uma janela de cada vez envia a fila */
const comTrava = fn => navigator.locks ? navigator.locks.request('auditoria-vendas-fila', { ifAvailable: true }, l => l ? fn() : null) : fn();

function enqueue(item) {
  item.qid = uid();
  item.at = Date.now();
  item.de = { id: S.user.id, nome: S.user.nome };
  S.queue.push(item);
  S.ver++;
  const p = guardarItem(item);
  sync({ full: false });
  return p;
}
const contaVendas = l => { const v = l.filter(q => q.type === 'venda').length, o = l.length - v; return [v ? v + (v > 1 ? ' vendas' : ' venda') : '', o ? o + (v ? (o > 1 ? ' outros itens' : ' outro item') : (o > 1 ? ' itens' : ' item')) : ''].filter(Boolean).join(' e '); };
/* aviso do que outras pessoas deixaram sem enviar neste aparelho */
function avisoFilaOutros() {
  const por = {};
  S.filaOutros.forEach(q => { const n = q.de ? q.de.nome : ''; (por[n] = por[n] || []).push(q); });
  return Object.keys(por).map(n => n
    ? `<div class="alert warn"><div><b>Há ${contaVendas(por[n])} de ${esc(n)} para enviar.</b> ${esc(n)} precisa entrar neste aparelho, com internet, para enviar.</div></div>`
    : `<div class="alert warn"><div><b>Há ${contaVendas(por[n])} sem dono neste aparelho</b>, de antes da versão 1.8.8.${S.user ? ' Se foi você que lançou, toque para enviar com o seu nome.' : ' Quem lançou precisa entrar para enviar.'}</div>${S.user && !isConsulta() ? '<button data-act="assumirFila">São meus: enviar</button>' : ''}</div>`).join('');
}

let syncTimer = null;
async function sync({ full = true, quiet = true, forcar = false } = {}) {
  if (!S.user) return;
  if (S.syncing) { S.syncAgain = S.syncAgain || full; return; }
  if (!DEMO && !navigator.onLine) { S.syncErr = 'Sem internet'; updateChrome(); return; }
  S.syncing = true; updateChrome();
  // se a pessoa sair (ou outra entrar) no meio, o que chegar depois não vale para quem está agora
  const eu = S.user.id, saiu = () => !S.user || S.user.id !== eu;
  try {
    await garantirChave();
    await comTrava(() => enviarFila(saiu));
    if (saiu()) return;
    await persist();
    if (full) {
      const b = await api('bootstrap', forcar || !S.data || !S.data.rev ? { forcar: true } : { rev: S.data.rev });
      if (saiu()) return;
      if (!b.semMudanca) applyBootstrap(b);
      S.lastSync = Date.now();
    }
    S.syncErr = '';
  } catch (e) {
    if (saiu()) return;
    S.syncErr = e.message;
    if (e.auth) { toast(e.message || 'Seu acesso expirou. Entre novamente.'); return logout(true); }
    if (!quiet) toast(e.message);
  } finally {
    S.syncing = false;
    await persist();
    refresh();
    loadLogos();
    loadFotos();
    if (veAnalises()) loadAnal();
    if (S.syncAgain !== undefined) { const f = S.syncAgain; S.syncAgain = undefined; sync({ full: f }); }
  }
}

async function enviarFila(saiu) {
  await recarregarFila();
  const fila = S.queue.filter(it => !it.error);
  const naFila = it => S.queue.includes(it);   // pode ter sido editado ou descartado enquanto os outros eram enviados
  for (let k = 0; k < fila.length; k++) {
    if (saiu()) return;
    const item = fila[k];
    if (!naFila(item)) continue;
    // vendas seguidas vão juntas (até 10 por chamada): a planilha é lida uma vez para todas
    if (item.type === 'venda' && !S.semLote) {
      const lote = [item]; let j = k;
      while (lote.length < 10 && fila[j + 1] && fila[j + 1].type === 'venda') { j++; if (naFila(fila[j])) lote.push(fila[j]); }
      if (lote.length > 1 && await enviarLote(lote)) { k = j; continue; }   // servidor antigo, sem envio em lote: manda uma por uma
    }
    try {
      item.tentado = true; await guardarItem(item);
      await pushItem(item);
      tirarDaFila(item); updateChrome();
    } catch (e) {
      if (e.auth || !e.server) throw e;
      if (naFila(item)) naoAceito(item, e);
      if (e.ocupado) throw e;
    }
  }
}
/* O servidor respondeu, mas não gravou o item */
function naoAceito(item, e) {
  if (e.ocupado) {
    // planilha ocupada ou fora do ar: continua na fila; só vira erro se o mesmo item falhar muitas vezes
    if (/ocupada|\block\b/i.test(e.message)) return;
    item.falhas = (item.falhas || 0) + 1;
    if (item.falhas < 10) { guardarItem(item); return; }
  }
  // exclusão pedida de uma venda que nem chegou à planilha: não há o que excluir
  if (item.auto && /não encontrado/.test(e.message)) { tirarDaFila(item); return; }
  // a venda já estava na planilha (a internet caiu antes da resposta) e foi corrigida depois: quem muda é o master
  if (e.perm && item.type === 'venda' && item.tentado && S.user.perfil === 'Auditor') return virarSolicitacao(item);
  item.error = e.message;
  S.ver++; guardarItem(item);
  toast('Não aceito pela planilha: ' + e.message);
}
function virarSolicitacao(item) {
  const v = item.venda, l = lojaById(v.Loja) || {};
  tirarDaFila(item);
  enqueue({ type: 'solic', auto: true, solic: { id_solicitacao: uid(), VendaId: v.VendaId, Loja: v.Loja, Tipo: 'Alteração', DataPedido: new Date().toISOString(),
    Motivo: 'Correção feita pelo auditor antes da confirmação do envio. Loja informada: ' + (l.NomeFantasia || v.Loja) + '.',
    DataAtual: v.Data, VendasAtual: '', TicketAtual: '', ResponsavelAtual: '', NovaData: v.Data, NovasVendas: v.Vendas, NovoTicket: v.Ticket, NovoResponsavel: v.Responsavel } });
  toast('A venda já estava na planilha. A correção foi pedida ao master.');
}

/* Envia várias vendas da fila numa chamada. Devolve false se o servidor ainda não tiver o envio em lote. */
async function enviarLote(lote) {
  let r;
  lote.forEach(it => { it.tentado = true; });
  await Promise.all(lote.map(guardarItem));
  try {
    r = await api('salvarVendas', { itens: lote.map(it => ({ qid: it.qid, venda: it.venda, assinatura: it.assinatura || undefined })) });
  } catch (e) {
    if (e.server && /desconhecida/i.test(e.message)) { S.semLote = true; return false; }
    throw e;   // sem internet ou acesso expirado: tenta de novo depois, nada se perde
  }
  (r.itens || []).forEach(x => {
    const item = lote.find(it => it.qid === x.qid); if (!item) return;
    if (x.ok) {
      if (x.row) { const v = rowsToVendas(r.cols, [x.row])[0]; S.vmap.set(v.id, v); if (S.data) upsertRecent(v); }
      tirarDaFila(item);
    } else if (S.queue.includes(item)) naoAceito(item, erroServidor(x.error));
  });
  S.ver++; updateChrome();
  return true;
}
async function pushItem(item) {
  if (item.type === 'venda') {
    const r = await api('salvarVenda', { venda: item.venda, assinatura: item.assinatura || undefined });
    if (r.row) { const v = rowsToVendas(r.cols, [r.row])[0]; S.vmap.set(v.id, v); if (S.data) upsertRecent(v); }
  } else if (item.type === 'excluirVenda') {
    await api('excluirVenda', { id: item.id });
    S.vmap.delete(item.id);
    if (S.data) S.data.vendas = S.data.vendas.filter(v => v.id !== item.id);
  } else if (item.type === 'motivo') {
    const r = await api('salvarMotivo', { motivo: item.motivo });
    if (S.data) S.data.motivos = S.data.motivos.concat([r.motivo]);
  } else if (item.type === 'solic') {
    const r = await api('solicitar', { solic: item.solic });
    if (S.data && r.solicitacao) S.data.solicitacoes = (S.data.solicitacoes || []).filter(x => x.id_solicitacao !== r.solicitacao.id_solicitacao).concat([r.solicitacao]);
  } else if (item.type === 'cnpj') {
    const r = await api('salvarCnpj', { id: item.id, cnpj: item.cnpj });
    if (S.data && r.loja) { const i = S.data.lojas.findIndex(l => l.IdLoja === r.loja.IdLoja); if (i >= 0) S.data.lojas[i] = r.loja; }
  } else if (item.type === 'loja') {
    const r = await api('salvarLoja', { loja: item.loja, logo: item.logo || undefined });
    if (S.data && r.loja) {
      const i = S.data.lojas.findIndex(l => l.IdLoja === r.loja.IdLoja);
      if (i >= 0) S.data.lojas[i] = r.loja; else S.data.lojas.push(r.loja);
      if (item.logo) { S.logos[r.loja.IdLoja] = { path: r.loja.Logo, data: item.logo }; persistLogos(); }
    }
  }
}
function upsertRecent(v) {
  const i = S.data.vendas.findIndex(x => x.id === v.id);
  if (v.data >= S.data.corte) { if (i >= 0) S.data.vendas[i] = v; else S.data.vendas.push(v); }
  const st = S.data.stats[v.loja] || (S.data.stats[v.loja] = { ultima: '', total: 0 });
  if (i < 0) st.total++;
  if (v.hora > st.ultima) st.ultima = v.hora;
}

let logosBusy = false;
async function loadLogos() {
  if (logosBusy || !S.user || (!DEMO && !navigator.onLine)) return;
  // busca logos novos; os que não foram encontrados são tentados de novo a cada 30 min
  const falta = lojasAll().filter(l => { const g = S.logos[l.IdLoja]; return l.Logo && (!g || g.path !== l.Logo || (!g.data && Date.now() - (g.at || 0) > 30 * 60e3)); }).map(l => l.IdLoja);
  if (!falta.length) return;
  logosBusy = true;
  try {
    for (let i = 0; i < falta.length; i += 10) {
      const r = await api('logos', { ids: falta.slice(i, i + 10) });
      Object.keys(r.logos).forEach(id => { S.logos[id] = Object.assign({}, r.logos[id], { at: Date.now() }); });
      await persistLogos();
      refresh(true);
    }
  } catch (e) { /* tenta de novo na próxima sincronização */ }
  logosBusy = false;
}

/* Busca no servidor o histórico completo de uma loja / um mês antigo */
async function ensureLoja(id) {
  if (S.lojaFetched.has(id) || (!DEMO && !navigator.onLine)) return;
  S.lojaFetched.add(id);
  const eu = S.user.id;
  try {
    const r = await api('vendas', { loja: id });
    if (!S.user || S.user.id !== eu) return;
    rowsToVendas(r.cols, r.rows).forEach(v => S.vmap.set(v.id, v));
    S.ver++; refresh();
  } catch (e) { S.lojaFetched.delete(id); }
}
async function ensureMes(m) {
  if (!S.data || m + '-01' >= S.data.corte || S.mesFetched.has(m) || (!DEMO && !navigator.onLine)) return;
  S.mesFetched.add(m);
  S.loadingMes = m; refresh();
  const eu = S.user.id;
  try {
    const r = await api('vendas', { de: m + '-01', ate: m + '-' + pad(daysIn(m)) });
    if (!S.user || S.user.id !== eu) return;
    rowsToVendas(r.cols, r.rows).forEach(v => S.vmap.set(v.id, v));
    S.ver++;
  } catch (e) { S.mesFetched.delete(m); toast('Não foi possível carregar ' + mesNome(m)); }
  S.loadingMes = ''; refresh();
}

/* ============================ Navegação ============================ */
let refreshT = null;
let histOk = true;
function cur() { return S.stack[S.stack.length - 1]; }
function go(v, p = {}) {
  clearTimeout(refreshT);
  S.stack.push({ v, p });
  try { history.pushState({ d: S.stack.length }, ''); } catch (e) { histOk = false; }
  render(); window.scrollTo(0, 0);
}
function replace(v, p = {}) { clearTimeout(refreshT); S.stack[S.stack.length - 1] = { v, p }; render(); window.scrollTo(0, 0); }
function back() {
  if (S.stack.length <= 1) return;
  if (histOk) { try { history.back(); return; } catch (e) { /* segue */ } }
  S.stack.pop(); render();
}
window.addEventListener('popstate', () => {
  if (S.stack.length > 1) { S.stack.pop(); render(); }
});
function tab(v) {
  const n = S.stack.length - 1;
  S.stack = [{ v, p: {} }];
  if (n > 0 && histOk) { try { history.go(-n); } catch (e) { /* ignora */ } }
  render(); window.scrollTo(0, 0);
}

let toastT = null;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3200);
}

/* ============================ Marca, tema e configurações ============================ */
const SELO = (c, s = 4) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="34" fill="none" stroke="${c}" stroke-width="${s}"/><path d="M32 55 Q39 47 46 46.5 Q50 46.3 51.5 43 Q54 37 55 29 Q56 23 58.5 23 Q61 23 61 29 Q61 45 63 54 Q63.7 57.2 64.3 59.1" fill="none" stroke="${c}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 67 Q47 56 71 60" fill="none" stroke="${c}" stroke-width="${s}" stroke-linecap="round"/></svg>`;
const SHOP_LOGO = window.SHOP_LOGO || 'icons/shopping-logo.png';

function temaAtual() { try { return localStorage.getItem('tema') || 'auto'; } catch (e) { return S.temaMem || 'auto'; } }
function aplicarTema(t) {
  const root = document.documentElement;
  if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t); else root.removeAttribute('data-theme');
  const escuro = t === 'dark' || (t !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', escuro ? '#11392f' : '#17705c');
}
function setTema(t) { S.temaMem = t; try { if (t === 'auto') localStorage.removeItem('tema'); else localStorage.setItem('tema', t); } catch (e) { /* só nesta sessão */ } aplicarTema(t); }

const CFG_PADRAO = { rota_dias: 30, pts_prazo: 10, pts_atraso_curto: 5, pts_atraso_longo: 2, pts_motivo: 3, pts_correcao: -5, pts_exclusao: -10, pts_sequencia: 5, pts_conquista: 20, desafio_titulo: '', desafio_tipo: 'prazo', desafio_meta: 90, desafio_ate: '',
  div_limite: 5, mapa_vendas_verm: 30000, mapa_vendas_verde: 80000, mapa_m2_verm: 600, mapa_m2_verde: 1500, mapa_cresc_verm: 0, mapa_cresc_verde: 10, mapa_div_verde: 2, mapa_div_verm: 5, abl_total: 0, cto_limite: 12, aviso_dias: 10 };
const cfg = k => (S.data && S.data.config && k in S.data.config) ? S.data.config[k] : CFG_PADRAO[k];
/* Quantos dias para trás contam como atraso (config do master), limitado aos dados guardados no aparelho */
function janelaAtraso() {
  let n = Math.max(1, Math.min(60, Math.round(+cfg('rota_dias') || 30)));
  if (S.data && S.data.corte) n = Math.min(n, diasEntre(today(), S.data.corte));
  return Math.max(1, n);
}
/* Lojas eventuais (Mercado Produtor, eventos…): só são esperadas dentro do período definido pelo master */
const ehEventual = l => !!l && l.Operacao === 'Eventual';
/* intervalos em que a eventual opera: [[início, fim ('' = sem fim)], …] */
function periodosDe(l) {
  if (l && l.Periodos) return String(l.Periodos).split(';').map(p => p.split('..')).filter(p => /^\d{4}-\d{2}-\d{2}$/.test(p[0])).map(p => [p[0], p[1] || '']);
  return l && l.Inicio ? [[l.Inicio, l.Fim || '']] : [];
}
const diaSemanaDe = ymd => new Date(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10)).getDay();
const diasSemanaDe = l => (l && l.DiasSemana ? String(l.DiasSemana).split(',').filter(x => /^[0-6]$/.test(x)).map(Number) : []);
const noPeriodo = (l, dia) => periodosDe(l).some(([a, b]) => dia >= a && (!b || dia <= b));
function lojaEsperada(l, dia) {
  if (!l || l['Situação'] === 'Inativo') return false;
  if (!ehEventual(l)) return true;
  if (!noPeriodo(l, dia)) return false;
  const ds = diasSemanaDe(l);
  return !ds.length || ds.includes(diaSemanaDe(dia.slice(0, 10)));
}
const NOMES_DIA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
/* editor de períodos (tela da loja, só o master): estado em edição até salvar */
function perEstado(l) {
  if (!S.ui.perEd || S.ui.perEd.id !== l.IdLoja) { const ps = periodosDe(l); S.ui.perEd = { id: l.IdLoja, rows: ps.length ? ps.map(p => p.slice()) : [['', '']], dias: diasSemanaDe(l) }; }
  return S.ui.perEd;
}
function editorPeriodos(l) {
  const E = perEstado(l), id = esc(l.IdLoja);
  const mud = JSON.stringify([E.rows.filter(r => r[0] || r[1]), E.dias.slice().sort()]) !== JSON.stringify([periodosDe(l), diasSemanaDe(l).slice().sort()]);
  return `<span class="muted" style="font-size:12.5px">A eventual só conta como pendente nos dias em que opera: dentro dos períodos abaixo e, se marcar, só nos dias da semana escolhidos.</span>
    <div style="display:grid;gap:6px">${E.rows.map((r, i) => `<div class="per-linha">
      <label class="field" style="gap:2px;margin:0"><span style="font-size:12px;font-weight:700">${E.rows.length > 1 ? 'Período ' + (i + 1) + ': de' : 'De'}</span><input class="input" type="date" data-per="${i}" data-k="0" data-id="${id}" value="${esc(r[0])}" ></label>
      <label class="field" style="gap:2px;margin:0"><span style="font-size:12px;font-weight:700">até</span><input class="input" type="date" data-per="${i}" data-k="1" data-id="${id}" value="${esc(r[1])}" ></label>
      <button class="btn" data-act="perDel" data-id="${id}" data-i="${i}" aria-label="Tirar este período" style="min-height:42px;padding:6px 8px">${ICON.x}</button></div>`).join('')}
      <button class="btn" data-act="perAdd" data-id="${id}" style="min-height:38px;justify-self:start">${ICON.plus}Outro período</button>
      <span class="muted" style="font-size:12px">"até" em branco = continua operando (só no último período).</span></div>
    <div style="display:grid;gap:6px"><b style="font-size:13px">Abre só nestes dias da semana</b>
      <div class="dias-sem">${[1, 2, 3, 4, 5, 6, 0].map(k => `<button type="button" data-act="perDia" data-id="${id}" data-d="${k}" aria-pressed="${E.dias.includes(k)}">${NOMES_DIA[k]}</button>`).join('')}</div>
      <span class="muted" style="font-size:12px">${E.dias.length ? diasSemanaTxt({ DiasSemana: E.dias.join(',') }) + ' dentro dos períodos' : 'Nenhum marcado = todos os dias dos períodos.'}</span></div>
    <div style="display:grid;grid-template-columns:${mud ? 'minmax(0,1fr) minmax(0,1.4fr)' : 'minmax(0,1fr)'};gap:8px">${mud ? `<button class="btn" data-act="perDesfazer">Desfazer</button>` : ''}<button class="btn ${mud ? 'primary' : ''}" data-act="salvarPeriodo" data-id="${id}" ${mud ? '' : 'disabled'}>${ICON.check}${mud ? 'Salvar datas' : 'Datas salvas'}</button></div>`;
}
function diasSemanaTxt(l) {
  const ds = diasSemanaDe(l); if (!ds.length) return '';
  const o = [1, 2, 3, 4, 5, 6, 0].filter(d => ds.includes(d)).map(d => NOMES_DIA[d]);
  return 'só ' + (o.length > 1 ? o.slice(0, -1).join(', ') + ' e ' + o[o.length - 1] : o[0]);
}
function periodoTxt(l, completo) {
  if (!ehEventual(l)) return '';
  const ps = periodosDe(l);
  if (!ps.length) return 'sem período definido';
  const um = ([a, b]) => b ? (a === b ? dShort(a) : `${dShort(a)} a ${dShort(b)}`) : `desde ${dShort(a)}`;
  let t;
  if (ps.length === 1) t = 'opera ' + (ps[0][1] ? 'de ' : '') + um(ps[0]);
  else if (completo || ps.length <= 2) t = 'opera ' + ps.map(um).join(' e ');
  else { const h = today(); const prox = ps.find(([a, b]) => !b || b >= h); t = `${ps.length} períodos` + (prox ? ` · ${prox[0] <= h ? 'agora' : 'próximo'}: ${um(prox)}` : ' · já terminaram'); }
  const ds = diasSemanaTxt(l);
  return t + (ds ? ' · ' + ds : '');
}
/* eventual entra na rota se o período cruza a janela de atrasos */
const naRota = l => {
  if (!l || l['Situação'] === 'Inativo' || l.Rota === 'Não') return false;
  if (!ehEventual(l)) return true;
  if (!l.Inicio || l.Inicio > ontem()) return false;
  return !l.Fim || l.Fim >= addDias(ontem(), -janelaAtraso());
};
const lojasRota = () => lojasAll().filter(naRota);
function diasEsperadosNoMes(l, mes) {
  if (!l || l['Situação'] === 'Inativo') return 0;
  const nd = daysIn(mes);
  if (!ehEventual(l)) return nd;
  let n = 0; for (let i = 1; i <= nd; i++) if (lojaEsperada(l, mes + '-' + pad(i))) n++;
  return n;
}
const addDias = (ymd, n) => { const d = new Date(ymd.slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + n); return ymdOf(d); };
const diasEntre = (a, b) => Math.round((Date.parse(a.slice(0, 10) + 'T12:00:00Z') - Date.parse(b.slice(0, 10) + 'T12:00:00Z')) / 864e5);

/* ============================ Fotos dos auditores ============================ */
function audInfo(nomeOuId) {
  const lists = [((S.data && S.data.auditores) || []), S.auditoresLogin || [], S.audList || []];
  for (const l of lists) { const a = l.find(x => x.nome === nomeOuId || x.id === nomeOuId); if (a) return a; }
  return null;
}
function audAvatar(nomeOuId, size = 38) {
  const a = audInfo(nomeOuId);
  const nome = a ? a.nome : (audNome(nomeOuId) || '?');
  const src = a && a.foto && S.fotos[a.foto];
  const st = `width:${size}px;height:${size}px;border-radius:50%;font-size:${Math.round(size * .36)}px;flex:none;`;
  return src ? `<span class="avatar" style="${st}"><img src="${src}" alt="" style="object-fit:cover"></span>`
    : `<span class="avatar" style="${st}background:hsl(${hueOf(nome)} 42% 38%)">${esc(initials(nome))}</span>`;
}
let fotosBusy = false;
const fotosSem = new Set();   // não encontradas: tenta de novo só na próxima abertura do app
async function loadFotos() {
  if (fotosBusy || (!DEMO && !navigator.onLine)) return;
  const paths = new Set();
  [((S.data && S.data.auditores) || []), S.auditoresLogin || [], S.audList || []].forEach(l => l.forEach(a => { if (a.foto && !S.fotos[a.foto] && !fotosSem.has(a.foto)) paths.add(a.foto); }));
  if (!paths.size) return;
  fotosBusy = true;
  try {
    const todas = Array.from(paths);
    for (let i = 0; i < todas.length; i += 20) {   // o servidor manda até 20 por vez
      const parte = todas.slice(i, i + 20);
      const r = await api('fotosAuditores', { paths: parte }, { auth: false });
      parte.forEach(p => { if (r.fotos && r.fotos[p]) S.fotos[p] = r.fotos[p]; else fotosSem.add(p); });
    }
    await KV.set('fotos', S.fotos);
    const senha = $('#senha') ? $('#senha').value : '';
    refresh(true);
    if (senha) setTimeout(() => { if ($('#senha')) $('#senha').value = senha; }, 300);
  } catch (e) { /* tenta depois */ }
  fotosBusy = false;
}

/* ============================ Nova versão do app ============================ */
async function checkUpdate() {
  if (DEMO || location.protocol !== 'https:') return;
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const j = await r.json();
    if (j.version && verLt(APP_VERSION, j.version)) { S.updateAvail = j.version; updateChrome(true); }
  } catch (e) { /* sem internet */ }
}
/* A versão nova é baixada inteira antes de trocar: se a internet cair no meio, o app continua abrindo com a atual */
async function doUpdate() {
  toast('Atualizando o app…');
  try {
    const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
    if (reg) {
      const trocou = new Promise(res => navigator.serviceWorker.addEventListener('controllerchange', () => res(true), { once: true }));
      await reg.update();
      const nova = reg.installing || reg.waiting;
      if (nova) {
        const falhou = new Promise(res => nova.addEventListener('statechange', () => { if (nova.state === 'redundant') res(false); }));
        const ok = await Promise.race([trocou, falhou, new Promise(res => setTimeout(() => res(false), 60e3))]);
        if (!ok) return toast('Não deu para baixar a versão nova agora. Tente com um sinal melhor.');
      } else if (sessionStorage.getItem('upd') === S.updateAvail) {
        // já tentou e continua na antiga: descarta a cópia guardada e baixa tudo de novo
        const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('auditoria-v')).map(k => caches.delete(k)));
      }
      sessionStorage.setItem('upd', S.updateAvail);
    }
  } catch (e) { return toast('Não deu para baixar a versão nova agora. Tente com um sinal melhor.'); }
  location.reload();
}

/* ============================ Atrasos e rota de coleta ============================ */
const PISO_ORD = p => { const m = String(p || '').match(/^L(\d+)$/i); return m ? +m[1] : 50; };
function ordemRota(a, b) {
  return PISO_ORD(a.Piso) - PISO_ORD(b.Piso) || String(a.Piso).localeCompare(String(b.Piso)) || String(a.Luc).localeCompare(String(b.Luc), 'pt-BR', { numeric: true });
}
function diasAtrasados(lojaId, n) {
  const M = merged();
  const mot = M.motDias.get(lojaId) || new Set();
  const l = lojaById(lojaId);
  const out = [];
  const d = new Date();
  for (let i = 1; i <= n; i++) {
    d.setDate(d.getDate() - 1);
    const k = ymdOf(d);
    if (lojaEsperada(l, k) && !M.byLojaData.has(lojaId + '|' + k) && !mot.has(k)) out.push(k);
  }
  return out.sort();   // mais antigo primeiro
}
function lojasAtivas() { return lojasAll().filter(l => l['Situação'] !== 'Inativo'); }
function proximaPendente(lojaId, data, modo) {
  if (modo !== 'dia') {
    // rota / atrasadas: termina os dias da mesma loja e segue para a próxima loja da rota
    const n = modo === 'atrasadas' && S.ui.atrasoDias ? Math.min(S.ui.atrasoDias, janelaAtraso()) : janelaAtraso();
    const mesma = naRota(lojaById(lojaId)) ? diasAtrasados(lojaId, n) : [];
    const ord = lojasRota().sort(ordemRota);
    const todas = ord.map(l => ({ l, d: diasAtrasados(l.IdLoja, n) })).filter(x => x.d.length);
    const total = todas.reduce((s, x) => s + x.d.length, 0);
    if (mesma.length) return { loja: lojaById(lojaId), data: mesma[0], resta: total, modo };
    if (!todas.length) return { resta: 0, modo };
    const idx = ord.findIndex(l => l.IdLoja === lojaId);
    const prox = todas.find(x => ord.indexOf(x.l) > idx) || todas[0];
    return { loja: prox.l, data: prox.d[0], resta: total, modo };
  }
  const M = merged();
  const ord = lojasRota().sort(ordemRota);
  const pend = ord.filter(l => lojaEsperada(l, data) && !M.byLojaData.has(l.IdLoja + '|' + data) && !temMotivo(l.IdLoja, data));
  if (!pend.length) return { resta: 0, modo, data };
  const idx = ord.findIndex(l => l.IdLoja === lojaId);
  const depois = pend.find(l => ord.indexOf(l) > idx) || pend[0];
  return { loja: depois, data, resta: pend.length, modo };
}

/* Alerta de valor fora do padrão: compara com a mediana da loja */
function foraDoPadrao(lojaId, data, valor, ignorarId) {
  if (valor === 0) return { msg: 'A venda está <b>zerada</b>. Confirme se a loja realmente não vendeu nada neste dia.' };
  const dow = new Date(data + 'T12:00:00').getDay();
  const hist = merged().list.filter(v => v.loja === lojaId && v.id !== ignorarId && v.data !== data && +v.vendas > 0).sort((a, b) => b.data.localeCompare(a.data));
  let base = hist.filter(v => new Date(v.data + 'T12:00:00').getDay() === dow).slice(0, 8);
  let ref;
  if (dow === 0) ref = 'nos últimos domingos'; else if (dow === 6) ref = 'nos últimos sábados'; else ref = 'nas últimas ' + DOW[dow] + 's-feiras';
  if (base.length < 3) { base = hist.slice(0, 20); ref = 'nos últimos lançamentos'; }
  if (base.length < 3) return null;
  const vals = base.map(v => +v.vendas).sort((a, b) => a - b);
  const med = vals.length % 2 ? vals[(vals.length - 1) / 2] : (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2;
  if (valor > med * 5) return { msg: `<b>${money(valor)}</b> é ${Math.round(valor / med)} vezes maior que o normal desta loja (cerca de <b>${money(med)}</b> ${ref}). Confira se não sobrou um zero ou se a vírgula está certa.` };
  if (valor < med * 0.2) return { msg: `<b>${money(valor)}</b> está muito abaixo do normal desta loja (cerca de <b>${money(med)}</b> ${ref}). Confira se não faltou um dígito.` };
  return null;
}

/* ============================ Componentes ============================ */
function avatar(loja, size) {
  const lg = loja && S.logos[loja.IdLoja];
  const st = size ? ` style="width:${size}px;height:${size}px"` : '';
  if (lg && lg.data) return `<span class="avatar"${st}><img src="${lg.data}" alt=""></span>`;
  const nome = loja ? loja.NomeFantasia : '?';
  return `<span class="avatar"${st} style="${size ? `width:${size}px;height:${size}px;` : ''}background:hsl(${hueOf(nome)} 42% 38%)">${esc(initials(nome))}</span>`;
}

function topbar({ title, sub = '', backBtn = false, actions = '', search = '' }) {
  const sc = cur(); if (sc && sc.v === 'painel' && sc.p && sc.p.aba && sc.p.aba !== 'home') backBtn = true;   // seção do Painel: volta para os cartões
  const pend = S.queue.length;
  const syncCls = S.syncing ? ' spin' : '';
  const offline = !DEMO && !navigator.onLine;
  const nErr = S.queue.filter(q => q.error).length;
  return `<header class="top"><div class="wrap">
    ${S.semEspaco ? '<div class="demo-banner gutter" style="background:var(--bad);color:#fff;font-weight:700">O celular não conseguiu guardar o último lançamento (memória cheia?). Não feche o app até aparecer como enviado.</div>' : ''}
    ${nErr && sc.v !== 'mais' ? `<button class="demo-banner gutter" data-tab="mais" style="display:block;width:100%;border:0;background:var(--bad);color:#fff;font-weight:700">${nErr > 1 ? nErr + ' itens não foram aceitos' : '1 item não foi aceito'} pela planilha. Toque para ver.</button>` : ''}
    ${DEMO ? '<div class="demo-banner gutter">Demonstração com dados de exemplo — senha de todos: 1234 · Renato é o master</div>' : ''}
    ${S.updateAvail ? `<button class="demo-banner gutter" data-act="doUpdate" style="display:block;width:100%;border:0;background:var(--brand-strong);color:var(--surface);font-weight:700">Nova versão ${esc(S.updateAvail)} disponível. Toque aqui para atualizar.</button>` : ''}
    ${S.serverOld ? '<div class="demo-banner gutter">O código da planilha (Code.gs) está desatualizado. Atualize o Apps Script para a versão ' + MIN_SERVER + '.</div>' : ''}
    <div class="top-row gutter">
      ${backBtn ? `<button class="icon-btn" data-act="back" aria-label="Voltar">${ICON.back}</button>` : ''}
      ${backBtn ? '' : `<span class="hdr-logo">${SELO('currentColor', 5)}</span>`}
      <h1>${esc(title)}${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</h1>
      ${actions}
      ${S.user && S.data ? `<button class="me-chip" data-tab="mais" aria-label="Conta de ${esc(S.user.nome)}" title="${esc(S.user.nome)}">${audAvatar(S.user.id, 28)}<span>${esc(S.user.nome.split(' ')[0])}</span></button>` : ''}
      <button class="icon-btn${syncCls}" data-act="sync" id="syncBtn" aria-label="Sincronizar" title="${offline ? 'Sem internet' : 'Sincronizar'}">${offline ? ICON.cloudOff : ICON.sync}${pend ? `<span class="sync-dot">${pend}</span>` : ''}</button>
    </div>${search}</div></header>`;
}

function navbar(active) {
  const it = isConsulta() ? [['painel', 'Painel', ICON.chart], ['lojas', 'Lojas', ICON.store], ['mais', 'Conta', ICON.user]]
    : [['rota', 'Rota', ICON.route], ['lojas', 'Lojas', ICON.store], ['historico', 'Histórico', ICON.hist]].concat(isMaster() ? [['painel', 'Painel', ICON.chart]] : []).concat([['mais', 'Conta', ICON.user]]);
  return `<nav class="nav" style="grid-template-columns:repeat(${it.length},1fr)">${it.map(([k, l, i]) => `<button data-tab="${k}" ${active === k ? 'aria-current="page"' : ''}>${i}<span>${l}</span></button>`).join('')}</nav>`;
}

function statusPill(kind) {
  if (kind === 'ok') return `<span class="status st-ok">${ICON.check}Lançado</span>`;
  if (kind === 'pend') return `<span class="status st-pend">${ICON.clock}Na fila</span>`;
  if (kind === 'mot') return `<span class="status st-mot">${ICON.note}Motivo</span>`;
  if (kind === 'err') return `<span class="status st-no">${ICON.x}Recusado</span>`;
  return `<span class="status st-no">${ICON.x}Pendente</span>`;
}

/* ============================ Cálculos ============================ */
function lojaInfo(l, ref) {
  const M = merged();
  const v = M.byLojaData.get(l.IdLoja + '|' + ref);
  const mes = ref.slice(0, 7);
  const dias = (M.diasMes.get(l.IdLoja + '|' + mes) || new Set()).size;
  const st = (S.data && S.data.stats[l.IdLoja]) || { ultima: '', total: 0 };
  let ultima = st.ultima;
  for (const q of S.queue) if (q.type === 'venda' && q.venda.Loja === l.IdLoja && q.hora > ultima) ultima = q.hora;
  let kind = v ? (v._error ? 'err' : v._pending ? 'pend' : 'ok') : 'no';
  if (!v && temMotivo(l.IdLoja, ref)) kind = 'mot';
  return { venda: v, dias, total: daysIn(mes), ultima, kind };
}

/* ============================ Telas ============================ */
const VIEWS = {};

/* ---------- Lojas ---------- */
VIEWS.lojas = () => {
  const ref = S.ui.ref || ontem();
  const refLabel = ref === ontem() ? 'Ontem' : ref === today() ? 'Hoje' : dBR(ref);
  const solPend = isMaster() ? solicAll().filter(solicAberta).length : 0;
  const busca = norm(S.ui.busca);
  const visiveis = lojasAll().filter(l => (isMaster() && S.ui.inativas) || l['Situação'] !== 'Inativo');
  const eventuais = visiveis.filter(ehEventual);
  const modoEv = S.ui.filtro === 'eventuais';
  // eventual fora do período não aparece nas listas do dia (só no filtro "Eventuais")
  const ativas = visiveis.filter(l => !ehEventual(l) || lojaEsperada(l, ref));
  const nAtr = S.ui.atrasoDias ? Math.min(S.ui.atrasoDias, janelaAtraso()) : janelaAtraso();
  const mk = l => ({ l, i: lojaInfo(l, ref), atr: naRota(l) ? diasAtrasados(l.IdLoja, nAtr) : [] });
  const infosAtivas = ativas.map(mk);
  const infos = modoEv ? eventuais.map(mk) : infosAtivas;
  const lanc = infosAtivas.filter(x => x.i.kind === 'ok' || x.i.kind === 'pend').length;
  const atrLojas = infosAtivas.filter(x => x.atr.length).length;
  const atrDias = infosAtivas.reduce((s, x) => s + x.atr.length, 0);
  const modoAtr = S.ui.filtro === 'atrasadas';
  const pisos = Array.from(new Set(lojasAll().map(l => l.Piso).filter(Boolean))).sort();
  let list = infos.filter(x => {
    if (S.ui.piso && x.l.Piso !== S.ui.piso) return false;
    if (S.ui.filtro === 'pendentes' && (x.i.kind === 'ok' || x.i.kind === 'pend')) return false;
    if (S.ui.filtro === 'lancadas' && !(x.i.kind === 'ok' || x.i.kind === 'pend')) return false;
    if (modoAtr && !x.atr.length) return false;
    if (busca && !norm(x.l.NomeFantasia + ' ' + x.l.Luc + ' ' + x.l.Segmento + ' ' + x.l.Categoria + ' ' + x.l.Contrato).includes(busca)) return false;
    return true;
  });
  const ord = S.ui.ordem;
  list.sort((a, b) => {
    if (modoAtr) return b.atr.length - a.atr.length || ordemRota(a.l, b.l);
    if (modoEv) return (lojaEsperada(b.l, ref) - lojaEsperada(a.l, ref)) || a.l.NomeFantasia.localeCompare(b.l.NomeFantasia, 'pt-BR');
    if (ord === 'nome') return a.l.NomeFantasia.localeCompare(b.l.NomeFantasia, 'pt-BR');
    if (ord === 'coleta') return (a.i.ultima || '').localeCompare(b.i.ultima || '');
    if (ord === 'dias') return a.i.dias - b.i.dias || a.l.NomeFantasia.localeCompare(b.l.NomeFantasia, 'pt-BR');
    return String(a.l.Luc).localeCompare(String(b.l.Luc), 'pt-BR', { numeric: true });
  });
  const pct = ativas.length ? Math.round(lanc / ativas.length * 100) : 0;
  const pendCount = ativas.length - lanc;

  const search = S.ui.buscaAberta || S.ui.busca ? `<div class="search gutter"><input id="busca" type="search" placeholder="Buscar por nome, LUC, segmento…" value="${esc(S.ui.busca)}" autocomplete="off"></div>` : '';
  const html = `
  ${topbar({ title: 'Lojas', sub: CFG.nomeShopping || '', actions: `${isMaster() ? `<button class="icon-btn" data-act="novaLoja" aria-label="Cadastrar nova loja" title="Cadastrar nova loja">${ICON.plus}</button>` : ''}<button class="icon-btn" data-act="toggleBusca" aria-label="Buscar">${ICON.search}</button>`, search })}
  <main><div class="wrap">
    <div class="gutter section" style="display:grid;gap:10px">
      ${solPend ? `<button class="alert warn" data-act="verSolic" style="border:0;text-align:left;width:100%"><div><b>${solPend} solicitaç${solPend > 1 ? 'ões' : 'ão'} de alteração</b> aguardando sua aprovação. Toque para ver.</div></button>` : ''}
      ${modoAtr ? `<div class="alert ${atrDias ? 'warn' : 'ok'}"><div>${atrDias ? `<b>${atrLojas} loja${atrLojas > 1 ? 's' : ''}</b> com dias sem lançamento nos últimos ${nAtr} dias (${atrDias} dia${atrDias > 1 ? 's' : ''} no total). Toque em <b>+ Lançar</b> para começar pelo dia mais antigo; depois de salvar, o app leva ao próximo.` : `Nenhuma loja com dias em atraso nos últimos ${nAtr} dias.`}</div></div>` : ''}
      ${modoEv ? `<div class="alert warn"><div><b>Lojas eventuais</b> (Mercado Produtor, eventos, feiras): só contam como pendentes dentro do período em que operam${isMaster() ? '. Defina o início e o fim na tela de cada loja' : ''}. Aqui dá para lançar a venda de qualquer dia em que ela abriu.</div></div>` : ''}
      <div class="card today" ${modoAtr || modoEv ? 'hidden' : ''}>
        <div class="today-head">
          <div class="today-big num">${lanc}<small> de ${ativas.length} lojas lançadas</small></div>
          <label class="date-chip">${ICON.cal.replace('<svg', '<svg width="16" height="16"')}${esc(refLabel)}<input type="date" id="refDate" value="${ref}" max="${today()}" aria-label="Data de referência"></label>
        </div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="muted" style="font-size:13px">Vendas de ${esc(diaLongo(ref))}. ${pendCount ? pendCount + ' loja' + (pendCount > 1 ? 's' : '') + ' sem lançamento.' : 'Todas as lojas lançadas.'}</div>
      </div>
      <div class="chips" role="group" aria-label="Filtros">
        ${isMaster() ? `<button class="chip" data-act="novaLoja" style="border-color:var(--brand);color:var(--brand)">+ Nova loja</button>` : ''}
        <button class="chip" data-filtro="todas" aria-pressed="${S.ui.filtro === 'todas'}">Todas<b>${ativas.length}</b></button>
        <button class="chip" data-filtro="pendentes" aria-pressed="${S.ui.filtro === 'pendentes'}">Pendentes<b>${pendCount}</b></button>
        <button class="chip" data-filtro="lancadas" aria-pressed="${S.ui.filtro === 'lancadas'}">Lançadas<b>${lanc}</b></button>
        <button class="chip" data-filtro="atrasadas" aria-pressed="${modoAtr}">Atrasadas<b>${atrLojas}</b></button>
        ${eventuais.length ? `<button class="chip" data-filtro="eventuais" aria-pressed="${modoEv}">Eventuais<b>${eventuais.length}</b></button>` : ''}
        ${modoAtr ? `<select class="chip" id="fAtraso" aria-label="Período">${Array.from(new Set([7, 15, 30, 60, nAtr])).filter(n => n <= janelaAtraso() || n === nAtr).sort((a, b) => a - b).map(n => `<option value="${n}" ${nAtr === n ? 'selected' : ''}>Últimos ${n} dias</option>`).join('')}</select>` : ''}
        <select class="chip" id="fPiso" aria-label="Piso"><option value="">Todos os pisos</option>${pisos.map(p => `<option ${S.ui.piso === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
        <select class="chip" id="fOrdem" aria-label="Ordenar">
          ${[['luc', 'Ordem: LUC'], ['nome', 'Ordem: Nome'], ['coleta', 'Coleta mais antiga'], ['dias', 'Menos dias lançados']].map(([k, l]) => `<option value="${k}" ${ord === k ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        ${isMaster() ? `<button class="chip" data-act="toggleInativas" aria-pressed="${S.ui.inativas}">Mostrar inativas</button>` : ''}
      </div>
    </div>
    <div class="list">
      ${list.length ? list.map((x) => { const { l, i } = x; return `
      <div class="store" role="button" tabindex="0" data-loja="${esc(l.IdLoja)}">
        ${avatar(l)}
        <div class="store-main">
          <div class="store-name">${esc(l.NomeFantasia)}${l['Situação'] === 'Inativo' ? ' <span class="badge">inativa</span>' : l.Rota === 'Não' ? ' <span class="badge" style="background:var(--soft);color:var(--muted)">fora da rota</span>' : ''}</div>
          <div class="store-meta">${ehEventual(l) ? `<b style="color:var(--warn)">Eventual</b> · ${esc(periodoTxt(l))}` : `LUC ${esc(l.Luc)} · ${esc(l.Piso || '—')} · ${esc(l.Segmento || l.Categoria || '')}`}</div>
          <div class="store-prog num"><span class="bar"><i style="width:${Math.round(i.dias / i.total * 100)}%"></i></span>${i.dias}/${i.total} dias · ${i.ultima ? 'coleta ' + esc(dShort(i.ultima) + ' ' + i.ultima.slice(11, 16)) : 'sem coleta'}</div>
        </div>
        <div class="store-side">
          ${modoAtr ? `<span class="status st-no">Faltam ${x.atr.length}</span>${isConsulta() ? '' : `<button class="quick" data-registrar="${esc(l.IdLoja)}" data-data="${x.atr[0]}" data-modo="atrasadas">+ Lançar ${dShort(x.atr[0])}</button>`}`
            : modoEv && !lojaEsperada(l, ref) ? `<span class="status" style="background:var(--soft);color:var(--muted)">${noPeriodo(l, ref) ? 'Não abre hoje' : 'Fora do período'}</span>${isConsulta() ? '' : `<button class="quick" data-registrar="${esc(l.IdLoja)}" data-data="${ref}" data-modo="dia">+ Venda</button>`}`
            : `${statusPill(i.kind)}${i.kind === 'ok' || i.kind === 'pend' || i.kind === 'err' || isConsulta() ? '' : `<button class="quick" data-registrar="${esc(l.IdLoja)}" data-data="${ref}" data-modo="dia">+ Venda</button>`}`}
        </div>
      </div>`; }).join('') : `<div class="empty">${ICON.store}<div>${modoAtr ? 'Nenhuma loja em atraso.' : modoEv ? 'Nenhuma loja eventual.' : 'Nenhuma loja encontrada.'}</div></div>`}
    </div>
  </div></main>
  ${isConsulta() ? '' : `<button class="fab" data-registrar="" data-data="${ref}" data-modo="dia">${ICON.plus}Registrar venda</button>`}
  ${navbar('lojas')}`;
  return { html };
};

/* ---------- Minha rota de hoje ---------- */
VIEWS.rota = () => {
  if (isConsulta()) return VIEWS.painel();
  const ontemD = ontem();
  const rl = lojasRota().sort(ordemRota);
  const jan = janelaAtraso();
  const itens = rl.map(l => ({ l, d: diasAtrasados(l.IdLoja, jan) }));
  const pend = itens.filter(x => x.d.length);
  const itOntem = itens.filter(x => lojaEsperada(x.l, ontemD));
  const ontemFeitas = itOntem.filter(x => !x.d.includes(ontemD)).length;
  const totOntem = itOntem.length;
  const nEv = lojasAtivas().filter(ehEventual).length;
  const atrasos = itens.reduce((s, x) => s + x.d.filter(k => k !== ontemD).length, 0);
  const pct = totOntem ? Math.round(ontemFeitas / totOntem * 100) : 0;
  const prox = pend[0];
  const fora = lojasAtivas().filter(l => !ehEventual(l) && l.Rota === 'Não').length;
  const porPiso = {};
  pend.forEach(x => { const p = x.l.Piso || 'Sem piso'; (porPiso[p] = porPiso[p] || []).push(x); });
  const chipDias = ds => {
    const o = ds.includes(ontemD) ? '<span class="status st-no">Ontem</span>' : '';
    const outros = ds.filter(k => k !== ontemD);
    return `<span class="status st-mot">Faltam ${ds.length} dia${ds.length > 1 ? 's' : ''}</span>` + o +
      (outros.length ? `<span class="muted" style="font-size:12px;align-self:center">${outros.length === 1 ? 'atraso: ' + dShort(outros[0]) : 'mais antigo: ' + dShort(outros[0])}</span>` : '');
  };
  const html = `
  ${topbar({ title: 'Minha rota de hoje', sub: diaLongo(today()).replace(/^./, c => c.toUpperCase()) })}
  <main><div class="wrap">
    <div class="gutter section" style="display:grid;gap:12px">
      ${avisoFilaOutros()}
      ${isMaster() && solicAll().some(solicAberta) ? `<button class="alert warn" data-act="verSolic" style="border:0;text-align:left;width:100%"><div><b>Há solicitações de alteração</b> aguardando sua aprovação. Toque para ver.</div></button>` : ''}
      <div class="card today">
        <div class="today-head"><div class="today-big num">${ontemFeitas}<small> de ${totOntem} lojas com a venda de ontem</small></div></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="muted" style="font-size:13px">${atrasos ? `E mais <b>${atrasos}</b> lançamento${atrasos > 1 ? 's' : ''} em atraso nos últimos ${jan} dias.` : `Nenhum atraso nos últimos ${jan} dias.`}</div>
      </div>
      ${prox ? `<button class="btn primary" style="min-height:64px;font-size:16.5px;display:grid;grid-template-columns:auto 1fr auto;text-align:left;gap:12px" data-act="proxRota" data-pl="${esc(prox.l.IdLoja)}" data-pd="${prox.d[0]}">
        ${ICON.dollar}<span style="min-width:0"><span style="display:block">Lançar próxima loja</span><span style="display:block;font-weight:600;font-size:13.5px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(prox.l.NomeFantasia)} · ${esc(prox.l.Piso || '')} · venda de ${dShort(prox.d[0])}</span></span>${ICON.right}</button>`
      : `<div class="alert ok"><div><b>Rota concluída.</b> Todas as lojas da rota estão em dia.</div></div>`}
    </div>
    ${Object.keys(porPiso).sort((a, b) => PISO_ORD(a) - PISO_ORD(b) || a.localeCompare(b)).map(p => `
      <div class="group-h"><span>${esc(p)}</span><span>${porPiso[p].length} loja${porPiso[p].length > 1 ? 's' : ''}</span></div>
      <div class="list">${porPiso[p].map(x => `<div class="store" role="button" tabindex="0" data-loja="${esc(x.l.IdLoja)}">
        ${avatar(x.l)}
        <div class="store-main"><div class="store-name">${esc(x.l.NomeFantasia)}</div><div class="store-meta">LUC ${esc(x.l.Luc)} · ${esc(x.l.Segmento || x.l.Categoria || '')}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${chipDias(x.d)}</div></div>
        <div class="store-side"><button class="quick" data-registrar="${esc(x.l.IdLoja)}" data-data="${x.d[0]}" data-modo="rota" title="Começa pelo dia mais antigo">+ Lançar ${dShort(x.d[0])}</button></div>
      </div>`).join('')}</div>`).join('')}
    <div class="gutter section" style="display:grid;gap:8px">
      <div class="muted" style="font-size:12.5px">A rota mostra as lojas sem a venda de ontem e as que estão com dias em atraso (últimos ${jan} dias), na ordem de piso e LUC. O botão de cada loja abre sempre o dia mais antigo que falta. Dias com motivo registrado não contam como atraso. Lojas eventuais só entram nos dias do período em que operam.${fora ? ` ${fora} loja${fora > 1 ? 's' : ''} fora da rota.` : ''}</div>
      ${nEv ? `<button class="btn" data-act="verEventuais">${ICON.store}Lojas eventuais (${nEv})</button>` : ''}
      ${isMaster() ? `<button class="btn" data-act="rotaConfig">${ICON.route}Escolher lojas da rota</button>` : ''}
    </div>
  </div></main>
  ${navbar('rota')}`;
  return { html };
};

function rotaConfigResumo() {
  const n = lojasAtivas().filter(l => (S.rotaEdit[l.IdLoja] || l.Rota || 'Sim') !== 'Não').length;
  return `${n} de ${lojasAtivas().length} lojas na rota`;
}
VIEWS.rotaConfig = () => {
  const ls = lojasAtivas().sort(ordemRota);
  const grupos = {};
  ls.forEach(l => { const p = l.Piso || 'Sem piso'; (grupos[p] = grupos[p] || []).push(l); });
  const html = `
  ${topbar({ title: 'Lojas da rota', backBtn: true })}
  <main class="form-main"><div class="wrap">
    <div class="gutter section"><div class="alert warn"><div>Desmarque as lojas que o auditor <b>não visita todos os dias</b>. Elas saem da rota diária e da contagem de atrasos, mas continuam na lista de Lojas e podem ser lançadas normalmente.</div></div>
    <div class="field" style="margin-top:14px"><label for="rotaDias">Contar como atraso os últimos quantos dias?</label>
      <select id="rotaDias">${[7, 15, 30, 45, 60].map(n => `<option value="${n}" ${+cfg('rota_dias') === n ? 'selected' : ''}>${n} dias</option>`).join('')}</select>
      <div class="hint">Vale para a rota de todos os auditores e para o filtro "Atrasadas".</div></div>
    <div style="font-weight:700;margin-top:12px" id="rotaCount">${rotaConfigResumo()}</div></div>
    ${Object.keys(grupos).sort((a, b) => PISO_ORD(a) - PISO_ORD(b) || a.localeCompare(b)).map(p => `<div class="group-h"><span>${esc(p)}</span></div>
      <div class="list">${grupos[p].map(l => `<label class="row" style="grid-template-columns:auto 1fr auto;cursor:pointer">${avatar(l, 38)}<div><div class="t">${esc(l.NomeFantasia)}</div><div class="s">LUC ${esc(l.Luc)} · ${esc(l.Tipo || '')}</div></div>
        <input type="checkbox" class="switch" data-rotachk="${esc(l.IdLoja)}" ${(S.rotaEdit[l.IdLoja] || l.Rota || 'Sim') !== 'Não' ? 'checked' : ''} aria-label="${esc(l.NomeFantasia)} na rota"></label>`).join('')}</div>`).join('')}
    <div class="gutter" id="rotaErr" style="padding-top:12px"></div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveRota">${ICON.check}Salvar rota</button></div>`;
  return { html, form: true };
};
async function saveRota() {
  const mud = {};
  Object.keys(S.rotaEdit || {}).forEach(id => { const l = lojaById(id); if (l && (l.Rota || 'Sim') !== S.rotaEdit[id]) mud[id] = S.rotaEdit[id]; });
  const dias = +$('#rotaDias').value;
  const mudouDias = dias !== +cfg('rota_dias');
  if (!Object.keys(mud).length && !mudouDias) return back();
  if (!DEMO && !navigator.onLine) { $('#rotaErr').innerHTML = '<div class="alert bad">Alterar a rota precisa de internet.</div>'; return; }
  const btn = $('[data-act="saveRota"]'); btn.disabled = true;
  try {
    if (Object.keys(mud).length) { const r = await api('salvarRota', { mudancas: mud }); if (S.data) S.data.lojas = r.lojas; }
    if (mudouDias) { const r2 = await api('salvarConfig', { valores: { rota_dias: dias } }); if (S.data) S.data.config = r2.config; }
    S.ver++; await persist();
    toast('Rota atualizada.');
    back();
  } catch (e) { $('#rotaErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; }
}

/* ---------- Gamificação (por enquanto só o master vê) ---------- */
const CONQUISTAS = [
  { k: 'madrugador', ic: '🌅', nome: 'Madrugador', desc: '10 lançamentos antes das 11h no mesmo dia' },
  { k: 'maofirme', ic: '✋', nome: 'Mão firme', desc: '30 lançamentos seguidos sem nenhuma correção aprovada' },
  { k: 'rota', ic: '🗺️', nome: 'Rota completa', desc: 'Todas as lojas da rota de um piso (com 3 lojas ou mais) lançadas no mesmo dia' },
  { k: 'zerou', ic: '🧹', nome: 'Zerou atrasadas', desc: 'Terminar um dia de trabalho sem nenhum atraso na rota nos últimos 7 dias' },
  { k: 'maratona', ic: '🏃', nome: 'Maratonista', desc: '50 lançamentos no mesmo dia' },
  { k: 'precisao', ic: '🎯', nome: 'Precisão 100%', desc: 'Fechar o mês com 100 lançamentos ou mais e nenhuma correção (conta quando o mês termina)' }
];
const REGRAS = [
  ['prazo', 'pts_prazo', 'Venda lançada no prazo', 'até 1 dia depois da data da venda'],
  ['curto', 'pts_atraso_curto', 'Venda lançada com 2 ou 3 dias de atraso', ''],
  ['longo', 'pts_atraso_longo', 'Venda lançada com 4 dias ou mais de atraso', ''],
  ['motivo', 'pts_motivo', 'Motivo registrado', 'quando a loja não passou a venda'],
  ['correcao', 'pts_correcao', 'Correção aprovada em um lançamento seu', ''],
  ['exclusao', 'pts_exclusao', 'Exclusão aprovada', 'lançamento indevido'],
  ['sequencia', 'pts_sequencia', 'Dia de sequência, a partir do 3º dia', 'dia trabalhado em que a venda de ontem de todas as lojas da rota estava lançada'],
  ['conquista', 'pts_conquista', 'Conquista desbloqueada', 'cada conquista conta uma vez por mês']
];

let gameCache = { key: '', val: null };
function gamificacao(mes) {
  const key = mes + '|' + S.ver + '|' + S.queue.length + '|' + JSON.stringify((S.data && S.data.config) || {}) + '|' + today();
  if (gameCache.key === key) return gameCache.val;
  const M = merged();
  const rotaLs = lojasRota();
  const hoje = today();
  const reg = new Map();      // loja|data -> dia do primeiro registro
  for (const v of M.list) { const k = v.loja + '|' + v.data; const h = String(v.hora || '').slice(0, 10) || v.data; if (!reg.has(k) || h < reg.get(k)) reg.set(k, h); }
  const motReg = new Map();   // mesma regra da rota (diasDoMotivo)
  for (const m of motivosAll()) { const d0 = m.data.slice(0, 10); diasDoMotivo(m).forEach(dd => { const k = m.loja + '|' + dd; if (!motReg.has(k) || d0 < motReg.get(k)) motReg.set(k, d0); }); }
  const coberto = (id, dia, ate) => { const r = reg.get(id + '|' + dia); if (r && r <= ate) return true; const m = motReg.get(id + '|' + dia); return !!(m && m <= ate); };
  const aprov = solicAll().filter(x => x.Status === 'Aprovada');
  const corrigidas = new Set(aprov.map(x => x.VendaId));
  const jog = {};
  const J = n => jog[n] || (jog[n] = { nome: n, pts: 0, itens: { prazo: 0, curto: 0, longo: 0, motivo: 0, correcao: 0, exclusao: 0, sequencia: 0, conquista: 0 }, lanc: [], dias: new Set(), conq: {}, prog: {} });
  for (const v of M.list) {
    const h = String(v.hora || ''); if (!h.startsWith(mes)) continue;
    const j = J(audNome(v.auditor) || '(sem auditor)'); j.lanc.push(v); j.dias.add(h.slice(0, 10));
    const at = diasEntre(h, v.data);
    if (at <= 1) j.itens.prazo++; else if (at <= 3) j.itens.curto++; else j.itens.longo++;
  }
  for (const m of motivosAll()) if (m.data.startsWith(mes)) J(audNome(m.auditor) || m.auditor).itens.motivo++;
  for (const x of aprov) {
    if (!String(x.DataResolucao || '').startsWith(mes)) continue;
    const v = M.byId.get(x.VendaId) || S.vmap.get(x.VendaId);
    J(v ? audNome(v.auditor) : x.Solicitante).itens[x.Tipo === 'Exclusão' ? 'exclusao' : 'correcao']++;
  }
  const porPiso = {};
  rotaLs.forEach(l => { (porPiso[l.Piso || '—'] = porPiso[l.Piso || '—'] || []).push(l.IdLoja); });
  const P = { prazo: 'pts_prazo', curto: 'pts_atraso_curto', longo: 'pts_atraso_longo', motivo: 'pts_motivo', correcao: 'pts_correcao', exclusao: 'pts_exclusao', sequencia: 'pts_sequencia', conquista: 'pts_conquista' };
  for (const j of Object.values(jog)) {
    const dias = Array.from(j.dias).sort();
    let seq = 0, max = 0;
    for (const D of dias) {
      if (rotaLs.length && rotaLs.every(l => !lojaEsperada(l, addDias(D, -1)) || coberto(l.IdLoja, addDias(D, -1), D))) { seq++; if (seq >= 3) j.itens.sequencia++; } else seq = 0;
      max = Math.max(max, seq);
    }
    j.seqAtual = seq; j.seqMax = max;
    const porDia = {};
    j.lanc.forEach(v => { const d0 = v.hora.slice(0, 10); (porDia[d0] = porDia[d0] || []).push(v); });
    const cedo = Math.max(0, ...Object.values(porDia).map(a => a.filter(v => v.hora.slice(11, 13) < '11').length));
    const maxDia = Math.max(0, ...Object.values(porDia).map(a => a.length));
    let run = 0, best = 0;
    j.lanc.slice().sort((a, b) => a.hora.localeCompare(b.hora)).forEach(v => { if (corrigidas.has(v.id)) run = 0; else { run++; best = Math.max(best, run); } });
    let rotaOk = false, rotaBest = 0;
    for (const arr of Object.values(porDia)) {
      const grp = {};
      arr.forEach(v => { const l = lojaById(v.loja); if (!l) return; const k = v.data + '|' + (l.Piso || '—'); (grp[k] = grp[k] || new Set()).add(v.loja); });
      for (const [k, set] of Object.entries(grp)) {
        const tot = porPiso[k.split('|')[1]] || [];
        if (tot.length >= 3) { const c = tot.filter(id => set.has(id)).length; rotaBest = Math.max(rotaBest, c / tot.length); if (c === tot.length) rotaOk = true; }
      }
    }
    let zer = false;
    for (const D of dias) {
      let falta = false;
      for (let i = 1; i <= 7 && !falta; i++) { const dd = addDias(D, -i); for (const l of rotaLs) if (lojaEsperada(l, dd) && !coberto(l.IdLoja, dd, D)) { falta = true; break; } }
      if (!falta && rotaLs.length) { zer = true; break; }
    }
    const corr = j.itens.correcao + j.itens.exclusao;
    const fechado = mes < hoje.slice(0, 7);
    j.conq = { madrugador: cedo >= 10, maofirme: best >= 30, rota: rotaOk, zerou: zer, maratona: maxDia >= 50, precisao: fechado && j.lanc.length >= 100 && corr === 0 };
    j.prog = { madrugador: [cedo, 10], maofirme: [best, 30], rota: [Math.round(rotaBest * 100), 100], zerou: [zer ? 1 : 0, 1], maratona: [maxDia, 50], precisao: [corr ? 0 : j.lanc.length, 100] };
    j.itens.conquista = Object.values(j.conq).filter(Boolean).length;
    j.precisao = j.lanc.length ? Math.max(0, Math.round((1 - corr / j.lanc.length) * 1000) / 10) : null;
    j.pontualidade = j.lanc.length ? Math.round(j.itens.prazo / j.lanc.length * 100) : null;
    j.pts = Object.keys(P).reduce((t, k) => t + j.itens[k] * (+cfg(P[k]) || 0), 0);
    j.hoje = (porDia[hoje] || []).length;
  }
  const lista = Object.values(jog).filter(j => j.lanc.length || j.itens.motivo || j.itens.correcao || j.itens.exclusao).sort((a, b) => b.pts - a.pts || b.lanc.length - a.lanc.length);
  // equipe
  const totLanc = lista.reduce((t, j) => t + j.lanc.length, 0);
  const totPrazo = lista.reduce((t, j) => t + j.itens.prazo, 0);
  const ontemD = ontem();
  const rotaOntem = rotaLs.filter(l => lojaEsperada(l, ontemD));
  const ontemOk = rotaOntem.filter(l => coberto(l.IdLoja, ontemD, hoje)).length;
  const atrasosAgora = rotaLs.reduce((t, l) => t + diasAtrasados(l.IdLoja, janelaAtraso()).length, 0);
  const val = { lista, totLanc, pctPrazo: totLanc ? Math.round(totPrazo / totLanc * 100) : 0, ontemOk, rotaTotal: rotaOntem.length, atrasosAgora, P };
  gameCache = { key, val };
  return val;
}

function painelAbas() { return ''; }

function desafioCard(g, mes) {
  const t = String(cfg('desafio_titulo') || '').trim();
  if (!t) return `<div class="card" style="padding:14px 16px;display:grid;gap:6px"><b>Desafio do mês</b><span class="muted" style="font-size:13.5px">Nenhum desafio definido. Crie um em Regras e pontuação.</span></div>`;
  const tipo = cfg('desafio_tipo'), meta = +cfg('desafio_meta') || 0, ate = cfg('desafio_ate');
  let atual, pct, txt;
  if (tipo === 'atrasos') { atual = g.atrasosAgora; pct = atual === 0 ? 100 : Math.max(0, 100 - atual); txt = atual === 0 ? 'Meta atingida: nenhum atraso na rota.' : `Faltam ${atual} lançamento${atual > 1 ? 's' : ''} em atraso para zerar.`; }
  else if (tipo === 'lancamentos') { atual = g.totLanc; pct = meta ? Math.min(100, atual / meta * 100) : 0; txt = `${int(atual)} de ${int(meta)} lançamentos no mês.`; }
  else { atual = g.pctPrazo; pct = meta ? Math.min(100, atual / meta * 100) : 0; txt = `${atual}% dos lançamentos no prazo (meta: ${meta}%).`; }
  return `<div class="card" style="padding:14px 16px;display:grid;gap:8px">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>🏁 ${esc(t)}</b>${ate ? `<span class="muted" style="font-size:12.5px">até ${esc(dBR(ate))}</span>` : ''}</div>
    <div class="bar"><i style="width:${pct.toFixed(0)}%"></i></div><span class="muted" style="font-size:13px">${esc(txt)}</span></div>`;
}

VIEWS.equipe = () => {
  const mesAtual = today().slice(0, 7), mesAnt = addMonth(mesAtual, -1);
  const mes = S.ui.gameMes === mesAnt ? mesAnt : mesAtual;
  const g = gamificacao(mes);
  const medalhas = j => CONQUISTAS.filter(c => j.conq[c.k]).map(c => `<span title="${esc(c.nome)}">${c.ic}</span>`).join('');
  const html = `
  ${topbar({ title: 'Painel', sub: 'Equipe e pontuação' })}
  <main><div class="wrap">
    <div class="gutter" style="padding-top:14px;display:grid;gap:12px">${painelAbas()}
      <div class="alert warn" style="font-size:13px"><div>Só você (master) vê esta tela por enquanto. Os pontos são calculados com os dados da planilha.</div></div>
      <div class="chips" style="padding-block:0">${[[mesAtual, 'Este mês'], [mesAnt, 'Mês passado']].map(([k, l]) => `<button class="chip" data-gmes="${k}" aria-pressed="${mes === k}">${l} · ${MESES[+k.slice(5) - 1]}</button>`).join('')}</div>
      ${desafioCard(g, mes)}
      ${mes === mesAtual ? `<div class="kpis">
        <div class="kpi"><span class="l">Meta do dia</span><span class="v num">${g.ontemOk}/${g.rotaTotal}</span><span class="d muted">lojas da rota com a venda de ontem</span></div>
        <div class="kpi"><span class="l">Atrasos na rota</span><span class="v num">${g.atrasosAgora}</span><span class="d muted">últimos ${janelaAtraso()} dias</span></div>
      </div>` : ''}
    </div>
    <div class="section">
      <h3 class="h2 gutter">Ranking de ${esc(MESES[+mes.slice(5) - 1])}</h3>
      <div class="list">${g.lista.map((j, i) => `<button class="row" style="grid-template-columns:28px auto 1fr auto;gap:12px" data-jog="${esc(j.nome)}">
        <span class="num" style="font-weight:800;font-size:18px;color:${i === 0 ? 'var(--warn)' : 'var(--muted)'}">${i + 1}º</span>
        ${audAvatar(j.nome, 42)}
        <div><div class="t">${esc(j.nome)} <span style="font-size:15px">${medalhas(j)}</span></div>
        <div class="s">${j.lanc.length} lanç.${j.pontualidade != null ? ` · ${j.pontualidade}% no prazo` : ''}${j.precisao != null ? ` · precisão ${String(j.precisao).replace('.', ',')}%` : ''}${j.seqAtual >= 2 ? ` · 🔥 ${j.seqAtual} dias` : ''}${mes === mesAtual ? ` · hoje ${j.hoje}` : ''}</div></div>
        <div class="v num" style="font-size:20px">${int(j.pts)}<small>pontos</small></div></button>`).join('') || '<div class="empty">Sem lançamentos neste mês.</div>'}</div>
    </div>
    <div class="gutter section"><button class="btn" style="width:100%" data-act="regras">${ICON.chart}Regras e pontuação</button></div>
  </div></main>
  ${navbar('painel')}`;
  return { html };
};

VIEWS.jogador = (p) => {
  const g = gamificacao(p.mes);
  const j = g.lista.find(x => x.nome === p.nome);
  if (!j) return { html: topbar({ title: 'Auditor', backBtn: true }) + '<main><div class="empty">Sem dados neste mês.</div></main>' };
  const pos = g.lista.indexOf(j) + 1;
  const html = `
  ${topbar({ title: j.nome, sub: 'Desempenho de ' + mesNome(p.mes), backBtn: true })}
  <main><div class="wrap">
    <div class="gutter" style="display:flex;gap:16px;align-items:center;padding-block:18px">${audAvatar(j.nome, 72)}
      <div><div class="num" style="font-size:34px;font-weight:800;line-height:1">${int(j.pts)} <span style="font-size:15px;color:var(--muted)">pontos</span></div>
      <div class="muted">${pos}º lugar no ranking${j.seqAtual >= 2 ? ` · 🔥 ${j.seqAtual} dias de sequência` : ''}</div></div></div>
    <div class="gutter"><div class="kpis">
      <div class="kpi"><span class="l">Lançamentos</span><span class="v num">${j.lanc.length}</span></div>
      <div class="kpi"><span class="l">Dias trabalhados</span><span class="v num">${j.dias.size}</span></div>
      <div class="kpi"><span class="l">No prazo</span><span class="v num">${j.pontualidade == null ? '—' : j.pontualidade + '%'}</span></div>
      <div class="kpi"><span class="l">Precisão</span><span class="v num">${j.precisao == null ? '—' : String(j.precisao).replace('.', ',') + '%'}</span></div>
    </div></div>
    <div class="section"><h3 class="h2 gutter">De onde vieram os pontos</h3>
      <div class="list">${REGRAS.map(([k, ck, nome]) => { const q = j.itens[k], v = +cfg(ck) || 0; return `<div class="row" style="grid-template-columns:1fr auto"><div><div class="t" style="white-space:normal;font-weight:600">${esc(nome)}</div><div class="s">${q} × ${v > 0 ? '+' : ''}${v}</div></div><div class="v num ${q * v < 0 ? 'down' : q * v > 0 ? 'up' : ''}">${q * v > 0 ? '+' : ''}${int(q * v)}</div></div>`; }).join('')}
      <div class="row" style="grid-template-columns:1fr auto"><div class="t">Total</div><div class="v num">${int(j.pts)}</div></div></div></div>
    <div class="section"><h3 class="h2 gutter">Conquistas</h3>
      <div class="list">${CONQUISTAS.map(c => { const [a, b] = j.prog[c.k] || [0, 1]; const ok = j.conq[c.k]; return `<div class="row" style="grid-template-columns:auto 1fr auto;gap:12px;${ok ? '' : 'opacity:.75'}"><span style="font-size:26px;${ok ? '' : 'filter:grayscale(1)'}">${c.ic}</span>
        <div><div class="t">${esc(c.nome)}</div><div class="s" style="white-space:normal">${esc(c.desc)}</div>${ok ? '' : `<div class="bar" style="height:5px;margin-top:6px"><i style="width:${Math.min(100, a / b * 100).toFixed(0)}%"></i></div>`}</div>
        <div class="v">${ok ? '<span class="status st-ok">Conquistada</span>' : `<span class="muted num" style="font-size:12.5px">${c.k === 'rota' ? a + '%' : c.k === 'zerou' ? '' : Math.min(a, b) + '/' + b}</span>`}</div></div>`; }).join('')}</div></div>
  </div></main>`;
  return { html };
};

VIEWS.regras = () => {
  const m = isMaster();
  const html = `
  ${topbar({ title: 'Regras e pontuação', backBtn: true })}
  <main class="${m ? 'form-main' : ''}"><div class="wrap">
    <div class="gutter section muted" style="font-size:13.5px">Cada auditor soma pontos no mês pelo que faz no app. O ranking zera no início de cada mês. Os pontos valem também para os lançamentos antigos, então ao mudar um valor tudo é recalculado.</div>
    <div class="section"><h3 class="h2 gutter">O que vale pontos</h3>
      <div class="list">${REGRAS.map(([k, ck, nome, det]) => `<div class="row" style="grid-template-columns:1fr auto;gap:12px"><div><div class="t" style="white-space:normal;font-weight:600">${esc(nome)}</div>${det ? `<div class="s" style="white-space:normal">${esc(det)}</div>` : ''}</div>
        ${m ? `<input class="input num" data-cfg="${ck}" value="${esc(cfg(ck))}" inputmode="numeric" style="width:84px;min-height:44px;text-align:center;font-weight:800;padding:8px">` : `<b class="num ${+cfg(ck) < 0 ? 'down' : 'up'}">${+cfg(ck) > 0 ? '+' : ''}${cfg(ck)}</b>`}</div>`).join('')}</div>
      ${m ? '<div class="gutter hint muted" style="font-size:12.5px;margin-top:6px">Use número negativo para tirar pontos (ex.: -5).</div>' : ''}</div>
    <div class="section"><h3 class="h2 gutter">Conquistas (${cfg('pts_conquista') > 0 ? '+' : ''}${cfg('pts_conquista')} cada)</h3>
      <div class="list">${CONQUISTAS.map(c => `<div class="row" style="grid-template-columns:auto 1fr;gap:12px"><span style="font-size:24px">${c.ic}</span><div><div class="t">${esc(c.nome)}</div><div class="s" style="white-space:normal">${esc(c.desc)}</div></div></div>`).join('')}</div></div>
    ${m ? `<div class="gutter section"><h3 class="h2">Desafio do mês</h3>
      <div class="fields" style="padding-block:4px">
        <div class="field"><label for="dTit">Título</label><input class="input" id="dTit" value="${esc(cfg('desafio_titulo'))}" placeholder="Ex.: Zerar os atrasos do L3"></div>
        <div class="field"><label for="dTipo">Como medir</label><select id="dTipo">${[['prazo', '% dos lançamentos no prazo'], ['lancamentos', 'Número de lançamentos da equipe no mês'], ['atrasos', `Zerar os atrasos da rota (últimos ${janelaAtraso()} dias)`]].map(([k, l]) => `<option value="${k}" ${cfg('desafio_tipo') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label for="dMeta">Meta</label><input class="input num" id="dMeta" inputmode="numeric" value="${esc(cfg('desafio_meta'))}"><div class="hint">Para "% no prazo", use a porcentagem (ex.: 90). Para "zerar atrasos", a meta é ignorada.</div></div>
        <div class="field"><label for="dAte">Prazo final</label><input class="input" type="date" id="dAte" value="${esc(cfg('desafio_ate'))}"></div>
        <div class="hint">Deixe o título em branco para não ter desafio.</div>
      </div><div id="regErr"></div></div>` : ''}
  </div></main>
  ${m ? `<div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveRegras">${ICON.check}Salvar regras</button></div>` : ''}`;
  return { html, form: m };
};
async function saveRegras() {
  if (!DEMO && !navigator.onLine) { $('#regErr').innerHTML = '<div class="alert bad">Alterar as regras precisa de internet.</div>'; return; }
  const valores = {};
  let erro = '';
  $$('[data-cfg]').forEach(i => { const v = i.value.trim().replace(',', '.'); if (!/^-?\d+(\.\d+)?$/.test(v)) erro = 'Use apenas números nos pontos.'; valores[i.dataset.cfg] = +v; });
  if (erro) { $('#regErr').innerHTML = `<div class="alert bad">${erro}</div>`; return; }
  Object.assign(valores, { desafio_titulo: $('#dTit').value.trim(), desafio_tipo: $('#dTipo').value, desafio_meta: +($('#dMeta').value || 0), desafio_ate: $('#dAte').value });
  const btn = $('[data-act="saveRegras"]'); btn.disabled = true;
  try {
    const r = await api('salvarConfig', { valores });
    if (S.data) S.data.config = r.config;
    S.ver++; await persist();
    toast('Regras salvas. Pontos recalculados.');
    back();
  } catch (e) { $('#regErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; }
}

/* ---------- CNPJ da loja: o auditor digita uma vez; depois só o master altera ---------- */
const cnpjLimpo = c => String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
/* dígitos verificadores (módulo 11); vale também para o CNPJ com letras (cada caractere = código ASCII − 48) */
function cnpjValido(c) {
  c = cnpjLimpo(c);
  if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1{13}$/.test(c)) return false;
  const dv = n => { const p = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; let s = 0; for (let i = 0; i < n; i++) s += (c.charCodeAt(i) - 48) * p[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === +c[12] && dv(13) === +c[13];
}
function cnpjFmt(c) { c = cnpjLimpo(c).slice(0, 14); let o = ''; for (let i = 0; i < c.length; i++) { if (i === 2 || i === 5) o += '.'; if (i === 8) o += '/'; if (i === 12) o += '-'; o += c[i]; } return o; }
const cnpjFila = id => S.queue.find(q => q.type === 'cnpj' && q.id === id);
function cardCnpj(l) {
  const q = cnpjFila(l.IdLoja);
  const tem = q ? q.cnpj : l.CNPJ;
  const editando = S.ui.cnpjEdit === l.IdLoja;
  if (!tem && isConsulta()) return '';
  if (tem && !editando) {
    // ainda não conferido na Receita: tenta de novo sozinho (uma vez por sessão)
    if (!q && !l.CNPJConferido && !isConsulta() && (DEMO || navigator.onLine)) reconferirCnpj(l);
    const sit = q ? '' : l.CNPJSituacao;
    return `<div class="gutter" style="margin-bottom:12px"><div class="card" style="padding:12px 14px;display:grid;gap:4px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><span class="muted" style="font-size:12.5px;font-weight:700">CNPJ</span>${sit ? `<span class="status ${sit === 'ATIVA' ? 'st-ok' : 'st-no'}">${esc(sit.charAt(0) + sit.slice(1).toLowerCase())}</span>` : ''}</div>
      <div class="num" style="font-size:18px;font-weight:800;letter-spacing:.01em">${esc(cnpjFmt(tem))}</div>
      ${!q && l.RazaoSocial ? `<div style="font-size:13.5px">${esc(l.RazaoSocial)}</div>` : ''}
      <div class="muted" style="font-size:12px">${q ? (q.error ? '' : 'Aguardando envio para a planilha') : l.CNPJConferido ? 'Conferido na Receita em ' + dBR(l.CNPJConferido) : 'Ainda não conferido na Receita: o app tenta de novo sozinho'}${!q && l.CNPJPor ? ' · cadastrado por ' + esc(l.CNPJPor) : ''}</div>
      ${q && q.error ? `<div class="alert bad" style="font-size:13px"><div><b>Não foi salvo:</b> ${esc(q.error.replace(/^CNPJ_TRAVADO: /, ''))}</div><button data-act="descartar" data-qid="${q.qid}">Descartar</button></div>` : ''}
      ${sit && sit !== 'ATIVA' ? `<div class="alert warn" style="font-size:12.5px">Na Receita este CNPJ está "${esc(sit.toLowerCase())}". Confira se é o da loja.</div>` : ''}
      ${isMaster() && !q ? `<button class="btn" data-act="cnpjEditar" data-id="${esc(l.IdLoja)}" style="margin-top:6px;min-height:40px">${ICON.edit}Alterar CNPJ</button>` : ''}
    </div></div>`;
  }
  return `<div class="gutter" style="margin-bottom:12px"><div class="card" style="padding:12px 14px;display:grid;gap:8px">
    <label for="cnpjIn" style="font-weight:700">CNPJ da loja</label>
    <div style="display:grid;grid-template-columns:1fr auto;gap:8px">
      <input class="input num" id="cnpjIn" data-cnpj="${esc(l.IdLoja)}" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="18" placeholder="00.000.000/0000-00" value="${esc(cnpjFmt(S.ui.cnpjTxt && S.ui.cnpjTxt.id === l.IdLoja ? S.ui.cnpjTxt.v : ''))}" style="min-height:46px">
      <button class="btn primary" data-act="cnpjConferir" data-id="${esc(l.IdLoja)}" style="min-height:46px">Conferir</button>
    </div>
    <div id="cnpjRes">${S.ui.cnpjRes && S.ui.cnpjRes.id === l.IdLoja ? S.ui.cnpjRes.html : ''}</div>
    <div class="muted" style="font-size:12px">${editando ? 'O CNPJ novo substitui o atual e a troca fica no Histórico.' : 'Digite uma vez só: depois de salvo, só o master pode alterar.'}${editando ? ` <button class="linkbtn" data-act="cnpjCancelar">Cancelar</button>` : ''}</div>
  </div></div>`;
}
const cnpjReconf = new Map();
async function reconferirCnpj(l) {
  if (Date.now() - (cnpjReconf.get(l.IdLoja) || 0) < 10 * 60e3) return;
  cnpjReconf.set(l.IdLoja, Date.now());
  try {
    const r = await api('salvarCnpj', { id: l.IdLoja, cnpj: l.CNPJ, reconferir: true });
    if (r.conferido && r.loja && S.data) { const i = S.data.lojas.findIndex(x => x.IdLoja === r.loja.IdLoja); if (i >= 0) S.data.lojas[i] = r.loja; S.ver++; persist(); if (cur().v === 'loja') refresh(true); }
  } catch (e) { /* tenta na próxima sessão */ }
}
function cnpjMostra(id, c, html) {
  S.ui.cnpjRes = { id, c, html };
  const b = $('#cnpjRes'), i = $('#cnpjIn');
  if (b && i && i.dataset.cnpj === id && cnpjLimpo(i.value) === c) b.innerHTML = html;
}
async function cnpjConferir(id) {
  const inp = $('#cnpjIn'); if (!inp) return;
  const c = cnpjLimpo(inp.value);
  S.ui.cnpjTxt = { id, v: c };
  const box = { set innerHTML(h) { cnpjMostra(id, c, h); } };
  if (c.length !== 14) { box.innerHTML = '<div class="alert bad" style="font-size:13px">O CNPJ tem 14 caracteres. Confira se digitou todos.</div>'; return; }
  if (!cnpjValido(c)) { box.innerHTML = '<div class="alert bad" style="font-size:13px">CNPJ inválido: os dígitos não batem. Confira os números.</div>'; return; }
  const outra = lojasAll().find(x => x.IdLoja !== id && cnpjLimpo(x.CNPJ) === c);
  const aviso = outra ? `<div class="alert warn" style="font-size:12.5px">Este CNPJ já está em ${esc(outra.NomeFantasia)}. Só salve se as duas lojas forem da mesma empresa e filial.</div>` : '';
  const salvar = rot => `<div style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px"><button class="btn" data-act="cnpjCorrigir">Corrigir</button><button class="btn primary" data-act="cnpjSalvar" data-id="${esc(id)}" data-cnpj="${c}">${ICON.check}${rot}</button></div>`;
  const semConsulta = motivo => { box.innerHTML = `<div class="alert warn" style="font-size:13px">${motivo} Os dígitos estão corretos: você pode salvar, e o app confere na Receita depois.</div>${aviso}${salvar('Salvar assim')}`; };
  if (!DEMO && !navigator.onLine) return semConsulta('Sem internet agora.');
  box.innerHTML = '<div class="loading" style="padding:8px 0">Consultando a Receita…</div>';
  try {
    const r = await api('consultarCnpj', { cnpj: c });
    if (r.naoEncontrado) { box.innerHTML = '<div class="alert bad" style="font-size:13px">Este CNPJ não existe na Receita. Confira os números.</div>'; return; }
    if (r.indisponivel) return semConsulta('A Receita não respondeu agora.');
    const at = String(r.situacao || '').toUpperCase();
    box.innerHTML = `<div style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;display:grid;gap:3px;font-size:13.5px">
      <span class="muted" style="font-size:12px">Na Receita:</span>
      <b>${esc(r.razao || '(sem razão social)')}</b>
      ${r.fantasia ? `<span>Nome fantasia: ${esc(r.fantasia)}</span>` : ''}
      <span>${r.cidade ? esc(r.cidade) + ' · ' : ''}<span class="status ${at === 'ATIVA' ? 'st-ok' : 'st-no'}" style="display:inline-flex">${esc(at ? at.charAt(0) + at.slice(1).toLowerCase() : 'situação não informada')}</span></span>
    </div>
    ${at && at !== 'ATIVA' ? `<div class="alert warn" style="font-size:12.5px">Este CNPJ não está ativo na Receita. Confira se é o da loja.</div>` : ''}${aviso}
    <div style="font-size:13px">É desta loja?</div>${salvar('É desta loja: salvar')}`;
  } catch (e) { semConsulta('Não foi possível consultar a Receita (' + esc(e.message) + ').'); }
}
function cnpjSalvar(id, c) {
  if (!cnpjValido(c)) return toast('CNPJ inválido.');
  enqueue({ type: 'cnpj', id, cnpj: c });
  S.ui.cnpjEdit = ''; S.ui.cnpjTxt = null; S.ui.cnpjRes = null;
  toast('CNPJ salvo.');
  render();
}

/* ---------- Detalhe da loja ---------- */
VIEWS.loja = (p) => {
  const l = lojaById(p.id) || lojasAll().find(x => x.IdLoja === p.id);
  if (!l) return { html: topbar({ title: 'Loja', backBtn: true }) + '<div class="empty">Loja não encontrada.</div>' };
  ensureLoja(l.IdLoja);
  const mes = p.mes || today().slice(0, 7);
  const M = merged();
  const todas = M.list.filter(v => v.loja === l.IdLoja).sort((a, b) => b.data.localeCompare(a.data));
  const doMes = todas.filter(v => v.data.startsWith(mes));
  const tot = doMes.reduce((s, v) => s + (+v.vendas || 0), 0);
  const tk = doMes.reduce((s, v) => s + (+v.ticket || 0), 0);
  const abl = parseFloat(String(l.ABL).replace(',', '.')) || 0;
  const mots = motivosAll().filter(m => m.loja === l.IdLoja).sort((a, b) => b.data.localeCompare(a.data));
  const st = (S.data && S.data.stats[l.IdLoja]) || { total: 0 };
  const totalReg = Math.max(st.total, todas.length);
  const fetched = S.lojaFetched.has(l.IdLoja);
  const cmp = compararLoja(l, mes, todas, doMes);

  // calendário
  const first = new Date(+mes.slice(0, 4), +mes.slice(5, 7) - 1, 1).getDay();
  const nd = daysIn(mes);
  const hoje = today();
  const motDias = M.motDias.get(l.IdLoja) || new Set();
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<span class="day blank"></span>';
  for (let d = 1; d <= nd; d++) {
    const ds = mes + '-' + pad(d);
    const v = M.byLojaData.get(l.IdLoja + '|' + ds);
    let cls = 'day', inner = `${d}`, act = '';
    if (v) { cls += v._pending ? ' mot' : ' ok'; { const txt = int(v.vendas); inner += `<small class="num" style="font-size:${txt.length > 6 ? 7.5 : txt.length > 5 ? 8.5 : 9.5}px;letter-spacing:-.02em">${esc(txt)}</small>`; } act = `data-venda="${esc(v.id)}"`; }
    else if (ds > hoje) { cls += ' fut'; act = 'disabled'; }
    else if (isConsulta()) { cls += lojaEsperada(l, ds) ? ' miss' : ' off'; act = 'disabled'; }
    else if (!lojaEsperada(l, ds) && l['Situação'] !== 'Inativo') { cls += ' off'; act = `data-registrar="${esc(l.IdLoja)}" data-data="${ds}"`; }
    else if (motDias.has(ds)) { cls += ' mot'; inner += '<small>motivo</small>'; act = `data-registrar="${esc(l.IdLoja)}" data-data="${ds}"`; }
    else { cls += ' miss'; act = `data-registrar="${esc(l.IdLoja)}" data-data="${ds}"`; }
    if (ds === hoje) cls += ' sel';
    cells += `<button class="${cls}" ${act} aria-label="${d} de ${MESES[+mes.slice(5, 7) - 1]}">${inner}</button>`;
  }

  const lim = p.lim || 15;
  const html = `
  ${topbar({ title: 'Detalhes da loja', backBtn: true })}
  <main><div class="wrap">
    <div class="hero gutter">
      ${avatar(l)}
      <div style="min-width:0">
        <h2>${esc(l.NomeFantasia)}</h2>
        <div class="tags"><span class="tag">LUC ${esc(l.Luc)}</span><span class="tag">${esc(l.Piso)}</span><span class="tag">${esc(l.Tipo)}</span>${ehEventual(l) ? `<span class="tag">Eventual · ${esc(periodoTxt(l))}</span>` : ''}${l['Situação'] === 'Inativo' ? '<span class="tag">Inativa</span>' : ''}</div>
      </div>
    </div>
    ${cardCnpj(l)}
    <div class="gutter" ${isConsulta() ? 'hidden' : ''}>
      <div class="actions" style="${isMaster() ? '' : 'grid-template-columns:1.4fr 1fr'}">
        <button class="btn primary" data-registrar="${esc(l.IdLoja)}" data-data="">${ICON.dollar}Registrar venda</button>
        <button class="btn" data-act="motivo" data-id="${esc(l.IdLoja)}">${ICON.note}Motivo</button>
        ${isMaster() ? `<button class="btn" data-act="editLoja" data-id="${esc(l.IdLoja)}">${ICON.edit}Editar</button>` : ''}
      </div>
      ${isMaster() ? `<div class="card" style="margin-top:10px;padding:12px 14px;display:grid;gap:12px">
        <label style="display:flex;align-items:center;gap:12px;cursor:pointer"><span style="flex:1"><b>Loja ativa</b><br><span class="muted" style="font-size:12.5px">Inativa some da lista dos auditores, da rota e das pendências.</span></span>
          <input type="checkbox" class="switch" data-lojaflag="Situação" data-id="${esc(l.IdLoja)}" ${l['Situação'] !== 'Inativo' ? 'checked' : ''} aria-label="Loja ativa"></label>
        <label style="display:flex;align-items:center;gap:12px;cursor:pointer"><span style="flex:1"><b>Na rota diária</b><br><span class="muted" style="font-size:12.5px">Desligue se o auditor não passa nela todos os dias.</span></span>
          <input type="checkbox" class="switch" data-lojaflag="Rota" data-id="${esc(l.IdLoja)}" ${l.Rota !== 'Não' ? 'checked' : ''} ${l['Situação'] === 'Inativo' ? 'disabled' : ''} aria-label="Na rota diária"></label>
        <div style="display:grid;gap:8px"><b>Operação</b>
          <div class="seg">${['Fixa', 'Eventual'].map(o => `<button type="button" data-act="setOperacao" data-op="${o}" data-id="${esc(l.IdLoja)}" aria-pressed="${(ehEventual(l) ? 'Eventual' : 'Fixa') === o}">${o}</button>`).join('')}</div>
          ${ehEventual(l) ? editorPeriodos(l) : '<span class="muted" style="font-size:12.5px">Use "Eventual" para Mercado Produtor, feiras e eventos que operam só em alguns períodos.</span>'}
        </div>
      </div>` : ''}
      ${cardMapaLoja(l)}
    </div>
    <div class="gutter section">
      <div class="month-nav" style="margin-bottom:10px">
        <button class="cal-nav" data-act="lojaMes" data-mes="${addMonth(mes, -1)}" aria-label="Mês anterior">${ICON.left}</button>
        <strong>${esc(mesNome(mes))}</strong>
        <button class="cal-nav" data-act="lojaMes" data-mes="${addMonth(mes, 1)}" aria-label="Próximo mês" ${mes >= hoje.slice(0, 7) ? 'disabled' : ''}>${ICON.right}</button>
      </div>
      <div class="kpis">
        <div class="kpi wide"><span class="l">Vendas no mês</span><span class="v num">${money(tot)}</span>${cmp.d(tot, cmp.pm && cmp.pm.v, 'mês ant.')}${cmp.d(tot, cmp.ly && cmp.ly.v, 'ano ant.')}</div>
        <div class="kpi"><span class="l">Tickets</span><span class="v num">${int(tk)}</span>${cmp.d(tk, cmp.pm && cmp.pm.t, 'mês ant.')}${cmp.d(tk, cmp.ly && cmp.ly.t, 'ano ant.')}</div>
        <div class="kpi"><span class="l">Ticket médio</span><span class="v num">${tk ? money(tot / tk) : '—'}</span>${tk ? cmp.d(tot / tk, cmp.pm && cmp.pm.t ? cmp.pm.v / cmp.pm.t : null, 'mês ant.') + cmp.d(tot / tk, cmp.ly && cmp.ly.t ? cmp.ly.v / cmp.ly.t : null, 'ano ant.') : ''}</div>
        <div class="kpi"><span class="l">Venda por m²</span><span class="v num">${abl ? money(tot / abl) : '—'}</span>${abl ? cmp.d(tot / abl, cmp.pm && cmp.pm.v / abl, 'mês ant.') + cmp.d(tot / abl, cmp.ly && cmp.ly.v / abl, 'ano ant.') : ''}</div>
        <div class="kpi wide"><span class="l">Dias lançados</span><span class="v num">${new Set(doMes.map(v => v.data)).size}/${ehEventual(l) ? diasEsperadosNoMes(l, mes) || nd : nd}</span>${ehEventual(l) ? `<span class="d muted">dias esperados no período</span>` : ''}</div>
      </div>
      <div class="muted" style="font-size:12px;margin-top:8px">${esc(cmp.txt)}</div>
    </div>
    ${cardProjMes(l, mes, todas, mots)}
    ${veAnalises() ? cardCom21Loja(l, mes) + cardAluguelLoja(baseContrato(l.Contrato), mes) + cardProjLoja(baseContrato(l.Contrato)) : ''}
    <div class="gutter section">
      <div class="card cal">
        <div class="cal-grid">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span class="cal-dow">${x}</span>`).join('')}${cells}</div>
        <div class="legend"><span><i style="background:var(--ok-soft);border:1px solid var(--ok)"></i>Lançado</span><span><i style="border:1px dashed var(--bad)"></i>Pendente (toque para lançar)</span><span><i style="background:var(--warn-soft);border:1px solid var(--warn)"></i>Motivo / na fila</span>${ehEventual(l) ? '<span><i style="border:1px solid var(--line)"></i>Fora do período</span>' : ''}</div>
      </div>
    </div>
    <div class="section">
      <h3 class="h2 gutter">Lançamentos <span class="num">${int(totalReg)} no total${fetched ? '' : ''}</span></h3>
      <div class="list">
        ${todas.slice(0, lim).map(v => vendaRow(v, { semLoja: true })).join('') || '<div class="empty">Nenhum lançamento.</div>'}
        ${todas.length > lim ? `<button class="more" data-act="lojaMais">Ver mais ${Math.min(30, todas.length - lim)}</button>` : ''}
        ${!fetched && totalReg > todas.length ? '<div class="loading">Carregando histórico completo…</div>' : ''}
      </div>
    </div>
    ${mots.length ? `<div class="section"><h3 class="h2 gutter">Motivos registrados <span>${mots.length}</span></h3><div class="list">${mots.slice(0, 10).map(motivoRow).join('')}</div></div>` : ''}
    <div class="section">
      <h3 class="h2 gutter">Cadastro</h3>
      <dl class="dl">
        ${[['Nome fantasia', l.NomeFantasia], ['LUC', l.Luc], ['Tipo', l.Tipo], ['Categoria', l.Categoria], ['Segmento', l.Segmento], ['Piso', l.Piso], ['Contrato', l.Contrato], ['ABL (m²)', l.ABL === '' ? '' : String(l.ABL).replace('.', ',')], ['Situação', l['Situação']]].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v) || '—'}</dd>`).join('')}
      </dl>
    </div>
  </div></main>`;
  return { html };
};

/* Comparação da loja com o mês anterior e o mesmo mês do ano passado.
   Mês em andamento: compara o mesmo período (dias 1 até o último dia lançado). */
function compararLoja(l, mes, todas, doMes) {
  const atual = mes === today().slice(0, 7);
  const ate = atual ? Math.max(0, ...doMes.map(v => +v.data.slice(8, 10))) || +today().slice(8, 10) : 31;
  const mensal = (S.data && S.data.mensal) || {};
  const tot = (m) => {
    const loc = todas.filter(v => v.data.startsWith(m) && +v.data.slice(8, 10) <= ate);
    const mm = mensal[m] && mensal[m][l.IdLoja];
    if (ate >= 31 && mm) return { v: mm[0], t: mm[1] };
    if (loc.length) return { v: loc.reduce((s, v) => s + (+v.vendas || 0), 0), t: loc.reduce((s, v) => s + (+v.ticket || 0), 0) };
    return null;
  };
  const pmM = addMonth(mes, -1), lyM = addMonth(mes, -12);
  const d = (x, y, lab) => {
    if (y == null || !isFinite(y) || !y) return '';
    const p = (x / y - 1) * 100;
    return `<span class="d ${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% ${lab}</span>`;
  };
  const per = m => atual ? `1–${ate} de ${MESES[+m.slice(5) - 1]}${m.slice(0, 4) !== mes.slice(0, 4) ? '/' + m.slice(0, 4) : ''}` : mesNome(m);
  return { pm: tot(pmM), ly: tot(lyM), d, txt: `Comparação: mês ant. = ${per(pmM)} · ano ant. = ${per(lyM)}.` };
}

function vendaRow(v, o = {}) {
  const loja = lojaById(v.loja);
  const nome = (loja && loja.NomeFantasia) || v.nome || v.loja;
  const t = o.semLoja ? dBR(v.data) : nome;
  if (isConsulta()) { return `<button class="row" data-venda="${esc(v.id)}"><div><div class="t">${esc(t)}</div><div class="s">${esc(o.semLoja ? diaLongo(v.data) : dBR(v.data))}</div></div><div class="v num">${money(v.vendas)}<small>${int(v.ticket)} ticket${+v.ticket === 1 ? '' : 's'}</small></div></button>`; }
  const s = o.reg ? `venda de ${dShort(v.data)} · ${audNome(v.auditor)}${v.resp ? ' · ' + v.resp : ''}`
    : o.semLoja ? `${audNome(v.auditor)}${v.resp ? ' · resp. ' + v.resp : ''}` : `${audNome(v.auditor)}${v.resp ? ' · ' + v.resp : ''}`;
  return `<button class="row" data-venda="${esc(v.id)}">
    <div><div class="t">${esc(t)}${v._pending ? (v._error ? '<span class="badge err">erro</span>' : '<span class="badge">na fila</span>') : solicPendente(v.id) ? '<span class="badge">alteração pedida</span>' : ''}</div><div class="s">${esc(s)}</div></div>
    <div class="v num">${money(v.vendas)}<small>${o.reg ? 'às ' + esc(String(v.hora || '').slice(11, 16)) : int(v.ticket) + ' ticket' + (+v.ticket === 1 ? '' : 's')}</small></div>
  </button>`;
}
function motivoRow(m) {
  const loja = lojaById(m.loja);
  return `<div class="row" style="grid-template-columns:1fr">
    <div><div class="t" style="white-space:normal">${esc(m.motivo)}${m._pending ? '<span class="badge">na fila</span>' : ''}</div>
    <div class="s">${esc(String(m.data).slice(11) === '12:00:00' ? 'venda de ' + dBR(m.data) : dtBR(m.data))} · ${esc(audNome(m.auditor))}${loja ? ' · ' + esc(loja.NomeFantasia) : ''}</div></div></div>`;
}

/* ---------- Detalhe do lançamento ---------- */
VIEWS.venda = (p) => {
  const v = merged().byId.get(p.id) || S.vmap.get(p.id);
  if (!v) return { html: topbar({ title: 'Lançamento', backBtn: true }) + '<main><div class="empty">Este lançamento foi excluído.</div></main>' };
  const loja = lojaById(v.loja) || {};
  const q = S.queue.find(x => x.type === 'venda' && x.venda.VendaId === v.id);
  // auditor pode editar o próprio lançamento enquanto ainda não foi enviado
  const naoEnviado = q && !S.vmap.has(v.id);
  const podeEditar = isMaster() || naoEnviado;
  const sp = solicPendente(v.id);
  const html = `
  ${topbar({ title: 'Lançamento', backBtn: true })}
  <main><div class="wrap">
    <div class="gutter big-value">
      <span class="muted">${esc(loja.NomeFantasia || v.nome)} · ${esc(diaLongo(v.data))}</span>
      <span class="v num">${money(v.vendas)}</span>
      <span class="muted num">${int(v.ticket)} tickets${+v.ticket ? ' · ticket médio ' + money(v.vendas / v.ticket) : ''}</span>
    </div>
    ${q && q.error ? `<div class="gutter" style="margin-bottom:12px"><div class="alert bad"><div><b>Não foi enviado:</b> ${esc(q.error)}</div><button data-act="descartar" data-qid="${q.qid}">Descartar este lançamento</button></div></div>` : ''}
    ${v._pending && !(q && q.error) ? '<div class="gutter" style="margin-bottom:12px"><div class="alert warn">Salvo no aparelho. Será enviado para a planilha assim que houver internet.</div></div>' : ''}
    <dl class="dl">
      ${[['Data', dBR(v.data)], ['Loja', loja.NomeFantasia || v.nome], ['LUC', loja.Luc]].concat(isConsulta() ? [] : [['Auditor', audNome(v.auditor)], ['Responsável', v.resp]]).concat([['Vendas', money(v.vendas)]])
    .concat(partesDe(loja).map((n, i) => ['  ' + n, v['v' + (i + 1)] === '' || v['v' + (i + 1)] == null ? '—' : money(v['v' + (i + 1)])])).concat([['Ticket', int(v.ticket)],
    ['Contrato', v.contrato], ['ABL', v.abl], ['Piso', v.piso], ['Tipo', v.tipo], ['Categoria', v.categoria], ['Segmento', v.segmento]]).concat(isConsulta() ? [] : [['Registrado em', dtBR(v.hora)], ['E-mail', v.email], ['Código', v.id]])
      .map(([k, x]) => `<dt>${k}</dt><dd>${esc(x) || '—'}</dd>`).join('')}
    </dl>
    <div class="gutter section" ${isConsulta() ? 'hidden' : ''}>
      <h3 class="h2">Assinatura</h3>
      <div class="sig-img" id="sigBox">${v._sig ? `<img src="${v._sig}" alt="Assinatura">` : v.assin ? '<span class="muted">Carregando assinatura…</span>' : '<span class="muted">Sem assinatura</span>'}</div>
    </div>
    ${sp ? `<div class="gutter section"><button class="alert warn" data-solic="${esc(sp.id_solicitacao)}" style="border:0;text-align:left;width:100%"><div><b>${sp.Tipo === 'Exclusão' ? 'Exclusão' : 'Alteração'} solicitada</b> por ${esc(sp.Solicitante)}${sp.Tipo === 'Exclusão' ? '' : ': ' + esc(resumoSolic(sp))}. ${isMaster() ? 'Toque para aprovar ou recusar.' : 'Aguardando o master.'}</div></button></div>` : ''}
    ${isConsulta() ? '' : podeEditar ? `<div class="gutter section" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <button class="btn" data-act="editVenda" data-id="${esc(v.id)}">${ICON.edit}Editar</button>
      <button class="btn danger" data-act="askDel" data-id="${esc(v.id)}">${ICON.trash}Excluir</button>
    </div>` : sp ? '' : `<div class="gutter section"><button class="btn" style="width:100%" data-act="pedirAlteracao" data-id="${esc(v.id)}">${ICON.edit}Solicitar alteração</button>
      <div class="hint muted" style="font-size:12.5px;margin-top:8px">Encontrou um erro no valor, na data ou no responsável? Peça a correção; o master aprova e a planilha é ajustada.</div></div>`}
    <div class="gutter" id="delBox" hidden>
      <div class="alert bad"><div>Excluir o lançamento de ${esc(loja.NomeFantasia || '')} em ${esc(dBR(v.data))}? A linha será apagada da planilha.</div>
      <div style="display:flex;gap:10px"><button class="btn danger solid" data-act="delVenda" data-id="${esc(v.id)}">Excluir</button><button class="btn" data-act="cancelDel">Cancelar</button></div></div>
    </div>
  </div></main>`;
  return {
    html,
    mount() {
      if (!v._sig && v.assin && !isConsulta()) {
        api('arquivo', { path: v.assin }).then(r => {
          const b = $('#sigBox'); if (!b) return;
          b.innerHTML = r.data ? `<img src="${r.data}" alt="Assinatura">` : '<span class="muted">Arquivo da assinatura não encontrado no Drive</span>';
        }).catch(() => { const b = $('#sigBox'); if (b) b.innerHTML = '<span class="muted">Assinatura disponível quando houver internet</span>'; });
      }
    }
  };
};

/* ---------- Formulário de venda ---------- */
VIEWS.registrar = (p) => {
  if (isConsulta()) return VIEWS.painel();
  const editing = p.edit ? (merged().byId.get(p.edit) || null) : null;
  const lojaId = editing ? editing.loja : (p.loja || '');
  const data = editing ? editing.data : (p.data || ontem());
  const lojasAtivas = lojasAll().filter(l => l['Situação'] !== 'Inativo' || l.IdLoja === lojaId).sort((a, b) => a.NomeFantasia.localeCompare(b.NomeFantasia, 'pt-BR'));
  const html = `
  ${topbar({ title: editing ? 'Editar lançamento' : 'Registro de venda', backBtn: true })}
  <main class="form-main"><div class="wrap gutter">
    <form id="fVenda" class="fields" novalidate>
      <div class="field" id="fdData">
        <label for="vData">Data<span class="req">*</span></label>
        <input class="input" type="date" id="vData" value="${data}" max="${today()}" required>
        <div class="hint" id="vDataHint">${esc(diaLongo(data))}</div>
      </div>
      <div class="field">
        <label for="vAud">Auditor</label>
        <input class="input" id="vAud" value="${esc(editing ? audNome(editing.auditor) : S.user.nome)}" readonly>
      </div>
      <div class="field" id="fdLoja">
        <label for="vLoja">Loja<span class="req">*</span></label>
        <select id="vLoja" required><option value="">Selecione a loja</option>${lojasAtivas.map(l => `<option value="${esc(l.IdLoja)}" ${l.IdLoja === lojaId ? 'selected' : ''}>${esc(l.NomeFantasia)} — LUC ${esc(l.Luc)}</option>`).join('')}</select>
      </div>
      ${editing ? '' : `<button type="button" class="btn" data-act="naoAbriu" style="width:100%;color:var(--warn)">${ICON.note}A loja não abriu neste dia</button>`}
      <div id="dupBox"></div>
      <div class="field" id="fdVendas">
        <label for="vVendas">Vendas<span class="req">*</span></label>
        <input class="input money num" id="vVendas" inputmode="numeric" autocomplete="off" value="${editing ? money(editing.vendas) : ''}" placeholder="R$ 0,00">
        <div class="hint" id="vVendasHint">Digite só os números; os centavos entram automaticamente.</div>
        <div id="partesBox" style="display:grid;gap:10px"></div>
      </div>
      <div class="field" id="fdTicket">
        <label for="vTicket">Ticket<span class="req">*</span></label>
        <div class="stepper">
          <input class="input num" id="vTicket" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" value="${editing ? esc(Math.round(+editing.ticket)) : ''}" placeholder="0">
          <button type="button" data-step="-1" aria-label="Diminuir">−</button>
          <button type="button" data-step="1" aria-label="Aumentar">+</button>
        </div>
        <div class="hint" id="tmHint"></div>
      </div>
      <div class="field" id="fdResp">
        <label for="vResp">Responsável<span class="req">*</span></label>
        <input class="input" id="vResp" autocomplete="off" autocapitalize="words" value="${esc(editing ? editing.resp : '')}" placeholder="Nome de quem informou">
        <div class="hint" id="respHint"></div>
        <div class="sugs" id="respSugs"></div>
      </div>
      <div class="field" id="fdSig">
        <span class="label">Assinatura${editing ? '' : '<span class="req" style="color:var(--brand)"> *</span>'}</span>
        ${editing ? '<div class="hint">Deixe em branco para manter a assinatura já registrada.</div>' : ''}
        <div class="sig-wrap"><canvas id="sig"></canvas><div class="sig-ph">Assine aqui</div><button type="button" class="clear" data-act="sigClear">Limpar</button></div>
      </div>
      <div id="outBox"></div>
      <div id="formErr"></div>
    </form>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveVenda">${ICON.check}Salvar</button></div>`;
  return {
    html, form: true,
    mount() {
      const pad = SigPad($('#sig'));
      S.sigPad = pad;
      const fV = $('#vVendas');
      let cents = editing ? Math.round(+editing.vendas * 100) : null;
      S.outlierOk = false;
      // lojas com partes (cinema): três campos e o total é a soma
      let partes = [], pc = [];
      const montarPartes = () => {
        const lj = lojaById($('#vLoja').value);
        const novas = partesDe(lj);
        if (novas.join('|') === partes.join('|')) return;
        partes = novas;
        const box = $('#partesBox');
        if (!partes.length) { box.innerHTML = ''; fV.readOnly = false; $('#vVendasHint').textContent = 'Digite só os números; os centavos entram automaticamente.'; S.getPartes = () => null; return; }
        const ed = editing && editing.loja === lj.IdLoja ? editing : null;
        pc = partes.map((_, i) => ed && ed['v' + (i + 1)] !== '' && ed['v' + (i + 1)] != null ? Math.round(+ed['v' + (i + 1)] * 100) : (ed && i === 0 && (ed.v1 === '' || ed.v1 == null) ? Math.round(+ed.vendas * 100) : null));
        box.innerHTML = partes.map((n, i) => `<label class="field" style="gap:4px;margin:0"><span style="font-size:13px;font-weight:700">${esc(n)}</span><input class="input money num" data-parte="${i}" inputmode="numeric" autocomplete="off" placeholder="R$ 0,00" value="${pc[i] == null ? '' : money(pc[i] / 100)}"></label>`).join('');
        fV.readOnly = true;
        $('#vVendasHint').textContent = 'Total calculado: soma de ' + partes.join(', ').replace(/, ([^,]*)$/, ' e $1') + '.';
        const soma = () => { cents = pc.some(x => x != null) ? pc.reduce((a, b) => a + (b || 0), 0) : null; fV.value = cents == null ? '' : money(cents / 100); updTM(); };
        $$('[data-parte]', box).forEach(inp => {
          inp.addEventListener('input', () => {
            S.outlierOk = false; $('#outBox').innerHTML = ''; fieldErr('fdVendas', '');
            const d = inp.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
            pc[+inp.dataset.parte] = d ? parseInt(d.slice(0, 13), 10) : null;
            inp.value = pc[+inp.dataset.parte] == null ? '' : money(pc[+inp.dataset.parte] / 100);
            soma();
          });
          inp.addEventListener('focus', () => setTimeout(() => inp.setSelectionRange(inp.value.length, inp.value.length), 0));
        });
        S.getPartes = () => pc.map(x => (x || 0) / 100);
        soma();
      };
      S.getPartes = () => null;
      fV.addEventListener('input', () => {
        if (fV.readOnly) return;
        S.outlierOk = false; $('#outBox').innerHTML = '';
        const d = fV.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
        cents = d ? parseInt(d.slice(0, 13), 10) : null;
        fV.value = cents == null ? '' : money(cents / 100);
        updTM();
      });
      fV.addEventListener('focus', () => setTimeout(() => fV.setSelectionRange(fV.value.length, fV.value.length), 0));
      S.getCents = () => cents;
      const updTM = () => {
        const t = +$('#vTicket').value;
        $('#tmHint').textContent = cents != null && t > 0 ? 'Ticket médio: ' + money(cents / 100 / t) : '';
      };
      $('#vTicket').addEventListener('input', updTM);
      updTM();
      const upd = () => {
        const lj = $('#vLoja').value, dt = $('#vData').value;
        $('#vDataHint').textContent = dt ? diaLongo(dt) : '';
        const ex = lj && dt ? merged().byLojaData.get(lj + '|' + dt) : null;
        $('#dupBox').innerHTML = ex && (!editing || ex.id !== editing.id)
          ? `<div class="alert warn"><div>Já existe lançamento desta loja em ${esc(dBR(dt))}: <b>${money(ex.vendas)}</b>.</div><button type="button" data-venda="${esc(ex.id)}">Abrir lançamento existente</button></div>` : '';
        // responsáveis usados recentemente nesta loja (mais recente primeiro)
        const locais = merged().list.filter(v => v.loja === lj && v.resp).sort((a, b) => String(b.hora).localeCompare(String(a.hora))).map(v => String(v.resp).trim());
        const resps = (S.data && S.data.responsaveis[lj]) || [];
        const sug = Array.from(new Set(locais.concat(resps).filter(Boolean))).slice(0, 6);
        if (!sug.includes(S.user.nome)) sug.push(S.user.nome);
        $('#respSugs').innerHTML = sug.map(n => `<button type="button" data-resp="${esc(n)}">${esc(n)}</button>`).join('');
        const fr = $('#vResp');
        if (!editing && (fr.value === '' || fr.dataset.auto === '1')) {
          fr.value = lj && sug.length > 1 ? sug[0] : '';
          fr.dataset.auto = fr.value ? '1' : '';
        }
        $('#respHint').textContent = fr.dataset.auto === '1' ? 'Último responsável desta loja. Se foi outra pessoa, toque em outro nome ou digite.' : '';
      };
      $('#vLoja').addEventListener('change', () => { montarPartes(); upd(); });
      $('#vData').addEventListener('change', upd);
      montarPartes();
      upd();
      if (!lojaId) $('#vLoja').focus();
    }
  };
};

function SigPad(canvas) {
  const ctx = canvas.getContext('2d');
  let ink = false, drawing = false, last = null;
  function size() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111';
    ink = false;
  }
  size();
  const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', e => { e.preventDefault(); fieldErr('fdSig', ''); drawing = true; last = pos(e); canvas.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.arc(last.x, last.y, 1.1, 0, Math.PI * 2); ctx.fillStyle = '#111'; ctx.fill(); ink = true; canvas.parentNode.querySelector('.sig-ph').hidden = true; });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs) { const p = pos(ev); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; }
  });
  const end = () => { drawing = false; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  return {
    hasInk: () => ink,
    clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); ink = false; canvas.parentNode.querySelector('.sig-ph').hidden = false; },
    toDataURL() {
      const w = Math.min(600, canvas.width), h = Math.round(canvas.height * w / canvas.width);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(canvas, 0, 0, w, h);
      return c.toDataURL('image/png');
    }
  };
}

function fieldErr(id, msg) {
  const f = $('#' + id); if (!f) return;
  f.classList.toggle('invalid', !!msg);
  let e = f.querySelector('.err');
  if (msg) { if (!e) { e = document.createElement('div'); e.className = 'err'; f.appendChild(e); } e.textContent = msg; }
  else if (e) e.remove();
}

function saveVenda() {
  if (S.salvando) return;
  const c = cur().p;
  const editing = c.edit ? merged().byId.get(c.edit) : null;
  const data = $('#vData').value, loja = $('#vLoja').value, cents = S.getCents(), ticket = $('#vTicket').value, resp = $('#vResp').value.trim();
  let ok = true;
  const chk = (id, cond, msg) => { fieldErr(id, cond ? '' : msg); if (!cond) ok = false; };
  chk('fdData', data && data <= today(), 'Informe uma data até hoje.');
  chk('fdLoja', !!loja, 'Selecione a loja.');
  chk('fdVendas', cents != null, 'Informe o valor das vendas.');
  chk('fdTicket', /^\d+$/.test(ticket), 'Informe a quantidade de tickets (número inteiro, sem vírgula).');
  chk('fdResp', !!resp, 'Informe o responsável.');
  chk('fdSig', editing || S.sigPad.hasInk(), 'Peça a assinatura do responsável.');
  const ex = loja && data ? merged().byLojaData.get(loja + '|' + data) : null;
  if (ex && (!editing || ex.id !== editing.id)) { ok = false; toast('Já existe lançamento desta loja nesta data.'); }
  if (!ok) { const f = $('.field.invalid'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  const fora = S.outlierOk ? null : foraDoPadrao(loja, data, cents / 100, editing && editing.id);
  if (fora) {
    $('#outBox').innerHTML = `<div class="alert warn"><div><b>Confira o valor.</b> ${fora.msg}</div><div style="display:flex;gap:14px;flex-wrap:wrap"><button type="button" data-act="outlierOk">Está correto, salvar</button><button type="button" data-act="outlierFix">Corrigir o valor</button></div></div>`;
    $('#outBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  S.salvando = true; setTimeout(() => { S.salvando = false; }, 1200);
  const venda = { VendaId: editing ? editing.id : uid(), Data: data, Loja: loja, Vendas: cents / 100, Ticket: +ticket, Responsavel: resp, HoraRegistro: new Date().toISOString() };
  const pv = S.getPartes && S.getPartes();
  if (pv) pv.forEach((x, i) => { venda['Vendas' + (i + 1)] = x; });
  const assinatura = S.sigPad.hasInk() ? S.sigPad.toDataURL() : '';
  // se já havia na fila uma versão não enviada, substitui (grava a nova antes de apagar a anterior)
  const prev = S.queue.find(q => q.type === 'venda' && q.venda.VendaId === venda.VendaId);
  if (prev) { S.queue = S.queue.filter(q => q !== prev); filaTirada.add(prev.qid); }
  enqueue({ type: 'venda', venda, assinatura: assinatura || (prev && prev.assinatura) || '', hora: prev ? prev.hora : nowStr() })
    .then(ok => { if (prev && ok) tirarDaFila(prev); });
  if (editing) {
    toast(navigator.onLine || DEMO ? 'Alteração salva. Enviando…' : 'Alteração salva no aparelho. Será enviada quando houver internet.');
    return back();
  }
  const lj = lojaById(loja) || {};
  replace('proxima', { salva: { id: venda.VendaId, loja: lj.NomeFantasia, data, vendas: cents / 100 }, prox: proximaPendente(loja, data, c.modo || 'dia') });
}

function naoAbriu() {
  const c = cur().p;
  const loja = $('#vLoja').value, data = $('#vData').value;
  if (!loja) return fieldErr('fdLoja', 'Selecione a loja.');
  if (!data || data > today()) return fieldErr('fdData', 'Informe uma data até hoje.');
  if (merged().byLojaData.get(loja + '|' + data)) return toast('Já existe venda lançada para esta loja neste dia.');
  const id = uid();
  enqueue({ type: 'motivo', motivo: { id, loja, motivo: `Loja não abriu em ${dBR(data)}`, data: data + ' 12:00:00' } });
  const lj = lojaById(loja) || {};
  replace('proxima', { salva: { id, loja: lj.NomeFantasia, data, naoAbriu: true }, prox: proximaPendente(loja, data, c.modo || 'dia') });
}

/* ---------- Depois de salvar: próxima loja da rota ---------- */
VIEWS.proxima = (p) => {
  const sv = p.salva, nx = p.prox || {};
  // o que aconteceu de verdade com o lançamento (a tela se atualiza sozinha quando a planilha responde)
  const q = S.queue.find(x => (x.venda && x.venda.VendaId === sv.id) || (x.motivo && x.motivo.id === sv.id));
  const envio = !q ? 'Enviado para a planilha.' : q.error ? '<b>Não foi aceito pela planilha:</b> ' + esc(q.error)
    : S.syncing ? 'Salvo no aparelho. Enviando para a planilha…' : !DEMO && !navigator.onLine ? 'Salvo no aparelho. Será enviado quando houver internet.' : 'Salvo no aparelho. O app envia sozinho assim que a planilha responder.';
  const html = `
  ${topbar({ title: 'Venda salva', backBtn: true })}
  <main><div class="wrap gutter" style="display:grid;gap:16px;padding-block:20px">
    <div class="alert ${q && q.error ? 'bad' : sv.naoAbriu || q ? 'warn' : 'ok'}"><div><b>${esc(sv.loja)}</b> · ${esc(dBR(sv.data))} · ${sv.naoAbriu ? '<b>não abriu</b> (registrado como motivo)' : `<b class="num">${money(sv.vendas)}</b>`}<br>${envio}</div></div>
    ${nx.loja ? `
    <h3 class="h2" style="margin:0">${nx.modo === 'dia' ? 'Próxima loja pendente' : nx.loja && sv.loja === nx.loja.NomeFantasia ? 'Próximo dia em atraso desta loja' : 'Próxima loja da rota'}</h3>
    <div class="card" style="padding:16px;display:grid;grid-template-columns:52px 1fr;gap:14px;align-items:center">
      ${avatar(nx.loja, 52)}
      <div style="min-width:0"><div style="font-weight:800;font-size:18px">${esc(nx.loja.NomeFantasia)}</div>
      <div class="muted" style="font-size:13.5px">LUC ${esc(nx.loja.Luc)} · ${esc(nx.loja.Piso || '—')} · venda de ${esc(dBR(nx.data))}</div></div>
    </div>
    <button class="btn primary" style="min-height:56px;font-size:16px" data-registrar="${esc(nx.loja.IdLoja)}" data-data="${nx.data}" data-modo="${nx.modo}">${ICON.dollar}Lançar ${esc(nx.loja.NomeFantasia)}</button>
    <div class="muted" style="font-size:13px;text-align:center">${nx.modo !== 'dia' ? `Faltam ${nx.resta} lançamento${nx.resta > 1 ? 's' : ''} na rota (ontem e atrasados).` : `Faltam ${nx.resta} loja${nx.resta > 1 ? 's' : ''} para ${esc(dBR(nx.data))}, na ordem de piso e LUC.`}</div>`
    : `<div class="empty" style="padding:24px">${ICON.check}<div style="font-weight:700;color:var(--fg)">${nx.modo !== 'dia' ? 'Rota concluída. Nenhuma loja pendente.' : 'Todas as lojas lançadas para ' + esc(dBR(nx.data || sv.data)) + '.'}</div></div>`}
    <button class="btn" data-act="back">Voltar para a lista</button>
  </div></main>`;
  return { html };
};

/* ---------- Motivo ---------- */
VIEWS.motivo = (p) => {
  const l = lojaById(p.loja);
  // dia em aberto mais recente da loja (ontem, se faltar ontem)
  const abertos = l ? diasAtrasados(l.IdLoja, janelaAtraso()) : [];
  const dia = abertos.length ? abertos[abertos.length - 1] : ontem();
  const rapidos = ['Gerente ausente', 'Sistema indisponível', 'Loja fechada', 'Responsável em atendimento', 'Totais ainda não fechados', 'Funcionários sem acesso ao sistema'];
  const html = `
  ${topbar({ title: 'Informar motivo', backBtn: true })}
  <main class="form-main"><div class="wrap gutter">
    <div class="fields">
      <div class="alert warn">Use quando não foi possível coletar a venda da loja. O dia informado deixa de contar como atraso.</div>
      <div class="field"><label for="mLoja">Loja<span class="req">*</span></label>
        <select id="mLoja">${lojasAll().filter(x => x['Situação'] !== 'Inativo' || x.IdLoja === p.loja).sort((a, b) => a.NomeFantasia.localeCompare(b.NomeFantasia, 'pt-BR')).map(x => `<option value="${esc(x.IdLoja)}" ${l && x.IdLoja === l.IdLoja ? 'selected' : ''}>${esc(x.NomeFantasia)} — LUC ${esc(x.Luc)}</option>`).join('')}</select></div>
      <div class="field" id="fdMotData"><label for="mData">Referente à venda de<span class="req">*</span></label>
        <input class="input" type="date" id="mData" value="${dia}" max="${today()}"></div>
      <div class="field" id="fdMot"><label for="mTxt">Motivo<span class="req">*</span></label>
        <textarea id="mTxt" placeholder="Descreva o que aconteceu"></textarea>
        <div class="sugs">${rapidos.map(r => `<button type="button" data-mot="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>
    </div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveMotivo">${ICON.check}Salvar motivo</button></div>`;
  return { html, form: true };
};

/* ---------- Mesclar lojas repetidas e contrato sequencial das eventuais (master) ---------- */
const chaveLoja = s => norm(s).replace(/[^a-z0-9]/g, '');
function parecidos(a, b) {
  const x = chaveLoja(a), y = chaveLoja(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (Math.min(x.length, y.length) >= 6 && (x.includes(y) || y.includes(x))) return true;
  const bg = s => { const o = {}; for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); o[k] = (o[k] || 0) + 1; } return o; };
  const A = bg(x), B = bg(y); let c = 0, n = 0;
  for (const k in A) { n += A[k]; if (B[k]) c += Math.min(A[k], B[k]); }
  for (const k in B) n += B[k];
  return n && 2 * c / n >= 0.84;
}
function sugestoesMesclar() {
  const ls = lojasAll(); const ign = new Set(S.mesclarIgnorar || []); const out = [];
  for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
    const a = ls[i], b = ls[j];
    if (ign.has([a.IdLoja, b.IdLoja].sort().join('|'))) continue;
    if (parecidos(a.NomeFantasia, b.NomeFantasia)) out.push([a, b]);
  }
  return out.sort((p, q) => (ehEventual(q[0]) || ehEventual(q[1])) - (ehEventual(p[0]) || ehEventual(p[1])) || p[0].NomeFantasia.localeCompare(q[0].NomeFantasia, 'pt-BR'));
}
const descLoja = l => [l.Tipo, l.Luc ? 'LUC ' + l.Luc : '', l.Contrato ? 'contrato ' + l.Contrato : '', l['Situação'] === 'Inativo' ? 'inativa' : 'ativa'].filter(Boolean).join(' · ');
VIEWS.mesclar = () => {
  if (!isMaster()) return VIEWS.mais();
  const sug = sugestoesMesclar();
  const ls = lojasAll().slice().sort((a, b) => a.NomeFantasia.localeCompare(b.NomeFantasia, 'pt-BR'));
  const opts = ls.map(l => `<option value="${esc(l.IdLoja)}">${esc(l.NomeFantasia)} (${esc(descLoja(l))})</option>`).join('');
  const html = `${topbar({ title: 'Mesclar lojas repetidas', backBtn: true })}
  <main><div class="wrap">
    <div class="gutter section muted" style="font-size:13.5px">Junta duas lojas que são a mesma: a que fica recebe os lançamentos, motivos, rota e mapa da outra, e a outra é apagada do cadastro. Os lançamentos originais ficam guardados na aba Dados_Arquivo.</div>
    <div class="section"><h3 class="h2 gutter">Nomes parecidos <span>${sug.length}</span></h3>
      <div class="list">${sug.map(([a, b]) => `<button class="row" style="grid-template-columns:1fr auto" data-act="mesclarPar" data-a="${esc(a.IdLoja)}" data-b="${esc(b.IdLoja)}"><div><div class="t">${esc(a.NomeFantasia)} + ${esc(b.NomeFantasia)}</div><div class="s">${esc(descLoja(a))} | ${esc(descLoja(b))}</div></div><div class="v">${ICON.right}</div></button>`).join('') || '<div class="empty">Nenhum nome parecido.</div>'}</div></div>
    <div class="gutter section" style="display:grid;gap:10px">
      <h3 class="h2" style="margin:0">Escolher outras duas lojas</h3>
      <select class="input" id="mjA"><option value="">Primeira loja</option>${opts}</select>
      <select class="input" id="mjB"><option value="">Segunda loja</option>${opts}</select>
      <button class="btn" data-act="mesclarEscolha">${ICON.check}Comparar as duas</button>
    </div>
  </div></main>`;
  return { html };
};
VIEWS.mesclarPar = (p) => {
  const a = lojaById(p.a) || lojasAll().find(x => x.IdLoja === p.a), b = lojaById(p.b) || lojasAll().find(x => x.IdLoja === p.b);
  if (!a || !b) return { html: topbar({ title: 'Mesclar lojas', backBtn: true }) + '<div class="empty">Loja não encontrada (talvez já tenha sido mesclada).</div>' };
  if (!S.ui.mjFica || ![a.IdLoja, b.IdLoja].includes(S.ui.mjFica)) S.ui.mjFica = (a['Situação'] !== 'Inativo' && b['Situação'] === 'Inativo') ? a.IdLoja : (b['Situação'] !== 'Inativo' && a['Situação'] === 'Inativo') ? b.IdLoja : a.IdLoja;
  const fica = S.ui.mjFica === a.IdLoja ? a : b, sai = fica === a ? b : a;
  const key = fica.IdLoja + '>' + sai.IdLoja; const P = S.mjPrev && S.mjPrev.key === key ? S.mjPrev : null;
  if (!P && !S.mjBusy) {
    S.mjBusy = true;
    api('mesclarLojas', { manter: fica.IdLoja, juntar: [sai.IdLoja], simular: true })
      .then(r => { S.mjPrev = Object.assign({ key }, r); }).catch(e => { S.mjPrev = { key, erro: e.message }; })
      .finally(() => { S.mjBusy = false; if (cur().v === 'mesclarPar') render(); });
  }
  const opc = l => `<button type="button" class="card" data-act="mjFica" data-id="${esc(l.IdLoja)}" aria-pressed="${l === fica}" style="padding:12px 14px;display:grid;gap:4px;text-align:left;border:2px solid ${l === fica ? 'var(--brand)' : 'var(--line)'};background:var(--surface);color:inherit;font:inherit">
      <span style="font-size:12px;font-weight:700;color:${l === fica ? 'var(--brand)' : 'var(--muted)'}">${l === fica ? 'FICA (nome e cadastro desta)' : 'SERÁ APAGADA'}</span>
      <b>${esc(l.NomeFantasia)}</b><span class="muted" style="font-size:12.5px">${esc(descLoja(l))}</span></button>`;
  const html = `${topbar({ title: 'Mesclar lojas', backBtn: true })}
  <main class="form-main"><div class="wrap gutter" style="display:grid;gap:12px;padding-top:14px">
    <div class="muted" style="font-size:13.5px">Toque na loja cujo nome e cadastro devem ficar.</div>
    ${opc(a)}${opc(b)}
    <div class="card" style="padding:14px;display:grid;gap:6px;font-size:14px">
      ${!P ? '<div class="loading">Conferindo os lançamentos…</div>' : P.erro ? `<div class="alert bad">${esc(P.erro)}</div>` : `
      <div><b>${P.movidos}</b> lançamento${P.movidos === 1 ? '' : 's'} de ${esc(sai.NomeFantasia)} passa${P.movidos === 1 ? '' : 'm'} para ${esc(fica.NomeFantasia)}.</div>
      ${P.repetidos.length ? `<div><b>${P.repetidos.length}</b> dia${P.repetidos.length > 1 ? 's' : ''} com lançamento nas duas: fica o de ${esc(fica.NomeFantasia)}; o outro vai só para o arquivo.<div class="muted" style="font-size:12.5px;margin-top:4px">${P.repetidos.slice(0, 12).map(x => `${dBR(x.data)}: fica ${money(x.fica)}, sai ${money(x.sai)}`).join('<br>')}${P.repetidos.length > 12 ? '<br>…' : ''}</div></div>` : ''}
      ${P.motivos ? `<div>${P.motivos} motivo${P.motivos > 1 ? 's' : ''} de falta de lançamento passa${P.motivos > 1 ? 'm' : ''} junto.</div>` : ''}
      ${P.mapa ? `<div>${P.mapa} espaço${P.mapa > 1 ? 's' : ''} do mapa passa${P.mapa > 1 ? 'm' : ''} para ${esc(fica.NomeFantasia)}.</div>` : ''}
      <div class="alert warn" style="font-size:13px">${esc(sai.NomeFantasia)} será apagada do cadastro. Os lançamentos originais ficam guardados na aba Dados_Arquivo da planilha.</div>`}
    </div>
    <div id="mjErr"></div>
    <button class="btn" data-act="mesclarIgnorar" data-a="${esc(a.IdLoja)}" data-b="${esc(b.IdLoja)}" style="border:0;background:none;color:var(--muted)">Não são a mesma loja: tirar das sugestões</button>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="mesclarGo" data-fica="${esc(fica.IdLoja)}" data-sai="${esc(sai.IdLoja)}" ${!P || P.erro ? 'disabled' : ''}>${ICON.check}${S.mjConfirma === key ? 'Toque de novo para confirmar' : 'Mesclar'}</button></div>`;
  return { html, form: true };
};
async function mesclarGo(fica, sai) {
  const key = fica + '>' + sai;
  if (S.mjConfirma !== key) { S.mjConfirma = key; render(); setTimeout(() => { if (S.mjConfirma === key) { S.mjConfirma = ''; if (cur().v === 'mesclarPar') render(); } }, 6000); return; }
  if (!DEMO && !navigator.onLine) { $('#mjErr').innerHTML = '<div class="alert bad">Mesclar precisa de internet.</div>'; return; }
  if (S.queue.length) { $('#mjErr').innerHTML = '<div class="alert bad">Há lançamentos aguardando envio. Sincronize antes de mesclar.</div>'; return; }
  const btn = $('[data-act="mesclarGo"]'); btn.disabled = true; btn.textContent = 'Mesclando…';
  try {
    const r = await api('mesclarLojas', { manter: fica, juntar: [sai] });
    S.mjConfirma = ''; S.mjPrev = null; S.ui.mjFica = '';
    S.lojaFetched = new Set(); S.mesFetched = new Set(); if (S.vmap) for (const [id, v] of S.vmap) if (v.loja === sai) S.vmap.delete(id);
    toast(`${r.juntar.map(j => j.nome).join(', ')} mesclada em ${r.manter}.`);
    back();
    await sync({ full: true, forcar: true });
    loadAnal(true);
  } catch (e) { $('#mjErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; btn.textContent = 'Mesclar'; }
}
VIEWS.numerar = () => {
  if (!isMaster()) return VIEWS.mais();
  if (!S.numPrev && !S.numBusy) {
    S.numBusy = true;
    api('numerarEventuais', { simular: true }).then(r => { S.numPrev = r; }).catch(e => { S.numPrev = { erro: e.message }; })
      .finally(() => { S.numBusy = false; if (cur().v === 'numerar') render(); });
  }
  const P = S.numPrev; const rep = sugestoesMesclar().filter(([a, b]) => ehEventual(a) || ehEventual(b)).length;
  const html = `${topbar({ title: 'Contrato das eventuais', backBtn: true })}
  <main><div class="wrap">
    <div class="gutter section muted" style="font-size:13.5px">As lojas eventuais que usam o nome como contrato recebem um número em sequência, na ordem do primeiro lançamento: <b>MP-001</b>, MP-002… no Mercado Produtor e <b>EV-001</b>… nos outros eventos e feirões. Os lançamentos dessas lojas passam a ter o número novo. Lojas com contrato de verdade (do Com21) continuam como estão. Daqui para frente, eventual cadastrada sem contrato já recebe o próximo número.</div>
    ${rep ? `<div class="gutter section"><div class="alert warn" style="font-size:13px"><div>Há ${rep} par${rep > 1 ? 'es' : ''} de eventuais com nomes parecidos. Mescle antes as repetidas, para não gastar dois números com a mesma loja.</div><button class="btn" data-act="mesclar">${ICON.store}Mesclar lojas repetidas</button></div></div>` : ''}
    ${!P ? '<div class="loading">Conferindo as lojas…</div>' : P.erro ? `<div class="gutter"><div class="alert bad">${esc(P.erro)}</div></div>` : !P.lista.length ? '<div class="empty">Todas as eventuais já têm contrato.</div>' : `
    <div class="section"><h3 class="h2 gutter">Vão receber número <span>${P.lista.length}</span></h3>
      <div class="list">${P.lista.map(x => `<div class="row" style="grid-template-columns:1fr auto"><div><div class="t">${esc(x.nome)}</div><div class="s">${x.antes ? 'hoje: ' + esc(x.antes) : 'sem contrato'} · ${x.primeiro ? '1º lançamento ' + dBR(x.primeiro) : 'sem lançamentos'}${x.situacao === 'Inativo' ? ' · inativa' : ''}</div></div><div class="v num">${esc(x.depois)}</div></div>`).join('')}</div></div>
    <div class="gutter section" style="display:grid;gap:8px"><div id="numErr"></div><button class="btn primary" data-act="numerarGo">${ICON.check}${S.numConfirma ? 'Toque de novo para confirmar' : 'Dar os números a ' + P.lista.length + ' lojas'}</button></div>`}
  </div></main>`;
  return { html };
};
async function numerarGo() {
  if (!S.numConfirma) { S.numConfirma = true; render(); setTimeout(() => { if (S.numConfirma) { S.numConfirma = false; if (cur().v === 'numerar') render(); } }, 6000); return; }
  if (!DEMO && !navigator.onLine) { $('#numErr').innerHTML = '<div class="alert bad">Precisa de internet.</div>'; return; }
  if (S.queue.length) { $('#numErr').innerHTML = '<div class="alert bad">Há lançamentos aguardando envio. Sincronize antes.</div>'; return; }
  const btn = $('[data-act="numerarGo"]'); btn.disabled = true; btn.textContent = 'Numerando…';
  try {
    const r = await api('numerarEventuais', {});
    S.numConfirma = false; S.numPrev = null; S.lojaFetched = new Set(); S.mesFetched = new Set();
    toast(r.lista.length + ' lojas receberam contrato.');
    back();
    await sync({ full: true, forcar: true });
  } catch (e) { $('#numErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; btn.textContent = 'Tentar de novo'; }
}

/* ---------- Cadastro de loja ---------- */
VIEWS.lojaForm = (p) => {
  const l = p.id ? lojaById(p.id) : { Situação: 'Ativo' };
  const uniq = k => Array.from(new Set(lojasAll().map(x => x[k]).filter(Boolean))).sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
  const dl = k => `<datalist id="dl${k}">${uniq(k).map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
  const f = (k, label, extra = '') => `<div class="field" id="fd${k}"><label for="l${k}">${label}</label><input class="input" id="l${k}" value="${esc(l[k] == null ? '' : k === 'ABL' ? String(l[k]).replace('.', ',') : l[k])}" ${extra}></div>`;
  const html = `
  ${topbar({ title: p.id ? 'Editar loja' : 'Nova loja', backBtn: true })}
  <main class="form-main"><div class="wrap gutter">
    <div class="fields">
      <div class="field"><span class="label">Logo</span>
        <div style="display:flex;gap:14px;align-items:center">${avatar(l, 64).replace('class="avatar"', 'class="avatar" id="logoPrev"')}
        <label class="btn" style="position:relative">Escolher imagem<input type="file" id="lLogo" accept="image/*" style="position:absolute;inset:0;opacity:0"></label></div></div>
      ${f('NomeFantasia', 'Nome fantasia<span class="req">*</span>')}
      ${f('Luc', 'LUC')}
      ${f('Tipo', 'Tipo', 'list="dlTipo"')}${dl('Tipo')}
      ${f('Categoria', 'Categoria', 'list="dlCategoria"')}${dl('Categoria')}
      ${f('Segmento', 'Segmento', 'list="dlSegmento"')}${dl('Segmento')}
      ${f('Piso', 'Piso', 'list="dlPiso"')}${dl('Piso')}
      ${f('Contrato', 'Contrato')}
      <div class="hint" style="margin-top:-8px">Eventual sem contrato: deixe em branco que a planilha dá o próximo número (MP-001… no Mercado Produtor, EV-001… nos outros eventos).</div>
      ${f('ABL', 'ABL (m²)', 'inputmode="decimal"')}
      <div class="field"><span class="label">Operação</span>
        <div class="seg">${['Fixa', 'Eventual'].map(x => `<button type="button" data-segval="${x}" data-opform="1" aria-pressed="${(l.Operacao || 'Fixa') === x}">${x}</button>`).join('')}</div>
        ${p.id ? `<div class="hint">${ehEventual(l) ? 'Datas: ' + esc(periodoTxt(l, true)) + '. ' : ''}Os períodos e os dias da semana da eventual ficam na tela da loja, em "Operação".</div>` : `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <label class="field" style="gap:4px"><span style="font-size:13px;font-weight:700">Início (eventual)</span><input class="input" type="date" id="lInicio" value="${esc(l.Inicio || '')}"></label>
          <label class="field" style="gap:4px"><span style="font-size:13px;font-weight:700">Fim (eventual)</span><input class="input" type="date" id="lFim" value="${esc(l.Fim || '')}"></label>
        </div>
        <div class="hint">Eventual (Mercado Produtor, feiras, eventos) só conta como pendente nos dias em que opera. Depois de salvar dá para pôr vários períodos e só alguns dias da semana, na tela da loja.</div>`}</div>
      <div class="field"><span class="label">Aparece na rota diária?</span>
        <div class="seg">${['Sim', 'Não'].map(x => `<button type="button" data-segval="${x}" data-rotaval="1" aria-pressed="${(l.Rota || 'Sim') === x}">${x}</button>`).join('')}</div>
        <div class="hint">Use "Não" para lojas que o auditor não visita todos os dias. Elas continuam na lista de Lojas.</div></div>
      <div class="field"><span class="label">Situação</span>
        <div class="seg" id="lSit">${['Ativo', 'Inativo'].map(s => `<button type="button" data-sit="${s}" aria-pressed="${(l['Situação'] || 'Ativo') === s}">${s}</button>`).join('')}</div></div>
    </div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveLoja">${ICON.check}Salvar loja</button></div>`;
  return {
    html, form: true,
    mount() {
      S.newLogo = '';
      $('#lLogo').addEventListener('change', async e => {
        const file = e.target.files[0]; if (!file) return;
        try {
          S.newLogo = await resizeImage(file, 400);
          $('#logoPrev').outerHTML = `<span class="avatar" id="logoPrev" style="width:64px;height:64px"><img src="${S.newLogo}" alt=""></span>`;
        } catch (err) { toast('Não foi possível ler a imagem.'); }
      });
    }
  };
};
function resizeImage(file, max) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src); res(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}

/* ---------- Histórico ---------- */
VIEWS.historico = () => {
  if (isConsulta()) return VIEWS.painel();
  const abas = [['vendas', 'Vendas'], ['solic', 'Solicitações'], ['motivos', 'Motivos']].concat(isMaster() ? [['alteracoes', 'Alterações'], ['acessos', 'Acessos']] : []);
  const t = abas.some(a => a[0] === S.ui.histTab) ? S.ui.histTab : 'vendas';
  const segs = `<div class="chips" role="group" style="padding-top:0">${abas.map(([k, l]) => `<button class="chip" data-htab="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (t === 'vendas') {
    const mes = S.ui.histMes || today().slice(0, 7);
    const porReg = (S.ui.histOrdem || 'registro') === 'registro';
    const chave = v => porReg ? String(v.hora || v.data).slice(0, 10) : v.data;
    ensureMes(mes);
    if (porReg) ensureMes(addMonth(mes, -1));   // vendas registradas neste mês podem ser do mês anterior
    const busca = norm(S.ui.histBusca);
    let list = merged().list.filter(v => chave(v).startsWith(mes));
    if (S.ui.histAud) list = list.filter(v => audNome(v.auditor) === S.ui.histAud);
    if (busca) list = list.filter(v => { const l = lojaById(v.loja); return norm((l ? l.NomeFantasia + ' ' + l.Luc : v.nome) + ' ' + v.resp).includes(busca); });
    list.sort((a, b) => porReg ? String(b.hora).localeCompare(String(a.hora)) : b.data.localeCompare(a.data) || String(b.hora).localeCompare(String(a.hora)));
    const tot = list.reduce((s, v) => s + (+v.vendas || 0), 0);
    const auds = Array.from(new Set(merged().list.filter(v => chave(v).startsWith(mes)).map(v => audNome(v.auditor)).filter(Boolean))).sort();
    const groups = {};
    list.forEach(v => { const k = chave(v); (groups[k] = groups[k] || []).push(v); });
    const lim = S.ui.histLim || 12;
    const keys = Object.keys(groups).sort().reverse();
    body = `
      <div class="gutter section" style="display:grid;gap:12px">
        <div class="seg" role="group">${[['registro', 'Por registro'], ['data', 'Por data da venda']].map(([k, lb]) => `<button data-hordem="${k}" aria-pressed="${(S.ui.histOrdem || 'registro') === k}">${lb}</button>`).join('')}</div>
        <div class="month-nav">
          <button class="cal-nav" data-act="histMes" data-mes="${addMonth(mes, -1)}" aria-label="Mês anterior">${ICON.left}</button>
          <strong>${esc(mesNome(mes))}</strong>
          <button class="cal-nav" data-act="histMes" data-mes="${addMonth(mes, 1)}" aria-label="Próximo mês" ${mes >= today().slice(0, 7) ? 'disabled' : ''}>${ICON.right}</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px">
          <input class="input" id="hBusca" type="search" placeholder="Buscar loja ou responsável" value="${esc(S.ui.histBusca)}" style="min-height:44px;font-size:15px;padding:9px 12px">
          <select class="chip" id="hAud" aria-label="Auditor" style="min-height:44px"><option value="">Todos</option>${auds.map(a => `<option ${S.ui.histAud === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
        </div>
        <div class="kpis">
          <div class="kpi"><span class="l">Lançamentos</span><span class="v num">${int(list.length)}</span></div>
          <div class="kpi"><span class="l">Total</span><span class="v num">${moneyShort(tot)}</span></div>
        </div>
      </div>
      ${S.loadingMes === mes ? '<div class="loading">Carregando ' + esc(mesNome(mes)) + '…</div>' : ''}
      ${keys.slice(0, lim).map(k => `<div class="group-h"><span>${porReg ? (k === today() ? 'Registradas hoje · ' : k === ontem() ? 'Registradas ontem · ' : 'Registradas em ') : 'Vendas de '}${esc(diaLongo(k))}</span><span class="num">${groups[k].length} · ${moneyShort(groups[k].reduce((s, v) => s + (+v.vendas || 0), 0))}</span></div>
        <div class="list">${groups[k].map(v => vendaRow(v, { reg: porReg })).join('')}</div>`).join('') || (S.loadingMes === mes ? '' : '<div class="empty">' + ICON.hist + '<div>Nenhum lançamento neste mês.</div></div>')}
      ${keys.length > lim ? '<button class="more" data-act="histMais">Ver dias anteriores</button>' : ''}`;
  } else if (t === 'solic') {
    const all = solicAll().slice().sort((a, b) => (a.Status === 'Pendente' ? 0 : 1) - (b.Status === 'Pendente' ? 0 : 1) || String(b.DataPedido).localeCompare(String(a.DataPedido)));
    body = `<div class="section">
      ${isMaster() ? barraSolic(all) : '<div class="gutter muted" style="font-size:13px;margin-bottom:10px">Suas solicitações. Para pedir uma correção, abra o lançamento e toque em "Solicitar alteração".</div>'}
      <div class="list">${all.map(solicRowHtml).join('') || '<div class="empty">' + ICON.edit + '<div>Nenhuma solicitação.</div></div>'}</div></div>`;
  } else if (t === 'motivos') {
    const ms = motivosAll().slice().sort((a, b) => b.data.localeCompare(a.data));
    body = `<div class="section"><div class="list">${ms.slice(0, 200).map(motivoRow).join('') || '<div class="empty">Nenhum motivo registrado.</div>'}</div></div>`;
  } else if (t === 'alteracoes') {
    const al = (S.data && S.data.alteracoes) || [];
    body = `<div class="section"><div class="gutter muted" style="font-size:13px;margin-bottom:10px">Tudo o que foi editado ou excluído, com o valor anterior. Fica também na aba "Alteracoes" da planilha.</div>
      <div class="list">${al.map(a => `<div class="row" style="grid-template-columns:1fr">
        <div><div class="t" style="white-space:normal">${esc(a.Descricao)}</div>
        ${a.Campo ? `<div class="s" style="white-space:normal"><b>${esc(a.Campo)}:</b> <span style="text-decoration:line-through">${esc(a.Antes || '—')}</span> → <b style="color:var(--brand)">${esc(a.Depois || '—')}</b></div>` : ''}
        <div class="s">${esc(a.Usuario)} · ${esc(dtBR(a.Data))}${a.Origem && a.Origem !== 'Edição direta' ? ' · ' + esc(a.Origem) : ''}</div></div></div>`).join('') || '<div class="empty">Nenhuma alteração registrada ainda.</div>'}</div></div>`;
  } else {
    const ac = (S.data && S.data.acessos) || [];
    body = `<div class="section"><div class="list">${ac.map(a => `<div class="row" style="grid-template-columns:auto 1fr auto">${audAvatar(a.auditor, 34)}<div><div class="t">${esc(a.auditor)}</div><div class="s">${esc(dtBR(a.data))}</div></div><div class="v"><span class="status ${a.tipo === 'Login' ? 'st-ok' : /^Bloqueio/.test(a.tipo) ? 'st-no' : 'st-mot'}">${a.tipo === 'Login' ? 'Entrou' : /^Bloqueio/.test(a.tipo) ? 'Bloqueado' : 'Saiu'}</span></div></div>`).join('') || '<div class="empty">Sem registros.</div>'}</div></div>`;
  }
  return { html: `${topbar({ title: 'Histórico' })}<main><div class="wrap"><div class="gutter" style="padding-top:14px">${segs}</div>${body}</div></main>${navbar('historico')}` };
};

/* ---------- Solicitações de alteração ---------- */
function resumoSolic(s) {
  const p = [];
  if (s.NovaData && s.NovaData !== s.DataAtual) p.push('data ' + dBR(s.DataAtual) + ' → ' + dBR(s.NovaData));
  if (s.NovasVendas !== '' && s.NovasVendas != null && +s.NovasVendas !== +s.VendasAtual) p.push('vendas ' + money(s.VendasAtual) + ' → ' + money(s.NovasVendas));
  if (s.NovoTicket !== '' && s.NovoTicket != null && +s.NovoTicket !== +s.TicketAtual) p.push('ticket ' + int(s.TicketAtual) + ' → ' + int(s.NovoTicket));
  if (s.NovoResponsavel && s.NovoResponsavel !== s.ResponsavelAtual) p.push('responsável ' + (s.ResponsavelAtual || '—') + ' → ' + s.NovoResponsavel);
  return p.join(' · ') || 'sem mudanças';
}
function solicStatus(s) {
  if (s._error) return '<span class="status st-no">Erro</span>';
  if (s._pending) return `<span class="status st-pend">${ICON.clock}Na fila</span>`;
  const rv = s.Status === 'Pendente' && resolvendo(s.id_solicitacao);
  if (rv && !rv.erro) return `<span class="status st-pend">${ICON.clock}${rv.aprovar ? 'Aprovando…' : 'Recusando…'}</span>`;
  if (rv) return `<span class="status st-no">${ICON.x}Não gravou</span>`;
  if (s.Status === 'Aprovada') return `<span class="status st-ok">${ICON.check}Aprovada</span>`;
  if (s.Status === 'Recusada') return `<span class="status st-no">${ICON.x}Recusada</span>`;
  return `<span class="status st-mot">${ICON.clock}Pendente</span>`;
}
function solicRowHtml(s) {
  const l = lojaById(s.Loja);
  const id = esc(s.id_solicitacao), rv = s.Status === 'Pendente' && resolvendo(s.id_solicitacao);
  const linha = `<button class="row" data-solic="${id}">
    <div><div class="t">${esc(l ? l.NomeFantasia : s.Loja || 'Lançamento')} · ${esc(dShort(s.DataAtual || ''))}</div>
    <div class="s">${esc(s.Tipo === 'Exclusão' ? 'Excluir lançamento' : resumoSolic(s))}</div>
    <div class="s">${esc(s.Solicitante || '')}${s.DataPedido ? ' · ' + esc(dtBR(s.DataPedido)) : ''}</div>
    ${rv && rv.erro ? `<div class="s" style="color:var(--bad);white-space:normal">${esc(rv.erro)}</div>` : ''}</div>
    <div class="v">${solicStatus(s)}</div></button>`;
  if (!podeSelecionar(s)) return linha;
  return `<div class="solic-sel"><label><input type="checkbox" data-solchk="${id}" ${S.selSolic.has(s.id_solicitacao) ? 'checked' : ''} aria-label="Selecionar"></label>${linha}</div>`;
}
/* várias solicitações de uma vez (master) */
S.selSolic = new Set();
const podeSelecionar = s => isMaster() && solicAberta(s) && !s._pending;
function barraSolic(all) {
  const ab = all.filter(podeSelecionar); if (!ab.length) return '';
  const n = ab.filter(s => S.selSolic.has(s.id_solicitacao)).length;
  return `<div class="gutter" style="display:grid;gap:8px;margin-bottom:10px">
    <button class="btn" data-act="solTodas" style="min-height:42px">${n === ab.length ? 'Desmarcar todas' : 'Selecionar todas (' + ab.length + ')'}</button>
    ${n ? `<div style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px"><button class="btn danger" data-act="solLote" data-ok="0">${ICON.x}Recusar selecionadas (${n})</button><button class="btn primary" data-act="solLote" data-ok="1">${ICON.check}Aprovar selecionadas (${n})</button></div>` : ''}</div>`;
}

VIEWS.pedir = (p) => {
  const v = merged().byId.get(p.id);
  if (!v) return { html: topbar({ title: 'Solicitar alteração', backBtn: true }) + '<main><div class="empty">Lançamento não encontrado.</div></main>' };
  const loja = lojaById(v.loja) || {};
  const tipo = p.tipo || 'Alteração';
  const html = `
  ${topbar({ title: 'Solicitar alteração', backBtn: true })}
  <main class="form-main"><div class="wrap gutter">
    <div class="fields">
      <div class="card" style="padding:14px 16px;display:grid;gap:2px">
        <span class="muted" style="font-size:13px">Lançamento atual</span>
        <b>${esc(loja.NomeFantasia || v.nome)} · ${esc(dBR(v.data))}</b>
        <span class="num">${money(v.vendas)} · ${int(v.ticket)} tickets · resp. ${esc(v.resp || '—')}</span>
      </div>
      <div class="seg" role="group">${['Alteração', 'Exclusão'].map(t => `<button type="button" data-ptipo="${t}" aria-pressed="${tipo === t}">${t === 'Alteração' ? 'Corrigir dados' : 'Excluir lançamento'}</button>`).join('')}</div>
      <div id="pCampos" ${tipo === 'Exclusão' ? 'hidden' : ''} style="display:grid;gap:18px">
        <div class="field" id="fdPData"><label for="pData">Data correta</label>
          <input class="input" type="date" id="pData" value="${v.data}" max="${today()}"></div>
        <div class="field" id="fdPVendas"><label for="pVendas">Valor correto das vendas</label>
          <input class="input money num" id="pVendas" inputmode="numeric" value="${money(v.vendas)}"></div>
        <div class="field" id="fdPTicket"><label for="pTicket">Ticket correto</label>
          <input class="input num" id="pTicket" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" value="${esc(Math.round(+v.ticket))}"></div>
        <div class="field"><label for="pResp">Responsável correto</label>
          <input class="input" id="pResp" value="${esc(v.resp || '')}"></div>
        <div id="pDup"></div>
      </div>
      <div class="field" id="fdPMot"><label for="pMot">Motivo da solicitação<span class="req">*</span></label>
        <textarea id="pMot" placeholder="Ex.: digitei R$ 345,00 mas o correto é R$ 3.450,00"></textarea></div>
    </div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="enviarPedido" data-id="${esc(v.id)}">${ICON.check}Enviar solicitação</button></div>`;
  return {
    html, form: true,
    mount() {
      const f = $('#pVendas');
      let cents = Math.round(+v.vendas * 100);
      f.addEventListener('input', () => { const d = f.value.replace(/\D/g, '').replace(/^0+(?=\d)/, ''); cents = d ? parseInt(d.slice(0, 13), 10) : null; f.value = cents == null ? '' : money(cents / 100); });
      S.getPCents = () => cents;
      const dup = () => { const dt = $('#pData').value; const ex = merged().byLojaData.get(v.loja + '|' + dt); $('#pDup').innerHTML = ex && ex.id !== v.id ? `<div class="alert warn">Já existe outro lançamento desta loja em ${esc(dBR(dt))} (${money(ex.vendas)}). A solicitação será recusada pela planilha se for aprovada assim.</div>` : ''; };
      $('#pData').addEventListener('change', dup);
    }
  };
};

function enviarPedido(id) {
  const v = merged().byId.get(id);
  const tipo = ($('[data-ptipo][aria-pressed="true"]') || { dataset: { ptipo: 'Alteração' } }).dataset.ptipo;
  const motivo = $('#pMot').value.trim();
  if (!motivo) { fieldErr('fdPMot', 'Explique o que está errado.'); return; }
  const solic = { id_solicitacao: uid(), VendaId: id, Loja: v.loja, Tipo: tipo, Motivo: motivo, DataPedido: new Date().toISOString(),
    DataAtual: v.data, VendasAtual: +v.vendas, TicketAtual: +v.ticket, ResponsavelAtual: v.resp || '' };
  if (tipo === 'Alteração') {
    const cents = S.getPCents();
    if (cents == null) { fieldErr('fdPVendas', 'Informe o valor.'); return; }
    const tk = $('#pTicket').value;
    if (!/^\d+$/.test(tk)) { fieldErr('fdPTicket', 'Informe o ticket (número inteiro).'); return; }
    Object.assign(solic, { NovaData: $('#pData').value || v.data, NovasVendas: cents / 100, NovoTicket: +tk, NovoResponsavel: $('#pResp').value.trim() || v.resp });
    if (resumoSolic(solic) === 'sem mudanças') { toast('Altere pelo menos um campo, ou escolha "Excluir lançamento".'); return; }
  }
  enqueue({ type: 'solic', solic });
  toast('Solicitação enviada para o master.');
  back();
}

VIEWS.solic = (p) => {
  const s = solicAll().find(x => x.id_solicitacao === p.id);
  if (!s) return { html: topbar({ title: 'Solicitação', backBtn: true }) + '<main><div class="empty">Solicitação não encontrada.</div></main>' };
  const l = lojaById(s.Loja) || {};
  const v = merged().byId.get(s.VendaId);
  const linha = (k, a, b) => `<dt>${k}</dt><dd>${a === b || b === '' || b == null ? esc(a || '—') : `<span class="muted" style="text-decoration:line-through">${esc(a || '—')}</span><br><span style="color:var(--brand)">${esc(b)}</span>`}</dd>`;
  const rv = resolvendo(s.id_solicitacao);
  const pode = isMaster() && s.Status === 'Pendente' && !s._pending && !(rv && !rv.erro);
  const html = `
  ${topbar({ title: 'Solicitação', backBtn: true })}
  <main class="${pode ? 'form-main' : ''}"><div class="wrap">
    <div class="gutter big-value" style="gap:8px">
      <span class="muted">${esc(l.NomeFantasia || s.Loja)} · pedido por ${esc(s.Solicitante || '')}${s.DataPedido ? ' em ' + esc(dtBR(s.DataPedido)) : ''}</span>
      <span style="font-size:24px;font-weight:800">${s.Tipo === 'Exclusão' ? 'Excluir lançamento' : 'Corrigir lançamento'}</span>
      <span>${solicStatus(s)}</span>
    </div>
    <dl class="dl">
      ${s.Tipo === 'Exclusão'
        ? linha('Data', dBR(s.DataAtual)) + linha('Vendas', money(s.VendasAtual)) + linha('Ticket', int(s.TicketAtual)) + linha('Responsável', s.ResponsavelAtual)
        : linha('Data', dBR(s.DataAtual), dBR(s.NovaData)) + linha('Vendas', money(s.VendasAtual), money(s.NovasVendas)) + linha('Ticket', int(s.TicketAtual), int(s.NovoTicket)) + linha('Responsável', s.ResponsavelAtual, s.NovoResponsavel)}
      <dt>Motivo</dt><dd style="white-space:pre-wrap">${esc(s.Motivo)}</dd>
      ${s.Status !== 'Pendente' ? `<dt>${esc(s.Status)} por</dt><dd>${esc(s.ResolvidoPor)}${s.DataResolucao ? ' · ' + esc(dtBR(s.DataResolucao)) : ''}</dd>${s.Resposta ? `<dt>Resposta</dt><dd>${esc(s.Resposta)}</dd>` : ''}` : ''}
    </dl>
    ${v ? `<div class="gutter section"><button class="btn" style="width:100%" data-venda="${esc(v.id)}">Abrir lançamento</button></div>` : ''}
    ${rv && rv.erro && s.Status === 'Pendente' ? `<div class="gutter section"><div class="alert bad">Não foi possível ${rv.aprovar ? 'aprovar' : 'recusar'}: ${esc(rv.erro)}. Tente de novo.</div></div>` : ''}
    ${rv && !rv.erro && s.Status === 'Pendente' ? `<div class="gutter section"><div class="alert warn">${rv.aprovar ? 'Aprovando' : 'Recusando'}: o servidor está gravando na planilha. Pode continuar usando o app.</div></div>` : ''}
    ${pode ? `<div class="gutter section"><div class="field"><label for="sResp">Resposta (opcional)</label><textarea id="sResp" style="min-height:80px" placeholder="Visível para quem pediu">${esc((rv && rv.resposta) || '')}</textarea></div><div id="sErr" style="margin-top:12px"></div></div>` : ''}
  </div></main>
  ${pode ? `<div class="formbar"><button class="btn danger" data-act="resolver" data-id="${esc(s.id_solicitacao)}" data-ok="0">${ICON.x}Recusar</button><button class="btn primary" data-act="resolver" data-id="${esc(s.id_solicitacao)}" data-ok="1">${ICON.check}Aprovar${s.Tipo === 'Exclusão' ? ' e excluir' : ' e corrigir'}</button></div>` : ''}`;
  return { html, form: pode };
};

/* Aprovar/recusar: a tela fecha na hora e o servidor grava por trás, até 10 por chamada.
   Cada solicitação tem o seu resultado: as que falham mostram o motivo e as outras continuam valendo. */
function resolver(id, aprovar) {
  if (!DEMO && !navigator.onLine) { toast('Aprovar ou recusar precisa de internet.'); return; }
  const resposta = ($('#sResp') || {}).value || '';
  back();
  resolverVarias([id], aprovar, resposta);
}
function resolverVarias(ids, aprovar, resposta) {
  if (!DEMO && !navigator.onLine) { toast('Aprovar ou recusar precisa de internet.'); return; }
  S.resolvendo = S.resolvendo || {};
  ids.forEach(id => { S.resolvendo[id] = { aprovar, resposta: resposta || '' }; S.selSolic.delete(id); });
  toast(aprovar ? 'Aprovando… pode continuar usando o app.' : 'Recusando…');
  refresh();
  enviarDecisoes();
}
async function enviarDecisoes() {
  if (S.decidindo) return;
  S.decidindo = true;
  const eu = S.user.id, saiu = () => !S.user || S.user.id !== eu;
  let ok = 0, falhas = [];
  const espera = () => Object.keys(S.resolvendo || {}).filter(id => !S.resolvendo[id].erro);
  while (!saiu() && espera().length) {
    const ids = espera().slice(0, S.semLoteSolic ? 1 : 10);
    const itens = ids.map(id => ({ id, aprovar: S.resolvendo[id].aprovar, resposta: S.resolvendo[id].resposta }));
    let res;
    try {
      if (S.semLoteSolic) res = [Object.assign(await api('resolverSolicitacao', itens[0]), { id: ids[0] })];
      else res = (await api('resolverSolicitacoes', { itens })).itens;
    } catch (e) {
      if (!S.semLoteSolic && e.server && /desconhecida/i.test(e.message)) { S.semLoteSolic = true; continue; }   // servidor antigo: uma por uma
      res = (e.network ? espera() : ids).map(id => ({ id, ok: false, e }));
    }
    if (saiu()) break;
    res.forEach(r => {
      if (r.ok) { aplicarDecisao(r); ok++; return; }
      const e = r.e || erroServidor(r.error);
      if (/já foi/.test(e.message)) { delete S.resolvendo[r.id]; sync({ quiet: true }); return; }   // resolvida em outro aparelho
      S.resolvendo[r.id] = Object.assign({}, S.resolvendo[r.id], { erro: e.message }); falhas.push(e.message);
    });
    S.ver++; persist(); refresh();   // não mexe em formulário aberto
  }
  S.decidindo = false;
  if (saiu()) return;
  if (falhas.length) toast((ok ? ok + ' gravada' + (ok > 1 ? 's' : '') + '. ' : '') + (falhas.length > 1 ? falhas.length + ' não foram gravadas: veja o motivo na lista.' : 'Uma não foi gravada: ' + falhas[0]));
  else if (ok) toast(ok > 1 ? ok + ' solicitações resolvidas.' : 'Solicitação resolvida.');
}
function aplicarDecisao(r) {
  if (r.row) { const nv = rowsToVendas(r.cols, [r.row])[0]; S.vmap.set(nv.id, nv); if (S.data) upsertRecent(nv); }
  if (r.excluida) { S.vmap.delete(r.excluida); if (S.data) S.data.vendas = S.data.vendas.filter(x => x.id !== r.excluida); }
  if (S.data) S.data.solicitacoes = S.data.solicitacoes.map(x => x.id_solicitacao === r.id ? r.solicitacao : x);
  delete S.resolvendo[r.id];
}

/* ---------- Painel: página inicial com cartões ---------- */
const PAINEL_SECOES = { resumo: 'Resumo do shopping', alug: 'Aluguéis e ponto de equilíbrio', proj: 'Projeção', vendas: 'Auditoria', com21: 'Lojista (Com21)', mapa: 'Mapa', equipe: 'Equipe' };
function miniMapa(m) {
  const P = window.MAPA_PLANTA; if (!P) return '';
  const piso = P.L2 ? 'L2' : Object.keys(P)[0]; const F = P[piso]; const L = mapaLinhas();
  const men = ((S.anal && S.anal.mensal) || {})[m] || {};
  let s = `<svg viewBox="${F.vb.join(' ')}" class="planta mini" aria-hidden="true">`;
  (F.corredor || []).forEach(d => { s += `<path d="${d}" class="hm-corr"/>`; });
  espacosDoPiso(piso).forEach(e => { const r = resolverEspaco(e, L, m); const v = r && r.contrato && men[r.contrato] ? men[r.contrato][0] : null; s += `<path d="${e.d}" class="hm-${r && !r.vazio ? faixa('vendas', v) : 'na'}"/>`; });
  return s + '</svg>';
}
VIEWS.painelHome = () => {
  if (!S.anal && !S.analBusy && !S.analErr) loadAnal();
  const A = S.anal; const d = S.data;
  const head = `${topbar({ title: 'Painel', sub: CFG.nomeShopping || 'Teresópolis Shopping' })}<main><div class="wrap">`;
  const card = (aba, rot, val, linhas, ok, extra) => `<button class="kpi hub" data-act="pAbre" data-aba="${aba}"><span class="l">${ok === undefined ? '' : sinal(ok)}${rot}</span><span class="v num">${val}</span>${linhas || ''}${extra || ''}<span class="hub-go" aria-hidden="true">${ICON.right}</span></button>`;
  const ms = mesesResumo();
  // auditoria (lançamentos dos auditores) e equipe não dependem do Com21
  const audCard = m => { const o = (d && d.mensal && d.mensal[m]) || {}; let v = 0, n = 0; for (const k in o) { v += o[k][0]; n++; } return card('vendas', 'Auditoria', v ? moneyShort(v) : '—', `<span class="d muted">${n ? n + ' loja' + (n > 1 ? 's' : '') + ' auditada' + (n > 1 ? 's' : '') : 'sem lançamentos'} em ${MES_CURTO(m)}</span>`); };
  const eqCard = () => { if (!isMaster()) return ''; const g = gamificacao(today().slice(0, 7)); const lid = g.lista[0]; return card('equipe', 'Equipe', lid ? esc(lid.nome.split(' ')[0]) : '—', `<span class="d muted">${lid ? 'lidera o mês · ' : ''}meta de ontem ${g.ontemOk}/${g.rotaTotal}</span>`); };
  if (!A || !ms.length) {
    return { html: head + semCom21Html(A ? 'Ainda não há dados de vendas, fluxo ou faturamento. Importe os relatórios.' : 'Carregando…') + `<div class="gutter section"><div class="hub-grid">${d ? audCard(today().slice(0, 7)) + eqCard() : ''}${card('mapa', 'Mapa', 'Mapa de calor', '<span class="d muted">4 pisos</span>')}</div></div></div></main>${navbar('painel')}` };
  }
  let m = S.ui.rMes || (A.ultima ? A.ultima.slice(0, 7) : ms[ms.length - 1]);
  if (!ms.includes(m)) m = ms[ms.length - 1];
  const R = resumoMes(m); const ab = R.ab || {};
  const lyTxt = MES_CURTO(addMonth(m, -12));
  const T = alugueisMes(m); const comPe = T.linhas.filter(x => x.ating != null); const acima = comPe.filter(x => x.ating >= 100).length;
  const ano = anoProjecao(); const P = projecao(ano); const tp = P.lojas.reduce((t, l) => t + l.tp, 0), tb = P.lojas.reduce((t, l) => t + l.tb, 0);
  const cz = (A.cruz || {})[m] || {}; const lim = +A.limite || 5;
  const div = Object.values(cz).filter(x => x[1] && (Math.abs((x[0] - x[1]) / x[1] * 100) > lim || x[3])).length;
  const nDecl = Object.keys((A.mensal || {})[m] || {}).length;
  const okV = R.real == null ? (R.cresc == null ? null : R.cresc >= 0) : ab.vendas ? R.real >= ab.vendas.v : R.real >= 0;
  const okF = R.fluxoCresc == null ? null : ab.fluxo ? R.fluxoCresc >= ab.fluxo.v : R.fluxoCresc >= 0;
  const okI = R.inad == null ? null : ab.inad ? R.inad <= ab.inad.v : R.inad <= 5;
  const okC = R.cto == null ? null : R.cto <= (A.ctoLimite || 12);
  const filt = filtroAtivo();
  const html = head + `
    <div class="gutter section" style="display:grid;gap:12px;padding-top:14px">
      <div class="month-nav">
        <button class="cal-nav" data-act="rMes" data-mes="${addMonth(m, -1)}" ${m <= ms[0] ? 'disabled' : ''} aria-label="Mês anterior">${ICON.left}</button>
        <strong>${esc(mesNome(m))}</strong>
        <button class="cal-nav" data-act="rMes" data-mes="${addMonth(m, 1)}" ${m >= ms[ms.length - 1] ? 'disabled' : ''} aria-label="Próximo mês">${ICON.right}</button>
      </div>
      ${filt ? `<div class="alert warn" style="font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>Filtro ativo: ${esc([S.ui.rTipo, S.ui.rSeg, S.ui.rLoja ? nomeContrato(S.ui.rLoja) : ''].filter(Boolean).join(' · '))}</span><button class="linkbtn" data-act="rLimpar">Limpar</button></div>` : ''}
      <h3 class="h2" style="margin:2px 0 -4px">O shopping no mês</h3>
      <div class="hub-grid">
        ${card('resumo', 'Vendas' + (R.parcial ? ` (1 a ${R.ate})` : ''), R.temVendas ? moneyShort(R.vendas) : '—', `${deltaTag(R.cresc, 'vs. ' + lyTxt)}${R.sss != null ? `<span class="d muted">SSS ${pctTxt(R.sss)}</span>` : R.temVendas ? '' : '<span class="d muted">Com21 ainda não importado</span>'}`, okV)}
        ${card('resumo', 'Visitantes', R.fluxo ? int(R.fluxo) : '—', `${deltaTag(R.fluxoCresc, 'vs. ' + lyTxt)}${R.porVisit ? `<span class="d muted">${money(R.porVisit)} por visitante</span>` : ''}`, okF)}
        ${card('alug', 'Custo de ocupação', fmtPP(R.cto), `<span class="d muted">${R.cto == null ? 'aparece com o mês de vendas fechado' : 'boleto ÷ vendas'}</span>${comPe.length ? `<span class="d muted">${acima} de ${comPe.length} lojas acima do ponto de equilíbrio</span>` : ''}`, okC)}
        ${card('resumo', 'Inadimplência', fmtPP(R.inad), `<span class="d muted">${R.temFat ? 'faturado ' + moneyShort(R.fat) : 'sem faturamento importado'}</span>`, okI)}
      </div>
      <h3 class="h2" style="margin:6px 0 -4px">Lojas</h3>
      <div class="hub-grid">
        ${card('com21', 'Lojista (Com21)', nDecl ? nDecl + ' lojas' : '—', `<span class="d muted">${nDecl ? 'declararam vendas' : 'sem declarações'}</span>${Object.keys(cz).length ? `<span class="d ${div ? 'down' : 'up'}">${div ? div + ' com diferença da auditoria' : 'auditoria confere'}</span>` : ''}`)}
        ${card('proj', 'Projeção ' + ano, tp ? moneyShort(tp) : '—', `${deltaTag(variacao(tp, tb), 'sobre ' + P.y0)}<span class="d muted">${P.lojas.length} lojas</span>`)}
        ${card('mapa', 'Mapa de calor', '4 pisos', '<span class="d muted">vendas por loja</span>', undefined, `<span class="hub-mapa">${miniMapa(m)}</span>`)}
        ${card('alug', 'Aluguel (mín. + %)', R.temFat && R.pago ? moneyShort(R.pago[0] + R.pago[1]) : '—', `<span class="d muted">${R.temFat ? 'boleto total ' + moneyShort(R.fat) + ' · ' : ''}loja a loja</span>`)}
      </div>
      <h3 class="h2" style="margin:6px 0 -4px">Equipe de auditoria</h3>
      <div class="hub-grid">${audCard(today().slice(0, 7))}${eqCard()}</div>
      ${fontesHtml()}
      <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:10px" class="no-print"><button class="btn" data-act="resumoAtualizar" ${S.resumoMsg || S.analBusy ? 'disabled' : ''}>${ICON.sync}${S.resumoMsg || (S.analBusy ? 'Atualizando…' : 'Atualizar informações')}</button><button class="btn" data-act="imprimir">${ICON.hist}Salvar em PDF</button></div>
    </div>
  </div></main>
  ${navbar('painel')}`;
  return { html };
};

/* ---------- Painel ---------- */
VIEWS.painel = (p) => {
  const d = S.data;
  if (!veAnalises()) return VIEWS.rota();
  if (!d) return { html: topbar({ title: 'Painel' }) + '<main><div class="loading">Carregando…</div></main>' + navbar('painel') };
  // abre na página de cartões; cada cartão abre a seção, com botão de voltar
  S.ui.painelAba = (p && p.aba) || 'home';
  if (S.ui.painelAba === 'home' || (S.ui.painelAba === 'equipe' && !isMaster())) return VIEWS.painelHome();
  if (S.ui.painelAba === 'equipe') return VIEWS.equipe();
  if (S.ui.painelAba === 'com21') return VIEWS.analises();
  if (S.ui.painelAba === 'mapa') return VIEWS.mapa();
  if (S.ui.painelAba === 'proj') return VIEWS.projecao();
  if (S.ui.painelAba === 'alug') return VIEWS.alugueis();
  if (S.ui.painelAba === 'resumo') return VIEWS.resumo();
  const meses = Object.keys(d.mensal).sort();
  const mes = S.ui.painelMes || today().slice(0, 7);
  const sum = m => { const o = d.mensal[m] || {}; let v = 0, t = 0, n = 0, lj = 0; for (const k in o) { v += o[k][0]; t += o[k][1]; n += o[k][2]; lj++; } return { v, t, n, lj }; };
  const isAtualM = mes === today().slice(0, 7);
  // mês em andamento: compara com os mesmos dias do mês de referência
  const periodo = (m, ate) => { let v = 0, t = 0; for (let i = 1; i <= Math.min(ate, daysIn(m)); i++) { const x = d.diario[m + '-' + pad(i)]; if (x) { v += x[0]; t += x[1]; } } return { v, t }; };
  const a = sum(mes);
  const corteDia = isAtualM ? Math.max(1, ...Object.keys(d.diario).filter(k => k.startsWith(mes)).map(k => +k.slice(8, 10))) : 31;
  const pm = isAtualM ? periodo(addMonth(mes, -1), corteDia) : sum(addMonth(mes, -1));
  const ly = isAtualM ? periodo(addMonth(mes, -12), corteDia) : sum(addMonth(mes, -12));
  const lblPm = isAtualM ? 'vs. 1–' + corteDia + ' de ' + MESES[+addMonth(mes, -1).slice(5) - 1] : 'vs. mês anterior';
  const delta = (x, y) => y ? (x / y - 1) * 100 : null;
  const dl = (x, y, lab) => { const p = delta(x, y); return p == null ? '' : `<span class="d ${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% ${lab}</span>`; };
  const ativas = lojasAll().filter(l => l['Situação'] !== 'Inativo').length;
  const isAtual = mes === today().slice(0, 7);
  const diasCorridos = daysIn(mes);   // todos os dias do mês
  // esperado = lojas fixas × dias do mês + eventuais só nos dias do período
  let esperadas = 0, lancadasEsp = 0;
  lojasAtivas().forEach(l => { const e = diasEsperadosNoMes(l, mes); esperadas += e; lancadasEsp += Math.min(e, ((d.mensal[mes] || {})[l.IdLoja] || [0, 0, 0])[2]); });
  const cobertura = esperadas ? Math.min(100, lancadasEsp / esperadas * 100) : 0;
  const nFixas = lojasAtivas().filter(l => !ehEventual(l)).length;
  // vendas por dia
  const nd = daysIn(mes);
  const dias = []; for (let i = 1; i <= nd; i++) { const k = mes + '-' + pad(i); dias.push({ k, v: (d.diario[k] || [0])[0], n: (d.diario[k] || [0, 0, 0])[2] }); }
  // por categoria
  const cat = {};
  const o = d.mensal[mes] || {};
  for (const id in o) { const l = lojaById(id); const c = (l && l.Categoria) || 'Sem categoria'; cat[c] = (cat[c] || 0) + o[id][0]; }
  const cats = Object.entries(cat).sort((x, y) => y[1] - x[1]);
  const maxCat = cats.length ? cats[0][1] : 1;
  // ranking
  const by = S.ui.rankBy;
  const rank = Object.keys(o).map(id => {
    const l = lojaById(id) || { NomeFantasia: id, ABL: 0 };
    const abl = parseFloat(String(l.ABL).replace(',', '.')) || 0;
    const [v, t] = o[id];
    return { id, nome: l.NomeFantasia, v, t, m2: abl ? v / abl : 0, tm: t ? v / t : 0 };
  }).filter(r => by === 'vendas' ? r.v > 0 : by === 'm2' ? r.m2 > 0 : r.tm > 0)
    .sort((x, y) => (by === 'vendas' ? y.v - x.v : by === 'm2' ? y.m2 - x.m2 : y.tm - x.tm));
  const rk = S.ui.rankAll ? rank : rank.slice(0, 10);
  const val = r => by === 'vendas' ? r.v : by === 'm2' ? r.m2 : r.tm;
  const maxR = rank.length ? val(rank[0]) : 1;
  // 12 meses
  const ult = []; for (let i = 11; i >= 0; i--) { const m = addMonth(mes, -i); ult.push({ m, v: sum(m).v }); }

  const html = `
  ${topbar({ title: 'Painel', sub: 'Vendas coletadas pela auditoria' })}
  <main><div class="wrap">
    <div class="gutter" style="padding-top:14px">${painelAbas()}</div>
    <div class="gutter section" style="display:grid;gap:12px">
      <div class="month-nav">
        <button class="cal-nav" data-act="painelMes" data-mes="${addMonth(mes, -1)}" ${meses.length && mes <= meses[0] ? 'disabled' : ''} aria-label="Mês anterior">${ICON.left}</button>
        <strong>${esc(mesNome(mes))}</strong>
        <button class="cal-nav" data-act="painelMes" data-mes="${addMonth(mes, 1)}" ${mes >= today().slice(0, 7) ? 'disabled' : ''} aria-label="Próximo mês">${ICON.right}</button>
      </div>
      <div class="kpis">
        <div class="kpi wide"><span class="l">Vendas totais</span><span class="v num">${money(a.v)}</span>${dl(a.v, pm.v, lblPm)}${ly.v ? dl(a.v, ly.v, (isAtualM ? 'vs. mesmo período de ' : 'vs. ') + mesNome(addMonth(mes, -12))) : ''}</div>
        <div class="kpi"><span class="l">Tickets</span><span class="v num">${int(a.t)}</span>${dl(a.t, pm.t, 'mês ant.')}</div>
        <div class="kpi"><span class="l">Ticket médio</span><span class="v num">${a.t ? money(a.v / a.t) : '—'}</span>${a.t && pm.t ? dl(a.v / a.t, pm.v / pm.t, 'mês ant.') : ''}</div>
        <div class="kpi"><span class="l">Lojas com venda</span><span class="v num">${a.lj}</span><span class="d muted">${ativas} lojas ativas</span></div>
        <div class="kpi"><span class="l">Vendas diárias lançadas</span><span class="v num">${cobertura.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%</span><span class="d muted">${int(lancadasEsp)} de ${int(esperadas)} esperadas (${nFixas} lojas fixas × ${diasCorridos} dias${esperadas > nFixas * diasCorridos ? ' + eventuais no período' : ''})</span></div>
      </div>
      ${isMaster() ? `<button class="btn" data-act="relatorio" data-mes="${mes}">${ICON.chart}Baixar relatório de ${esc(MESES[+mes.slice(5) - 1])} (Excel)</button>` : ''}
      ${isAtual ? '<div class="muted" style="font-size:12.5px">Dados da última sincronização' + (S.lastSync ? ' (' + new Date(S.lastSync).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ')' : '') + '. Lançamentos ainda na fila entram após o envio.</div>' : ''}
    </div>
    ${isMaster() ? painelAuditores(mes) : ''}
    <div class="gutter section">
      <h3 class="h2">Vendas por dia</h3>
      <div class="card chart"><div class="tip num" id="tipDia">Toque em uma barra para ver o dia.</div>${barChart(dias.map(x => ({ label: x.k.slice(8), value: x.v, key: x.k, extra: x.n })), 'dia')}</div>
    </div>
    <div class="gutter section">
      <h3 class="h2">Últimos 12 meses</h3>
      <div class="card chart"><div class="tip num" id="tipMes">Toque em um mês para abrir.</div>${barChart(ult.map(x => ({ label: MESES[+x.m.slice(5) - 1].slice(0, 3), value: x.v, key: x.m, hl: x.m === mes })), 'mes')}</div>
    </div>
    <div class="section">
      <h3 class="h2 gutter">Por categoria</h3>
      <div class="list">${cats.map(([c, v]) => `<div class="hbar"><span class="n">${esc(c)}</span><span class="val num">${moneyShort(v)} <span class="muted" style="font-weight:600">${a.v ? Math.round(v / a.v * 100) : 0}%</span></span><span class="bar"><i style="width:${(v / maxCat * 100).toFixed(1)}%"></i></span></div>`).join('') || '<div class="empty">Sem vendas neste mês.</div>'}</div>
    </div>
    <div class="section">
      <div class="gutter" style="display:grid;gap:10px;margin-bottom:10px">
        <h3 class="h2" style="margin:0">Ranking de lojas</h3>
        <div class="seg">${[['vendas', 'Vendas'], ['m2', 'R$ por m²'], ['tm', 'Ticket médio']].map(([k, l]) => `<button data-rank="${k}" aria-pressed="${by === k}">${l}</button>`).join('')}</div>
      </div>
      <div class="list">${rk.map((r, i) => `<button class="hbar" data-loja="${esc(r.id)}" data-lojames="${mes}"><span class="n"><span class="rank num">${i + 1}</span>${esc(r.nome)}</span><span class="val num">${by === 'vendas' ? moneyShort(r.v) : money(val(r))}</span><span class="bar"><i style="width:${(val(r) / maxR * 100).toFixed(1)}%"></i></span></button>`).join('') || '<div class="empty">Sem dados.</div>'}
      ${rank.length > 10 ? `<button class="more" data-act="rankAll">${S.ui.rankAll ? 'Mostrar só as 10 primeiras' : 'Ver todas as ' + rank.length + ' lojas'}</button>` : ''}</div>
    </div>
  </div></main>
  ${navbar('painel')}`;
  return {
    html,
    mount() {
      $$('[data-bar]').forEach(b => b.addEventListener('click', () => {
        const kind = b.dataset.bar, key = b.dataset.key, v = +b.dataset.value;
        $$('[data-bar="' + kind + '"]').forEach(x => x.setAttribute('opacity', x === b ? '1' : '.55'));
        if (kind === 'dia') $('#tipDia').textContent = `${diaLongo(key)}: ${money(v)} · ${b.dataset.extra} lojas`;
        else { S.ui.painelMes = key; refresh(); }
      }));
    }
  };
};

function painelAuditores(mes) {
  const pa = (S.data.porAuditor || {})[mes] || {};
  const sols = solicAll().filter(s => String(s.DataPedido || '').startsWith(mes));
  const nomes = new Set(Object.keys(pa).concat(sols.map(s => s.Solicitante).filter(Boolean)));
  ((S.data && S.data.auditores) || []).forEach(a => nomes.add(a.nome));
  const rows = Array.from(nomes).map(n => {
    const ss = sols.filter(s => s.Solicitante === n);
    return { n, reg: pa[n] || 0, corr: ss.length, aprov: ss.filter(s => s.Status === 'Aprovada').length, pend: ss.filter(s => s.Status === 'Pendente').length };
  }).filter(r => r.reg || r.corr || audInfo(r.n)).sort((a, b) => b.reg - a.reg || a.n.localeCompare(b.n, 'pt-BR'));
  const max = Math.max(1, ...rows.map(r => r.reg));
  return `<div class="section">
    <h3 class="h2 gutter">Auditores no mês <span style="text-transform:none;letter-spacing:0;font-weight:600">só o master vê</span></h3>
    <div class="list">${rows.map(r => `<div class="hbar" style="grid-template-columns:auto minmax(0,1fr) auto;column-gap:12px">
      ${audAvatar(r.n, 36)}
      <span style="min-width:0"><span class="n" style="display:block">${esc(r.n)}</span>
      <span class="muted" style="font-size:12.5px">${r.corr ? `${r.corr} correç${r.corr > 1 ? 'ões' : 'ão'} pedida${r.corr > 1 ? 's' : ''}${r.aprov ? ` · ${r.aprov} aprovada${r.aprov > 1 ? 's' : ''}` : ''}${r.pend ? ` · ${r.pend} pendente${r.pend > 1 ? 's' : ''}` : ''}${r.reg ? ` · ${(r.corr / r.reg * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% dos lançamentos` : ''}` : 'Nenhuma correção pedida'}</span></span>
      <span class="val num">${int(r.reg)}<span class="muted" style="font-weight:600;font-size:12px"> lanç.</span></span>
      <span class="bar" style="grid-column:2 / -1"><i style="width:${(r.reg / max * 100).toFixed(1)}%"></i></span></div>`).join('') || '<div class="empty">Sem lançamentos neste mês.</div>'}</div>
    <div class="gutter muted" style="font-size:12px;margin-top:6px">Lançamentos contados pela data em que foram registrados no app.</div>
  </div>`;
}

async function carregarXLSX() {
  if (window.XLSX) return;
  try { await loadScript('xlsx.full.min.js'); } catch (e) { /* arquivo local ausente: tenta pela internet */ }
  if (!window.XLSX) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
}
function loadScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Não foi possível carregar o gerador de Excel. Verifique a internet.')); document.head.appendChild(s); });
}

async function baixarRelatorio(mes) {
  const btn = $('[data-act="relatorio"]'); if (btn) { btn.disabled = true; btn.lastChild.textContent = 'Gerando relatório…'; }
  try {
    if (S.data && mes + '-01' < S.data.corte && !S.mesFetched.has(mes)) {
      if (!DEMO && !navigator.onLine) throw new Error('Para meses antigos o relatório precisa de internet.');
      await ensureMes(mes);
      if (!S.mesFetched.has(mes)) throw new Error('Não foi possível carregar os lançamentos de ' + mesNome(mes) + '.');
    }
    await carregarXLSX();
    const X = window.XLSX;
    const nd = daysIn(mes);
    const vendas = merged().list.filter(v => v.data.startsWith(mes)).sort((a, b) => a.data.localeCompare(b.data) || String(a.nome).localeCompare(String(b.nome)));
    const por = {};
    vendas.forEach(v => { const o = por[v.loja] || (por[v.loja] = { v: 0, t: 0, dias: new Set() }); o.v += +v.vendas || 0; o.t += +v.ticket || 0; o.dias.add(v.data); });
    const lojasRel = lojasAll().filter(l => l['Situação'] !== 'Inativo' || por[l.IdLoja]).sort((a, b) => String(a.Luc).localeCompare(String(b.Luc), 'pt-BR', { numeric: true }));
    const abl = l => parseFloat(String(l.ABL).replace(',', '.')) || 0;
    const head1 = ['LUC', 'Loja', 'Contrato', 'Tipo', 'Categoria', 'Segmento', 'Piso', 'ABL (m²)', 'Vendas (R$)', 'Tickets', 'Ticket médio (R$)', 'Venda por m² (R$)', 'Dias lançados', 'Dias no mês', 'Dias sem lançamento', 'Situação'];
    const aoa = [['Relatório de vendas — ' + mesNome(mes) + ' — ' + (CFG.nomeShopping || '')], ['Gerado em ' + new Date().toLocaleString('pt-BR') + ' por ' + S.user.nome], [], head1];
    lojasRel.forEach((l, i) => {
      const o = por[l.IdLoja] || { v: 0, t: 0, dias: new Set() };
      const r = 5 + i;
      aoa.push([l.Luc, l.NomeFantasia, l.Contrato, l.Tipo, l.Categoria, l.Segmento, l.Piso, abl(l) || null, Math.round(o.v * 100) / 100, o.t,
        { f: `IF(J${r}>0,I${r}/J${r},"")` }, { f: `IF(H${r}>0,I${r}/H${r},"")` }, o.dias.size, nd, { f: `N${r}-M${r}` }, l['Situação']]);
    });
    const last = 4 + lojasRel.length;
    aoa.push(['', 'TOTAL', '', '', '', '', '', { f: `SUM(H5:H${last})` }, { f: `SUM(I5:I${last})` }, { f: `SUM(J5:J${last})` }, { f: `IF(J${last + 1}>0,I${last + 1}/J${last + 1},"")` }, { f: `IF(H${last + 1}>0,I${last + 1}/H${last + 1},"")` }, { f: `SUM(M5:M${last})` }, '', { f: `SUM(O5:O${last})` }, '']);
    const ws1 = X.utils.aoa_to_sheet(aoa);
    const fmt = (ws, col, z, r0, r1) => { for (let r = r0; r <= r1; r++) { const c = ws[col + r]; if (c) c.z = z; } };
    ['I', 'K', 'L'].forEach(c => fmt(ws1, c, '#,##0.00', 5, last + 1));
    fmt(ws1, 'H', '#,##0.00', 5, last + 1);
    ws1['!cols'] = [8, 30, 11, 12, 22, 22, 8, 10, 15, 10, 15, 16, 13, 11, 18, 10].map(w => ({ wch: w }));
    ws1['!autofilter'] = { ref: `A4:P${last}` };
    const head2 = ['Data', 'LUC', 'Loja', 'Contrato', 'Vendas (R$)', 'Ticket', 'Responsável', 'Auditor', 'Registrado em', 'Código'];
    const rows2 = [head2].concat(vendas.map(v => {
      const l = lojaById(v.loja) || {};
      const [y, m, d] = v.data.split('-').map(Number);
      return [{ t: 'n', v: (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5, z: 'dd/mm/yyyy' }, l.Luc || '', l.NomeFantasia || v.nome, v.contrato || l.Contrato || '', +v.vendas || 0, +v.ticket || 0, v.resp || '', audNome(v.auditor), dtBR(v.hora || ''), v.id];
    }));
    const ws2 = X.utils.aoa_to_sheet(rows2);
    fmt(ws2, 'A', 'dd/mm/yyyy', 2, rows2.length); fmt(ws2, 'E', '#,##0.00', 2, rows2.length);
    ws2['!cols'] = [11, 8, 30, 11, 14, 8, 20, 18, 17, 10].map(w => ({ wch: w }));
    ws2['!autofilter'] = { ref: `A1:J${rows2.length}` };
    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws1, 'Resumo por loja');
    X.utils.book_append_sheet(wb, ws2, 'Lançamentos');
    X.writeFile(wb, `Vendas ${mesNome(mes)}.xlsx`);
    toast('Relatório baixado.');
  } catch (e) {
    toast(e.message);
  }
  if (btn) { btn.disabled = false; btn.lastChild.textContent = 'Baixar relatório de ' + MESES[+mes.slice(5) - 1] + ' (Excel)'; }
}

function barChart(items, kind) {
  const W = 340, H = 150, top = 8, bottom = 22, left = 4;
  const max = Math.max(1, ...items.map(i => i.value));
  const n = items.length, bw = (W - left) / n;
  const nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); const m = max / p; return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(x => m <= x) * p; })();
  const y = v => top + (H - top - bottom) * (1 - v / nice);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras">`;
  [0.5, 1].forEach(f => { s += `<line x1="0" x2="${W}" y1="${y(nice * f)}" y2="${y(nice * f)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${W}" y="${y(nice * f) - 3}" text-anchor="end" font-size="9" fill="var(--muted)">${esc(moneyShort(nice * f))}</text>`; });
  s += `<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
  items.forEach((it, i) => {
    const x = left + i * bw, h = y(0) - y(it.value);
    const fill = it.hl ? 'var(--brand-strong)' : 'var(--brand)';
    s += `<g data-bar="${kind}" data-key="${it.key}" data-value="${it.value}" data-extra="${it.extra || 0}" style="cursor:pointer" opacity="${it.hl === false ? .6 : 1}">
      <rect x="${x}" y="${top}" width="${bw}" height="${H - top - bottom}" fill="transparent"/>
      <rect x="${x + bw * .15}" y="${y(it.value)}" width="${bw * .7}" height="${Math.max(it.value ? 1.5 : 0, h)}" rx="${Math.min(3, bw * .2)}" fill="${fill}"/>
      ${n <= 12 || i % 5 === 0 || i === n - 1 ? `<text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${esc(it.label)}</text>` : ''}</g>`;
  });
  return s + '</svg>';
}

/* Planta baixa por piso (formas iguais às do painel do Power BI). contrato = sugestão inicial de qual loja ocupa o espaço; o master troca no app. */
window.MAPA_PLANTA = window.MAPA_PLANTA || {"L1":{"vb":[42,137,1826,599],"corredor":["m 149.4,234.4 0.2,84.8 27.5,0.2 c 15.2,0.1 28,0 28.7,-0.2 0.6,-0.1 4.5,-3.2 8.8,-6.8 10.1,-8.8 21.8,-18.6 23.5,-20.1 l 1.5,-1.1 -0.1,-19.8 -0.1,-19.7 h -41.8 l -0.3,-16.2 c -0.3,-16.8 -0.1,-84.9 0.2,-85.4 0.1,-0.1 29.3,-0.3 64.9,-0.3 l 64.6,0.1 0.2,36.2 0.1,36.2 h -12.6 l -12.7,-0.1 -0.1,116.1 -0.1,116.1 1.4,0.1 c 0.8,0 21.6,0.1 46.3,0.2 l 45,0.1 0.8,1.2 c 1.6,2.5 11.2,15 11.7,15.4 0.3,0.2 60,0.4 132.8,0.4 h 132.1 l 3.4,3.8 c 1.8,2.1 7.5,8.2 12.6,13.7 5.1,5.4 11,11.9 13.2,14.2 2.1,2.3 4.2,4.4 4.6,4.7 0.4,0.2 4.2,0.3 8.3,0.2 l 7.6,-0.2 -0.1,-24.8 c -0.1,-13.6 0.1,-25.1 0.2,-25.6 0.4,-0.8 1.9,-0.9 23.5,-0.9 h 23.2 l 0.2,3.4 c 0.1,1.9 0.1,18.2 0.1,36.4 l -0.1,32.9 13.6,8.1 13.6,8.2 6.7,0.3 c 7.8,0.3 328.3,0.1 349.6,-0.2 l 14.5,-0.2 8.2,-7.2 c 4.6,-4 11.5,-10.2 15.6,-13.8 4.1,-3.6 11.7,-10.3 17,-15 5.3,-4.7 13,-11.4 17,-15 4.1,-3.6 9.9,-8.8 13.2,-11.6 3.2,-2.8 6.4,-5.4 7.2,-5.9 1.2,-0.6 29.8,-0.8 223.3,-0.8 h 221.9 l 8.3,-7.4 c 4.5,-4.1 10.6,-9.5 13.5,-12.1 3,-2.6 7.9,-7 11.1,-9.8 3.2,-2.8 8.7,-7.7 12.2,-11 3.6,-3.2 7,-6 7.7,-6.3 0.6,-0.2 25,-0.5 57.4,-0.5 h 56.2 l 0.1,26.1 c 0.1,63.8 -0.1,150.6 -0.3,150.9 -0.1,0.1 -28.8,0.2 -63.6,0.3 -42.8,0 -63.3,0.2 -63.6,0.5 -0.2,0.3 -6.1,5.7 -13.1,12 -7,6.3 -16.3,14.8 -20.7,18.8 -4.4,4 -10.1,9.1 -12.6,11.4 -2.6,2.3 -7.7,6.9 -11.4,10.3 -5.9,5.4 -6.9,6.2 -8.8,6.5 -1.2,0.2 -117.7,0.2 -259,0.2 l -256.8,-0.2 -1.7,-1.3 c -0.9,-0.8 -4.8,-4.1 -8.4,-7.5 -3.7,-3.4 -9.2,-8.3 -12.1,-10.9 -2.9,-2.6 -5.4,-4.9 -5.4,-5.2 0,-0.4 0,-5.6 0.1,-11.9 0,-6.2 -0.1,-11.5 -0.3,-11.8 -0.2,-0.3 -3.2,-3.2 -6.7,-6.6 l -6.3,-6.1 H 934.9 l -170.7,0 -5.5,5.6 c -3.1,3.1 -8.9,9.2 -13.1,13.6 l -7.5,7.9 -11.3,-0.1 h -11.2 l -4.4,3.9 c -2.5,2.1 -8.1,6.9 -12.5,10.7 -4.3,3.8 -10.5,9.1 -13.6,11.8 -3.1,2.8 -7.7,6.7 -10.1,8.7 -2.4,2.1 -7,6 -10.2,8.8 -3.2,2.8 -6.6,5.4 -7.4,5.9 -1.5,0.9 -5.7,0.9 -67,0.9 -48.6,0 -65.7,-0.1 -66.5,-0.6 -1.4,-0.8 -26.7,-26.1 -33.6,-33.7 -3,-3.3 -8.2,-8.8 -11.6,-12.4 l -6.1,-6.4 H 298.4 v 49.6 l -2.8,3.1 c -1.6,1.6 -3.5,3.3 -4.2,3.7 -1.1,0.6 -4,0.7 -12.5,0.8 -10.6,0.1 -11.1,0.1 -9.2,0.8 1.1,0.5 1.9,1.2 2.1,1.9 0.4,1.4 0.1,33.1 -0.4,33.5 -0.4,0.4 -25.4,0.5 -25.8,0.1 -0.2,-0.1 -0.3,-7.9 -0.3,-17.1 l 0.1,-16.9 1.2,-0.9 c 1.1,-0.9 1.8,-0.9 7.2,-0.8 3.3,0.1 6.4,0.1 6.8,-0.1 0.3,-0.2 -2.1,-0.5 -5.6,-0.6 -3.4,-0.1 -7.2,-0.2 -8.5,-0.2 -1.2,-0 -2.6,-0.2 -2.9,-0.4 -0.6,-0.3 -19.8,-27.1 -21.4,-29.8 l -0.9,-1.5 h -21.8 v 70 H 127.7 c -39.4,0 -72,0.1 -72.4,0.2 -0.6,0.2 -0.7,-10.1 -0.6,-60.8 0,-33.5 0.1,-61.1 0.4,-61.3 0.1,-0.2 40.8,-0.4 90.4,-0.5 49.6,-0 90.6,-0.1 91.1,-0.2 0.8,-0.1 0.8,-3.8 0.8,-70.1 v -70.1 l -3.8,-4.2 -3.8,-4.2 -0.1,-17.2 -0.1,-17.2 -6.5,-6.8 c -3.5,-3.7 -9.4,-10.1 -13.1,-14.1 -3.6,-4.1 -7.9,-8.6 -9.4,-10.2 l -2.6,-2.9 h -71.4 c -62.3,0 -71.6,-0.1 -71.8,-0.8 -0.4,-0.9 -0.4,-232.8 -0.1,-233.8 0.2,-0.6 7.6,-0.7 47.4,-0.7 h 47.1 z m 0,0"],"espacos":[{"id":"L1-01","d":"m 1612.9,696.6 v 27.8 h -466 v -55.5 h 466 z m 0,0","contrato":"12000","cx":1172.9,"cy":694.9,"r":26.7},{"id":"L1-02","d":"m 221,659 c 1.5,2.4 1.6,2.6 12,17 4.3,5.9 8.1,11.3 8.3,11.9 0.4,0.7 0.5,6.8 0.5,18.6 l -0.2,17.6 -19.4,0.2 c -10.7,0.2 -19.5,0.2 -19.8,0.2 -0.2,-0.1 -0.4,-54.9 -0.1,-67.3 0,-0.2 3.9,-0.4 8.7,-0.4 h 8.6 z m 0,0","contrato":"100196","cx":220.3,"cy":690.9,"r":19.1},{"id":"L1-03","d":"m 473.9,634.7 c 1.2,1.4 3.9,4.2 5.9,6.4 2.1,2.2 6.1,6.4 8.8,9.2 2.7,2.9 11.4,11.8 19.2,19.8 l 14.3,14.5 108,0.5 0.2,19.7 0.1,19.6 -177.6,-0.1 -177.7,-0.2 0.2,-17.2 c 0,-9.4 0.2,-17.3 0.4,-17.6 0.1,-0.2 3.9,-0.5 8.4,-0.5 h 8.1 l 4.4,-4.4 4.3,-4.4 v -47.7 h 170.9 z m 0,0","contrato":"100248","cx":345.2,"cy":676.4,"r":43.9},{"id":"L1-04","d":"m 1728.9,667.6 v 56.8 h -113.4 l -0.1,-55.5 h 49.3 l 2.2,-1.8 c 1.2,-1.1 5,-4.4 8.4,-7.7 3.4,-3.1 8.4,-7.6 11,-10 8.3,-7.4 19.8,-17.9 21.7,-19.8 0.3,-0.3 3.8,-3.4 7.8,-7 4,-3.5 8.5,-7.6 10,-9.1 1.5,-1.4 2.8,-2.7 2.9,-2.7 0,0 0.1,25.6 0.1,56.8 z m 0,0","contrato":"100201","cx":1691.4,"cy":688.9,"r":34.4},{"id":"L1-05","d":"m 1856.5,661 c 0.1,28.4 0.1,54.3 0.2,57.5 l 0.1,5.9 h -125.4 l 0.1,-57.5 v -57.5 h 124.9 z m 0,0","contrato":"129","cx":1787.4,"cy":665.4,"r":55.4},{"id":"L1-06","d":"m 1110.2,613 5.8,5.7 v 11.9 l -0.1,11.9 1.4,1.3 c 0.8,0.7 6.3,5.7 12.3,11 6,5.4 11.8,10.6 12.8,11.5 l 1.8,1.8 -0.1,56 -88.3,0.2 -88.4,0.1 0.1,-58.5 0.1,-58.5 h 136.8 z m 0,0","contrato":"11800","cx":1023.4,"cy":663.4,"r":55.4},{"id":"L1-07","d":"m 964.8,666 0.1,58.4 h -165.8 v -41.4 c 0,-22.8 0.1,-49.1 0.2,-58.5 l 0.1,-17.1 82.7,0.1 82.6,0.1 z m 0,0","contrato":"11702","cx":855.2,"cy":663.4,"r":55.4},{"id":"L1-08","d":"m 796.5,615.5 c 0.2,12.7 0.2,103.4 0,106.2 l -0.2,2.6 H 632.9 l 0.2,-19.4 c 0.1,-10.6 0.2,-19.5 0.2,-19.8 0.1,-0.2 5.6,-0.4 12.3,-0.4 h 12.2 l 3.8,-3.2 c 2.1,-1.8 5.4,-4.6 7.5,-6.4 2.1,-1.7 10.8,-9.2 19.4,-16.6 22.6,-19.5 25.4,-21.8 27.1,-23.1 1.6,-1.1 1.8,-1.1 12.4,-0.9 l 10.9,0.2 4,-4.1 c 2.2,-2.3 7.5,-7.8 11.8,-12.2 4.3,-4.4 8.4,-8.8 9.1,-9.6 l 1.4,-1.6 h 31.3 z m 0,0","contrato":"79","cx":748.9,"cy":675.4,"r":45.1},{"id":"L1-09","d":"m 234.7,559.5 v 39.9 l -89.6,0.1 c -49.3,0.1 -89.8,-0.1 -90,-0.3 -0.4,-0.3 -0.8,-78.1 -0.4,-79.1 0.2,-0.6 16.9,-0.7 90.2,-0.6 l 89.9,0.1 z m 0,0","contrato":"10701","cx":92.5,"cy":557.4,"r":38.2},{"id":"L1-10","d":"m 83,422 c 0.1,5.3 0.1,10.1 0.2,10.6 0.1,0.6 0.1,1.3 0.1,1.6 0.1,0.5 14.8,0.6 71.8,0.6 h 71.8 v 8.5 c 0,4.6 0.2,9.1 0.3,9.9 0.2,0.9 1.6,3 3.6,5.1 l 3.3,3.6 0.3,4.8 c 0.1,2.6 0.2,14.9 0.2,27.3 l -0.1,22.5 H 54.7 l -0.1,-52.1 -0.1,-52.1 h 28.5 z m 0,0","contrato":"321","cx":94.4,"cy":474.4,"r":40.1},{"id":"L1-11","d":"m 197,388 c 0.4,0.4 3.8,3.9 7.4,7.9 7.1,7.7 17.5,18.9 20.7,22.2 l 1.8,1.9 v 11.8 l -4.6,0.4 c -2.5,0.1 -34.2,0.3 -70.5,0.3 H 85.9 v -11.2 c 0,-8.6 -0.1,-11.2 -0.6,-11.3 -0.4,-0.1 -7.2,-0.1 -15.2,-0.2 -8,-0.1 -14.8,-0.2 -15,-0.4 -0.5,-0.5 -0.9,-20 -0.5,-21.1 0.2,-0.6 9.2,-0.8 71,-0.8 55.8,0 70.8,0.2 71.4,0.6 z m 0,0","contrato":"150","cx":106.4,"cy":407.4,"r":21.0},{"id":"L1-12","d":"m 1856.1,339.9 c 0.2,0.2 0.5,81.4 0.4,85.6 l -0.1,1.3 -57.1,-0.1 c -50.1,-0.2 -57.3,-0.1 -58.2,0.6 -0.6,0.4 -5.6,4.8 -11,9.8 -5.5,5 -14.8,13.2 -20.7,18.5 -5.9,5.2 -12.6,11.2 -14.9,13.4 -2.4,2.2 -4.8,4.1 -5.4,4.4 -0.7,0.2 -3.5,0.4 -6.3,0.4 -4.9,0 -5.2,-0 -5.5,-1.1 -0.4,-1.3 -0.4,-132.6 -0.1,-132.9 0.2,-0.3 178.7,-0.2 178.9,0.1 z m 0,0","contrato":"12802","cx":1722.9,"cy":385.6,"r":45.8},{"id":"L1-13","d":"m 1674.2,406.6 v 67 l -63.3,0.2 -63.3,0.1 -0.3,-1.8 c -0.4,-1.8 -0.4,-132 -0.1,-132.3 0.1,-0.1 28.8,-0.2 63.6,-0.2 h 63.4 z m 0,0","contrato":"13200","cx":1609.0,"cy":401.6,"r":61.1},{"id":"L1-14","d":"m 1544.3,406.8 0.1,67.1 h -63.5 c -34.9,0 -63.5,-0 -63.6,-0.1 -0.1,-0.4 -0.2,-108.6 -0.1,-119.9 l 0.2,-14.2 h 63.4 l 63.3,0 z m 0,0","contrato":"134","cx":1479.2,"cy":401.6,"r":61.1},{"id":"L1-15","d":"m 1414.2,339.8 c 0.6,0 0.9,124.8 0.4,130.7 l -0.3,3.3 -64.1,-0.1 -64.1,-0.2 v -66.8 c 0,-36.7 0.2,-66.8 0.3,-67 0.3,-0.2 126.1,-0.2 127.7,-0 z m 0,0","contrato":"13600","cx":1348.2,"cy":401.7,"r":61.1},{"id":"L1-16","d":"m 1283.2,340 c 0.2,0.1 0.4,125.9 0.2,133.2 0,0.5 -4.3,0.6 -19.7,0.6 h -19.8 l -10.9,9.6 c -10.6,9.4 -15.5,13.8 -33,29.1 -8.4,7.4 -14.2,12.5 -18.9,16.8 -1.3,1.2 -3.9,3.6 -5.8,5.1 -1.8,1.6 -4.3,3.8 -5.6,5 l -2.3,2.2 -0.3,-1.4 c -0.4,-1.8 -0.4,-200.1 -0.1,-200.4 0.3,-0.3 115.7,-0.2 116,0.1 z m 0,0","contrato":"81","cx":1222.9,"cy":395.7,"r":55.4},{"id":"L1-17","d":"m 1164.3,441.5 0.1,101.8 -47.8,0.1 c -55.2,0.1 -60.2,0 -60.7,-0.3 -0.3,-0.4 -0.6,-202.1 -0.3,-203 0.2,-0.4 14.8,-0.5 54.4,-0.5 h 54.2 z m 0,0","contrato":"100275","cx":1107.5,"cy":391.6,"r":51.6},{"id":"L1-18","d":"m 1052.6,339.8 c 0.2,0 0.3,45.8 0.3,101.8 v 101.8 h -84.9 l -0.2,-2.6 c -0.3,-3.7 -0.4,-200.6 -0.1,-200.9 0.2,-0.2 83.4,-0.2 84.9,0.1 z m 0,0","contrato":"254","cx":1009.5,"cy":381.6,"r":42.0},{"id":"L1-19","d":"m 964.6,339.8 c 0.2,0 0.3,45.8 0.3,101.8 v 101.8 l -31.1,0.1 c -33.2,0.1 -44.1,0 -44.3,-0.2 -0.2,-0.1 -0.2,-131.7 -0.2,-182.6 l 0.1,-21.1 37.4,0.1 c 20.5,0.1 37.5,0.2 37.8,0.2 z m 0,0","contrato":"14200","cx":925.3,"cy":375.5,"r":36.3},{"id":"L1-20","d":"m 886.6,339.8 c 0.2,0 0.3,45.8 0.3,101.8 v 101.8 l -45.1,-0.1 -45.2,-0.2 -11,-6.5 c -6,-3.6 -11.7,-7 -12.5,-7.5 l -1.7,-0.9 V 339.6 l 57.4,0.1 c 31.5,0.1 57.5,0.1 57.8,0.2 z m 0,0","contrato":"143","cx":827.4,"cy":395.6,"r":55.4},{"id":"L1-21","d":"m 768.5,346.6 c 0.4,9.1 0.5,105.2 0.1,106.6 l -0.2,1.1 h -49.5 l 0.1,25.6 c 0.1,23.4 0,25.6 -0.8,25.6 -0.4,0 -3.2,-0.1 -6.2,-0.1 l -5.4,-0.1 -6.9,-7.6 c -3.8,-4.2 -10,-10.9 -13.7,-14.9 -3.7,-4 -8.1,-8.7 -9.6,-10.5 l -2.9,-3.2 -17,-0.1 -16.9,-0.1 v -16.5 l 4.4,0.1 4.3,0.1 0.1,-55.9 c 0.1,-30.8 0.2,-56.2 0.3,-56.5 0.1,-0.3 20.6,-0.5 59.9,-0.5 h 59.7 z m 0,0","contrato":"199","cx":705.4,"cy":397.6,"r":57.3},{"id":"L1-22","d":"m 645.6,339.9 c 0.2,0.2 0.5,100.5 0.3,108.9 0,1.1 -0.1,1.1 -4.5,1.1 h -4.5 v 19 l -10.8,0.1 c -27.2,0.1 -63.2,0 -63.5,-0.1 -0.4,-0.4 -0.4,-128.9 0,-129.1 0.8,-0.2 82.7,-0.1 83,0.1 z m 0,0","contrato":"315","cx":602.3,"cy":379.6,"r":40.1},{"id":"L1-23","d":"m 559.2,340 c 0.4,0.3 0.4,128.4 0.1,128.8 -0.2,0.1 -19.4,0.2 -42.7,0.2 l -42.4,0.1 -0.1,-64.5 c -0,-35.5 0.2,-64.6 0.4,-64.8 0.6,-0.4 84.4,-0.2 84.7,0.1 z m 0,0","contrato":"100276","cx":516.1,"cy":381.6,"r":42.0},{"id":"L1-24","d":"m 405.3,244.4 c 0.1,52.1 0.2,94.8 0.4,94.9 0.1,0.2 14.4,0.3 31.6,0.3 17.2,0.1 31.9,0.1 32.8,0.2 l 1.3,0 v 129 l -10.1,0.1 c -26.8,0.1 -52.5,0 -52.9,-0.2 -0.2,-0.1 -3.1,-3.8 -6.2,-8 -3.1,-4.2 -6,-7.8 -6.2,-8 -0.2,-0.2 -20.9,-0.3 -46,-0.3 h -45.6 v -227.5 h 12.4 c 6.9,0 12.6,-0.2 12.8,-0.4 0.2,-0.2 0.3,-17.1 0.3,-37.4 0,-20.3 0.2,-37.1 0.4,-37.2 0.1,-0.2 17.1,-0.2 37.6,-0.1 l 37.3,0.1 z m 0,0","contrato":"1010","cx":366.4,"cy":385.5,"r":61.1},{"id":"L1-25","d":"m 194.3,149.8 c 0.5,0.3 0.6,11.6 0.8,52.4 l 0.1,51.9 20.9,0.2 20.8,0.1 -0.1,17.9 -0.2,17.9 -3.2,2.8 c -6.4,5.5 -16.9,14.4 -22.2,18.9 -2.9,2.6 -5.6,4.6 -5.9,4.6 -0.4,0.1 -12.4,0.1 -27,0.2 l -26.4,0.1 v -83.3 c 0,-45.8 0.2,-83.5 0.4,-83.6 0.4,-0.5 41.2,-0.4 42,0.1 z m 0,0","contrato":"59","cx":183.9,"cy":281.4,"r":32.5},{"id":"L1-26","d":"m 1446.4,571.1 c 0,37.9 -0.1,48.3 -0.6,48.6 -0.7,0.6 -117.9,0.9 -119.5,0.4 -0.9,-0.2 -0.9,-3.2 -0.9,-48.8 v -48.5 h 121 z m 0,0","contrato":"124","cx":1373.4,"cy":570.9,"r":47.8},{"id":"L1-27","d":"m 1532.1,552.6 c -0.1,16.2 -0.4,38.1 -0.6,48.5 l -0.3,18.9 -40.6,0.2 c -32.4,0.1 -40.7,0.1 -41,-0.4 -0.2,-0.4 -0.4,-22.2 -0.3,-48.7 v -48 l 40.7,-0.2 c 22.4,-0.1 41.1,-0.1 41.6,-0 0.9,0.2 0.9,1.4 0.5,29.8 z m 0,0","contrato":"12605","cx":1489.3,"cy":562.7,"r":40.1},{"id":"L1-28","d":"m 1322.9,571.1 c 0,38.7 -0.1,48.2 -0.6,48.7 -0.4,0.4 -10.1,0.5 -31.4,0.4 -16.9,-0.1 -31,-0.2 -31.2,-0.2 -0.3,-0.1 -0.5,-15.5 -0.4,-48.4 l 0.1,-48.4 30.9,-0.2 c 17,-0.1 31.3,-0.1 31.8,-0 0.8,0.1 0.8,2.8 0.8,48.3 z m 0,0","contrato":"","cx":1289.3,"cy":552.7,"r":30.6},{"id":"L1-29","d":"m 1688,559.5 c 0.3,1.1 0.4,35.9 0.1,36.7 -0.2,0.6 -2.6,2.9 -5.2,5.2 -2.6,2.3 -8.3,7.4 -12.6,11.3 l -7.9,7.1 -12.8,0.1 c -7.1,0.1 -18.8,0.1 -25.9,0 -7.1,-0.1 -13.3,-0.1 -13.6,-0.1 -0.5,0 -0.7,-6.3 -0.7,-30 v -30 l 38.9,-0.1 c 21.3,-0.1 39,-0.1 39.2,-0.2 0.2,-0.1 0.3,-0.1 0.4,0 z m 0,0","contrato":"19","cx":1637.4,"cy":587.4,"r":28.6},{"id":"L1-30","d":"m 1687.8,523 c 0.3,0.3 0.8,31.9 0.4,33 l -0.2,1.1 -38.9,-0.1 c -21.4,-0.1 -39.1,-0.2 -39.2,-0.2 -0.2,0 -0.4,-7.6 -0.4,-17 v -17 l 10.4,-0.1 c 11.9,-0.2 67.8,0.1 67.9,0.2 z m 0,0","contrato":"9","cx":1625.4,"cy":538.7,"r":17.2}]},"L2":{"vb":[137,34,1627,1169],"corredor":["m 246.4,261.8 c 0.3,0.3 0.4,2.2 0.5,15.6 l 0.1,6.7 15.6,-0.1 15.6,-0.1 0.1,57 0.1,57.1 1.8,0.4 c 1,0.2 20.4,0.2 43.2,0.1 l 41.4,-0.2 0.2,1.5 c 0.1,0.9 0.2,93.4 0.2,205.6 0,112.2 0.1,204.9 0.1,206.1 0.1,2 0.4,2.4 4.7,7 2.6,2.7 6.9,7.3 9.6,10.4 2.7,3 7.1,7.7 9.6,10.4 2.6,2.7 5.5,5.9 6.5,7 l 1.6,2 -0.1,9.5 -0.1,9.6 -5.1,4.4 c -2.9,2.3 -5.4,4.6 -5.7,5 -0.7,1.1 -0.6,41.9 0.2,43.5 0.7,1.3 4.8,6.4 11.9,14.4 2.4,2.7 5.4,6.4 6.9,8.2 1.4,1.9 3,3.6 3.5,3.8 0.4,0.2 10.5,0.3 22.3,0.2 L 452.8,946.5 457.5,941 c 2.6,-3.1 4.9,-5.5 5,-5.5 0.2,0 2.9,3.3 5.9,7.4 3.1,4.1 6.2,8.1 7,9 l 1.4,1.6 14.8,0.3 c 8.1,0.1 15.4,0.1 16.2,-0.1 l 1.5,-0.4 0.1,-17.8 c 0,-9.8 0.1,-17.9 0.1,-18.2 0,-0.3 2.1,-3.1 4.5,-6.1 2.5,-3.1 4.5,-5.8 4.5,-6.1 0,-0.6 -6.7,-7.1 -10.4,-10.2 l -1.8,-1.4 -21.2,-0.2 -21.3,-0.2 -0.1,-21.5 c -0.1,-19.5 -0.1,-21.6 0.7,-22.1 0.6,-0.4 12,-0.6 48.5,-0.6 H 560.5 v 35.4 l -6.9,-0.3 C 549.9,883.5 545.2,883.5 543.4,883.7 L 540,884.1 l 0.1,35.2 0,35.2 1.6,0.1 c 0.9,0 12.6,0 25.9,0 h 24.4 l 5.2,-6.4 c 2.9,-3.5 7.1,-8.6 9.3,-11.4 2.2,-2.8 5.3,-6.4 6.8,-8.1 l 2.7,-3.1 h 91 l 3.6,3.9 c 7.6,8.3 18.8,19.9 37.9,39.4 l 8.9,9.1 -0.1,22.7 c -0.1,12.5 -0.1,25.3 0,28.6 V 1035 l 35.9,0.1 35.9,0.1 0.1,44.1 L 829.5,1123.5 h 146 v -43.8 c 0,-34.6 0.1,-43.8 0.6,-43.8 0.3,0 62.7,0 138.5,-0.1 75.9,0 138.1,0.1 138.2,0.3 0.4,0.4 0.5,151.1 0.2,153.4 L 1252.9,1191 H 756 v -95.9 L 730.6,1095 h -25.4 l -3.9,2.1 c -2.2,1.1 -7.3,3.9 -11.5,6.2 l -7.5,4.2 -35.3,0.1 c -28.2,0.1 -35.5,-0.1 -36.2,-0.6 -0.4,-0.3 -2.9,-3.3 -5.6,-6.6 -2.6,-3.4 -5.5,-6.8 -6.3,-7.7 L 597.3,1091 h -44.4 l -1.6,1.6 c -0.9,0.9 -4.2,4.6 -7.4,8.2 l -5.9,6.6 -68.1,0.1 c -37.5,0.1 -70.8,0.1 -74.1,0 -3.3,-0.1 -6.9,0.1 -7.9,0.2 l -1.9,0.3 -0.1,20.8 -0.1,20.8 -5.2,4.2 -5.2,4.3 -11.5,0.5 -0.1,16.1 L 363.5,1191 h -52 v -32.5 h -13.8 l -9,-9 -0.1,-6.1 c -0.1,-6.2 -0.5,-22.8 -0.7,-26.9 -0.1,-1.2 0.1,-2.8 0.2,-3.4 0.2,-0.5 0.4,-15.6 0.4,-33.4 l 0.1,-32.4 4.5,-3.2 c 2.5,-1.7 5.8,-4 7.2,-5 1.5,-1 2.9,-1.9 3,-2 0.1,-0.1 0.2,-11.6 0.1,-25.5 l -0.1,-25.3 -4.5,-4.6 -4.6,-4.6 v -17 c 0,-15.4 -0.1,-17 -0.9,-17.9 -4.1,-4.6 -10.3,-11.6 -15.1,-17.1 L 272.9,918.5 211.3,918.4 149.8,918.2 149.6,889.4 149.5,860.5 l 13,0.1 c 7.1,0 13.1,-0.1 13.3,-0.2 0.2,-0.2 0.3,-6.2 0.2,-13.4 l -0.1,-13 H 229.5 v 34.5 l 2.4,0.1 c 1.3,0 7.8,0 14.4,0 C 252.9,868.5 258.6,868.5 259,868.5 c 0.6,0 0.8,-23.4 0.6,-208.4 C 259.6,545.5 259.4,451.4 259.2,451.1 259.1,450.6 251.8,450.5 224.9,450.5 H 190.8 L 190.9,356 191,261.5 l 8.6,-0.1 c 13.7,-0.2 46.5,0.1 46.8,0.4 z m 0,0"],"espacos":[{"id":"L2-01","d":"M 680.9,1150.4 680.8,1190.8 646.1,1190.9 611.6,1191 v -40.1 c 0.1,-22.1 0.1,-40.3 0.2,-40.5 0.1,-0.2 15.8,-0.3 34.7,-0.4 H 681 Z m 0,0","contrato":"100066","cx":645.6,"cy":1144.0,"r":34.4},{"id":"L2-02","d":"m 537,1150.5 v 40.5 h -73.2 l 0.1,-40.1 c 0,-22.1 0.1,-40.2 0.1,-40.5 C 464,1110.1 480.4,1110 500.5,1110 H 537 Z m 0,0","contrato":"337","cx":499.8,"cy":1146.0,"r":36.3},{"id":"L2-03","d":"M 461.5,1150.4 V 1191 h -95.4 l -0.2,-14.4 c -0.1,-7.9 -0.1,-14.7 0,-15 0.2,-0.4 1.6,-0.6 4.8,-0.6 h 4.6 l 6.6,-5.1 6.6,-5 v -40.7 l 36.5,-0.1 36.5,-0.1 z m 0,0","contrato":"100087","cx":423.8,"cy":1145.9,"r":36.3},{"id":"L2-04","d":"m 163.4,1106.5 c 0.4,0 0.5,-0.2 0.3,-0.6 -0.2,-0.4 0,-0.3 0.5,0.1 0.8,0.6 2.8,0.7 11.8,0.6 5.9,-0 15.4,-0.1 21.1,-0.2 11.3,-0.1 45.4,-0.1 49,0.1 1.2,0.1 10.6,0.1 20.9,0.2 10.2,0.1 18.8,0.2 19,0.5 0.2,0.2 0.4,9.9 0.4,21.4 0,15.1 0.2,21.4 0.6,22.1 0.3,0.6 2.6,3 5.1,5.5 l 4.6,4.5 6.3,0.2 6.4,0.2 v 29.5 l -79.9,0.1 L 149.5,1191 l -0.1,-17.2 c 0,-9.5 0,-18.4 0,-19.8 0,-1.4 0,-12.5 0,-24.8 l 0.1,-22.2 6.1,-0.2 c 5.1,-0.1 6.1,-0.2 6,-0.9 -0.2,-0.6 -0.1,-0.6 0.4,-0.1 0.3,0.3 0.9,0.6 1.3,0.6 z m 0,0","contrato":"82","cx":189.4,"cy":1147.5,"r":40.1},{"id":"L2-05","d":"M 753.5,1144.2 V 1191 h -70 v -40.4 c 0,-22.2 0.2,-40.6 0.4,-41 0.5,-0.8 19.2,-11 21.2,-11.6 0.9,-0.2 12.1,-0.5 25,-0.5 L 753.5,1097.5 Z m 0,0","contrato":"204","cx":717.5,"cy":1131.5,"r":34.4},{"id":"L2-06","d":"m 597.4,1094.6 c 7.9,9.4 11.5,14.2 11.8,15.8 0.4,2.2 0.3,78.4 -0.1,79.7 -0.2,0.8 -2.3,0.9 -34.9,0.9 H 539.5 v -81.3 l 1.1,-1.6 c 0.6,-0.8 3.8,-4.4 7.1,-8.1 l 6,-6.6 H 596.5 Z m 0,0","contrato":"100203","cx":573.5,"cy":1127.5,"r":34.4},{"id":"L2-07","d":"m 297.9,1037.9 c 0,0.2 -1.9,1.6 -4.2,3.1 -2.3,1.5 -5,3.4 -5.8,4.1 l -1.6,1.3 0.2,28.8 c 0.2,20.6 0,28.8 -0.3,29.1 -0.8,0.4 -135.2,0.6 -136,0.1 -0.5,-0.2 -0.6,-8.1 -0.6,-33.2 0,-18.1 0.1,-33.1 0.4,-33.2 0.4,-0.5 148.1,-0.5 148.1,0 z m 0,0","contrato":"100082","cx":181.5,"cy":1069.5,"r":32.5},{"id":"L2-08","d":"m 1752.5,1113.5 v 77.5 h -497 v -77.4 c 0,-51.2 0.1,-77.5 0.5,-77.7 0.2,-0.1 112.1,-0.1 248.5,0 l 248,0.1 z m 0,0","contrato":"20102","cx":1333.5,"cy":1111.8,"r":74.5},{"id":"L2-09","d":"m 272.2,921.6 c 0.7,0.6 2.4,2.4 3.6,4 3.3,4 10.9,12.6 13.7,15.8 L 292,943.9 v 14.2 c 0,7.8 0.1,15.6 0.4,17.3 0.3,3.1 0.3,3.2 4.8,7.9 L 301.5,988 301.4,1011.4 301.2,1034.8 225.4,1034.9 149.5,1035 v -56.9 c 0,-31.3 0.1,-57.1 0.4,-57.2 C 150,920.6 177.4,920.5 210.6,920.5 h 60.4 z m 0,0","contrato":"217","cx":205.5,"cy":976.5,"r":55.4},{"id":"L2-10","d":"m 510.4,900.1 c 2.7,2.6 5,4.8 5.1,5.1 0.1,0.2 -0.4,1.1 -1.1,1.8 -2.2,2.3 -6.4,7.8 -7.2,9.2 -0.6,1.2 -0.8,4.2 -0.7,17.5 0.1,8.9 0.1,16.5 0.1,16.9 -0.1,0.8 -1.4,0.8 -13.7,0.8 -7.5,0 -14,-0.1 -14.5,-0.2 -0.8,-0.2 -4.6,-4.8 -10.5,-12.8 -1.5,-2.1 -3,-4 -3.3,-4.1 -0.4,-0.2 -0.6,-6.2 -0.6,-19.6 V 895.5 h 41.5 z m 0,0","contrato":"100181","cx":484.0,"cy":915.5,"r":21.0},{"id":"L2-11","d":"M 1752.4,941.1 1752.5,1033.5 H 973 l -0.1,43.8 L 972.8,1121 902.4,1121.1 832,1121.2 l -0.1,-7 C 831.8,1110.4 831.8,1090.5 831.8,1070 v -37.2 l -36.1,0.1 -36.2,0 0.1,-28.2 0.1,-28.2 -3.2,-3.1 C 754.6,971.6 750.9,967.8 748,964.8 745.1,961.7 735.1,951.3 725.6,941.6 L 708.5,924 v -37.4 c 0,-20.6 0.1,-37.6 0.4,-37.8 0.1,-0.2 235,-0.3 521.8,-0.2 L 1752.2,848.8 Z m 0,0","contrato":"205","cx":900.5,"cy":954.6,"r":103.1},{"id":"L2-12","d":"M 705.9,885.9 706,923 h -88.2 l -0.1,-36.8 -0.1,-36.8 1.1,-0.4 c 0.6,-0.2 19.7,-0.4 44.1,-0.4 l 43,0.1 z m 0,0","contrato":"100303","cx":653.6,"cy":884.6,"r":36.3},{"id":"L2-13","d":"m 614.9,849.1 c 0.4,0.5 0.6,11.6 0.5,37.2 L 615.2,922.8 612,926.7 c -1.8,2.2 -5.1,6.2 -7.5,9 -2.4,2.8 -5.7,6.9 -7.4,9.1 -1.8,2.2 -4,4.9 -5,5.9 l -1.8,1.9 h -48.4 l 0.3,-2.3 C 542.4,948.9 542.5,934 542.5,917.1 V 886.2 h 9.4 c 5.2,0 9.8,-0.1 10.3,-0.4 C 562.9,885.6 563,884.2 563,867 v -18.5 h 25.7 c 20.4,0 25.8,0.1 26.2,0.6 z m 0,0","contrato":"17","cx":575.9,"cy":914.5,"r":34.4},{"id":"L2-14","d":"m 461.4,890.8 0.1,42 -4.8,5.6 C 454.1,941.4 451.5,944 450.9,944.2 449,944.7 411,944.6 410.1,944 c -0.5,-0.2 -2.8,-2.8 -5.1,-5.6 -2.3,-2.8 -6,-7.1 -8.2,-9.6 -2.2,-2.5 -5,-5.8 -6.1,-7.2 L 388.5,918.9 v -41.2 l 2.9,-2.5 c 1.6,-1.3 4,-3.3 5.4,-4.3 1.4,-1.1 2.6,-2.2 2.9,-2.7 0.2,-0.5 0.3,-5 0.3,-10 l 0.1,-9.1 6.6,-0.2 C 410.2,848.8 424.1,848.8 437.2,848.8 h 24 z m 0,0","contrato":"100294","cx":424.5,"cy":890.8,"r":34.4},{"id":"L2-15","d":"m 256.5,785.3 c 0.2,0.2 0.6,18.6 0.8,40.8 l 0.4,40.4 -13,-0.1 c -9.5,-0.1 -12.8,-0.3 -12.8,-0.8 0,-0.3 0.1,-8 0.1,-17.2 L 232.1,831.8 H 173.8 l -0.1,12.5 c -0,6.9 -0.1,12.9 -0.1,13.4 0,0.8 -0.9,0.9 -11.2,0.9 -6.2,0 -11.6,-0.1 -12,-0.3 C 149.6,857.9 149.5,854.2 149.5,822 c 0,-19.8 0.1,-36.1 0.4,-36.1 0.2,-0.2 22.2,-0.4 48.9,-0.6 26.7,-0.2 48.6,-0.4 48.6,-0.4 0.3,-0.4 8.8,0.1 9.1,0.4 z m 0,0","contrato":"100147","cx":171.5,"cy":806.7,"r":22.9},{"id":"L2-16","d":"M 461.2,763.1 V 846.2 h -61.9 l -3.6,-3.8 c -1.9,-2.1 -6.7,-7.1 -10.6,-11.2 -3.9,-4.1 -9.4,-10.1 -12.4,-13.4 L 367.5,811.9 V 680.1 l 7.6,-0.2 c 4.2,-0.1 25.2,-0.1 46.9,-0.1 h 39.2 z m 0,0","contrato":"336","cx":413.5,"cy":725.8,"r":45.8},{"id":"L2-17","d":"m 257,730.8 c 0,28.1 -0.1,51.2 -0.4,51.3 -0.2,0.2 -24.4,0.4 -53.8,0.6 L 149.5,783.1 v -51.5 c 0,-28.3 0.1,-51.6 0.2,-51.7 0.1,-0.1 24.3,-0.2 53.8,-0.2 L 257,679.6 Z m 0,0","contrato":"100313","cx":199.5,"cy":729.6,"r":49.7},{"id":"L2-18","d":"M 531.3,248.1 531.2,450.2 H 367.8 L 367.6,422.9 367.5,395.4 324.4,395.6 281.2,395.6 281.1,338.6 281,281.5 h -15.8 c -8.6,0 -15.8,-0.1 -15.8,-0.4 -0.1,-3.7 -0.4,-22 -0.4,-22.2 -0.1,-0.1 -13.1,-0.2 -28.9,-0.2 L 191.2,258.8 191.1,152.4 191,46 h 340.3 z m 0,0","contrato":"100","cx":385.0,"cy":190.0,"r":139.3},{"id":"L2-19","d":"m 645,1038.2 c -7.4,-0.2 -6.9,-0.1 -9.4,-2.8 -2,-2.3 -12.2,-14.6 -14.1,-17.1 l -1.5,-2 5.7,-5.6 c 6.3,-6.2 11.9,-11.1 13,-11.5 0.9,-0.3 9.9,-0.5 26.1,-0.4 l 12.3,0.1 2.3,3.4 c 1.2,1.9 4.5,6.6 7.3,10.5 2.8,3.9 5.3,7.5 5.7,8.1 l 0.6,1 -1.9,1.7 c -1.1,0.9 -3.1,2.6 -4.5,3.8 -1.4,1.2 -4.6,3.8 -7,5.9 -2.4,2.1 -4.9,4 -5.5,4.3 -2.1,0.9 -12.4,1.1 -28.9,0.7 z m 0,0","contrato":"294","cx":646.0,"cy":1016.8,"r":19.1},{"id":"L2-20","d":"m 300,537.2 c 0.1,-2.9 0.2,-11.2 0.2,-18.5 0.1,-7.3 0.2,-15.2 0.2,-17.4 l 0.1,-4.1 h 25.3 l 0.1,22.4 c 0.1,12.3 0.1,22.5 0,22.5 -0,0 -6,0.1 -13.1,0.2 l -13.1,0.1 z m 0,0","contrato":"324","cx":311.9,"cy":509.2,"r":13.4},{"id":"L2-21","d":"m 300.8,780.6 c -2.6,-0.1 -4.7,-0.2 -4.7,-0.2 -0,-0 -0.1,-9.3 -0.1,-20.6 v -20.6 l 2.1,-0.1 c 1.2,-0.1 7.8,-0.1 14.8,-0.1 h 12.6 l 0.1,0.7 c 0.2,1.6 0.6,18 0.6,29.1 l -0,11.9 h -9.1 c -5,0 -9.7,0 -10.4,0.1 -0.7,0 -3.4,0 -5.9,-0.1 z m 0,0","contrato":"100126","cx":310.0,"cy":752.9,"r":15.3},{"id":"L2-22","d":"m 298.6,828.9 c -1.2,-0.1 -2.2,-0.1 -2.2,-0.2 -0.2,-0.2 -0.2,-9.7 -0.1,-26.2 l 0.1,-15.1 0.7,-0.1 c 0.4,-0 7,-0.1 14.8,-0.2 l 14.1,-0.1 0.1,2.7 c 0.5,12.9 0.6,22.8 0.5,32 l -0.1,7.2 -12.8,-0 c -7.1,-0 -13.8,-0.1 -14.9,-0.1 z m 0,0","contrato":"100314","cx":310.2,"cy":801.1,"r":15.3}]},"L3":{"vb":[184,34,1599,1149],"corredor":["M 271.6,62.4 271.8,79.2 285.6,79.4 299.5,79.5 V 133 h 10.4 c 7.8,0 10.6,0.1 10.9,0.6 0.4,0.4 0.5,14.1 0.5,41.1 0,22.2 0,43.2 0.1,46.6 L 321.5,227.5 l 4.1,-0.2 c 4.6,-0.2 3.6,-0.9 10.4,6.7 16.9,18.9 20.7,23.2 24.4,27.4 2.3,2.7 6.4,7.2 9,10.1 2.7,2.9 7.1,7.9 9.9,11 2.8,3.1 5.5,6.2 6.1,6.8 2.6,2.3 2.4,-1.9 2.5,79.5 0,41.8 0.1,76.1 0.3,76.2 0.1,0.2 4.5,0.2 9.7,0.3 5.1,0 9.6,0.2 9.9,0.4 0.2,0.2 0.4,81.4 0.5,180.2 0,99 0.1,180.8 0.1,181.9 0,2.1 2.2,5.5 8.9,13.8 1.4,1.8 4.2,5.1 6.1,7.6 l 3.4,4.4 v 41.4 c -0.1,22.8 0,44.1 0,47.5 L 427,928.5 705.1,928.6 983.2,928.8 v 85.5 L 743.9,1014.4 504.5,1014.5 l -0.1,39.1 -0.1,39.1 -44.5,0.1 -44.5,0.1 -0.1,17.1 -0.1,17.2 -4.2,4.2 -4.2,4.2 -6.9,0.2 -6.9,0.2 -0.1,16.8 c -0.1,9.2 -0.2,17 -0.3,17.3 -0.2,0.3 -6,0.5 -19.2,0.5 L 354.2,1170.8 354.1,1153.9 354,1137.1 l -2.1,-0.3 c -1.2,-0.2 -3.7,-0.3 -5.6,-0.2 l -3.4,0.1 L 334.2,1128 v -57.4 c 0,-31.6 0.1,-70.4 0.4,-86.4 0.2,-15.9 0.4,-35.4 0.4,-43.2 v -14.2 l -7.4,-7.6 C 323.5,915.1 318.2,909.8 315.9,907.2 c -2.3,-2.4 -6.1,-6.4 -8.5,-8.9 l -4.3,-4.4 -53.3,0.1 L 196.5,894.1 V 834.5 h 25 V 812 l 18.9,-0.1 c 10.4,-0.1 20,-0.1 21.4,-0.1 l 2.5,-0.1 0.5,22.5 19.9,0.1 L 304.5,834.5 V 443 H 237 V 45.5 h 34.5 z"],"espacos":[{"id":"L3-01","d":"m 504.4,1132.9 c 0.1,20.7 -0,37.7 -0.2,37.7 -0.2,0.1 -24.8,0.1 -54.8,0.1 L 395,1170.8 l 0.1,-16.2 0.1,-16.2 5.5,0.1 5.6,0.1 5.3,-4.7 c 5.2,-4.6 5.3,-4.7 5.6,-7.3 0.2,-1.4 0.3,-8.9 0.1,-16.5 -0.1,-7.6 -0.1,-14.1 0,-14.4 0.2,-0.5 9.1,-0.6 43.5,-0.5 L 504.2,1095.2 Z","contrato":"","cx":453.0,"cy":1131.1,"r":36.3},{"id":"L3-02","d":"m 983.2,1017.3 c 0.2,0.4 0.3,35.1 0.3,76.9 v 76.1 l -2.2,0.2 c -1.2,0.1 -108.4,0.2 -238.3,0.1 H 506.9 l -0.1,-76.8 c -0.1,-42.2 0,-76.8 0.1,-77.1 0.1,-0.2 107.2,-0.4 238.1,-0.4 216.4,0 237.9,0.1 238.2,0.8 z","contrato":"","cx":584.7,"cy":1092.5,"r":74.5},{"id":"L3-03","d":"m 331.7,1017.3 c 0.2,0.4 0.3,25.6 0.3,56 V 1128.5 l 4.3,4.6 c 2.4,2.5 4.8,4.9 5.2,5.2 0.5,0.3 2.9,0.7 5.4,0.8 l 4.6,0.1 -0.1,15.5 c 0,10.6 -0.2,15.6 -0.6,15.8 -0.3,0.2 -35.2,0.3 -77.6,0.2 L 196.2,1170.8 196.4,1168 c 0,-1.5 0.1,-36.1 0.1,-76.9 l 0.1,-74.1 4.4,-0.2 c 2.4,-0.1 32.8,-0.2 67.4,-0.3 57.5,-0.1 63.1,-0.1 63.4,0.7 z","contrato":"100240","cx":262.2,"cy":1082.6,"r":64.9},{"id":"L3-04","d":"m 332.5,957.4 c 0,11.5 -0.1,29.1 -0.4,39 L 331.9,1014.5 H 196.5 v -77.4 l 2.1,-0.2 c 1.2,-0.1 31.8,-0.2 68,-0.2 L 332.5,936.5 Z","contrato":"100054","cx":234.5,"cy":974.5,"r":38.2},{"id":"L3-05","d":"m 305.9,900.1 c 1.9,2 8.4,8.8 14.5,15.1 6.2,6.3 11.5,12.1 11.9,12.9 0.4,0.8 0.7,2.4 0.6,3.5 L 332.8,933.8 322,934 c -5.9,0.1 -36.6,0.3 -68.1,0.4 L 196.5,934.6 V 896.5 h 106.1 z","contrato":"","cx":214.5,"cy":914.5,"r":19.1},{"id":"L3-06","d":"M 1771.2,927.9 V 1021 h -120 l -120,0.1 -0.1,-18.5 L 1531,984.1 h -47.6 c -26.2,0 -47.9,0 -48.2,-0.1 -0.5,0 -0.6,-4.9 -0.8,-21.9 L 1434.2,940.2 l -24.1,0.2 -24.1,0.2 -0.1,-7.9 c -0.2,-23.6 -0.3,-97.5 -0.1,-97.8 0.1,-0.2 86.9,-0.3 192.8,-0.2 L 1771.2,834.8 Z","contrato":"205","cx":1599.7,"cy":926.6,"r":89.8},{"id":"L3-07","d":"M 1383.4,888.6 1383.5,942.5 h 48.5 v 21.2 c 0,11.7 0,21.4 -0.1,21.6 0,0.2 0.2,0.6 0.7,0.8 0.3,0.2 22.1,0.4 48.3,0.4 H 1528.5 l 0.1,16.6 c 0,9.1 0.1,17.2 0.2,17.9 0.1,0.7 0.1,1.6 0.1,1.9 0.1,0.5 24.8,0.6 121.2,0.8 l 121.1,0.1 0.1,73.6 0.1,73.6 -392.6,-0.1 -392.6,-0.1 -0.2,-11.7 c -0.3,-14.1 -0.4,-323.6 -0.1,-324.1 0.1,-0.2 89.6,-0.3 198.8,-0.2 L 1383.2,834.8 Z","contrato":"20102","cx":1153.7,"cy":1000.6,"r":160.4},{"id":"L3-08","d":"m 983.4,880.3 0.1,45.6 -12.2,0.3 c -13.1,0.4 -139.1,0.3 -140.1,-0.1 -0.5,-0.2 -0.6,-9.5 -0.6,-45.9 L 830.6,834.5 906.9,834.6 983.2,834.8 Z","contrato":"","cx":874.5,"cy":878.5,"r":43.9},{"id":"L3-09","d":"m 828.3,880.1 c 0.1,32.6 -0.1,45.5 -0.5,45.8 -0.6,0.4 -45.3,0.6 -48.4,0.2 L 777.5,925.9 V 834.5 l 25.4,0.1 L 828.2,834.8 Z","contrato":"","cx":801.5,"cy":858.5,"r":24.8},{"id":"L3-10","d":"m 775.2,835.4 c 0.4,1.3 0.2,89.4 -0.1,90 C 774.8,925.9 728.2,926.5 715.9,926.1 L 709.5,925.9 V 834.5 h 32.7 c 30.8,0 32.8,0.1 33,0.9 z","contrato":"","cx":741.5,"cy":866.5,"r":32.5},{"id":"L3-11","d":"m 707.2,835.4 c 0.4,1.4 0.3,89.3 -0.1,89.9 -0.2,0.4 -9.5,0.6 -33.6,0.8 L 640.2,926.2 640.1,880.4 640,834.5 h 33.4 c 31.4,0 33.5,0.1 33.8,0.9 z","contrato":"","cx":672.0,"cy":866.5,"r":32.5},{"id":"L3-12","d":"m 637.4,880.3 -0.1,45.8 -31.1,0.1 c -17.1,0.1 -31.4,-0.1 -31.8,-0.2 -0.5,-0.3 -0.7,-9.4 -0.8,-45.2 C 573.5,856 573.6,835.6 573.7,835.1 573.9,834.6 579.8,834.5 605.8,834.5 h 31.8 z","contrato":"","cx":603.5,"cy":864.5,"r":30.6},{"id":"L3-13","d":"m 571.2,835.3 c 0.2,0.4 0.3,21 0.3,45.8 V 926 l -19.6,0.1 c -22.8,0.1 -45.4,0 -46.2,-0.4 -0.5,-0.1 -0.6,-10.3 -0.6,-45 0,-24.6 0.1,-45.1 0.3,-45.5 0.2,-0.6 4.8,-0.8 32.9,-0.8 29.3,0 32.6,0.1 32.9,0.8 z","contrato":"","cx":537.1,"cy":866.5,"r":32.5},{"id":"L3-14","d":"m 502.7,836.3 c 0.5,2.6 0.2,89.2 -0.3,89.5 -0.2,0.1 -16.8,0.3 -36.8,0.3 L 429.2,926.2 429.1,880.4 429,834.5 h 73.4 z","contrato":"","cx":465.0,"cy":870.5,"r":36.3},{"id":"L3-15","d":"m 502.6,786.9 c 0,16.8 0.1,33.6 0.1,37.6 l 0.1,7.2 -9,0.4 c -9.7,0.5 -63.5,0.1 -64.8,-0.4 -0.4,-0.1 -2.4,-2.4 -4.4,-4.9 -2,-2.6 -5.9,-7.6 -8.8,-11.1 l -5.1,-6.5 -0.1,-25.8 c -0.1,-14.1 0,-26 0.1,-26.4 C 410.9,756.6 419.8,756.5 456.8,756.5 h 45.8 z","contrato":"","cx":446.6,"cy":792.5,"r":36.3},{"id":"L3-16","d":"m 302,766.4 c 0,5.4 0.1,22.5 0.1,37.9 l 0.1,28 L 267.2,832.1 267.1,820.8 267,809.5 243.1,809.6 219.2,809.8 219.1,820.9 219,832 h -22.5 v -74.9 l 1.6,-0.2 c 0.9,-0.1 24.6,-0.2 52.8,-0.2 L 302,756.5 Z","contrato":"","cx":222.5,"cy":782.5,"r":26.7},{"id":"L3-17","d":"m 502.5,669.1 c 0,0.3 0,19.5 0.1,42.5 0,23 -0.1,42 -0.3,42.2 -0.4,0.4 -88.9,0.8 -90.7,0.4 L 410.5,754 v -42.4 c 0,-23.3 0.1,-42.6 0.4,-42.7 0.1,-0.2 20.8,-0.4 46,-0.4 36.2,0 45.6,0.1 45.6,0.6 z","contrato":"","cx":452.5,"cy":710.5,"r":42.0},{"id":"L3-18","d":"m 302.1,678.1 c 0.3,13.3 0.3,72.2 0,74.5 l -0.2,1.9 H 196.5 L 196.4,712 c -0.1,-23.4 -0,-42.8 0,-43 0.2,-0.4 18.2,-0.5 52.9,-0.5 h 52.7 z","contrato":"","cx":238.3,"cy":710.5,"r":42.0},{"id":"L3-19","d":"m 571.2,244.2 v 198.5 L 480.6,442.9 389.9,443 390,367.6 c 0,-41.5 0.1,-75.8 0,-76.2 0,-0.5 -1.8,-2.8 -3.9,-5 C 381.2,281.2 378.1,277.8 374,273 c -1.8,-2.1 -5.4,-6.1 -8.1,-9 -2.6,-2.9 -6.3,-7.1 -8.2,-9.2 -1.9,-2.2 -5.7,-6.5 -8.5,-9.5 C 344,239.6 334.6,228.9 332.6,226.4 331.5,225.1 331.2,225 327.4,225 H 323.5 L 323.4,177.9 323.2,130.8 312.5,130.9 301.8,131.1 301.9,104 302.1,77 H 274 V 61.6 c 0,-8.5 0.1,-15.6 0.4,-15.8 0.1,-0.2 67,-0.3 148.6,-0.2 L 571.2,45.8 Z","contrato":"100167","cx":448.0,"cy":167.6,"r":118.4}]},"L4":{"vb":[138,34,1627,1169],"corredor":["M 226.4,64.4 226.5,82.5 h 2.1 c 1.2,0.1 7.5,0 14,0 L 254.5,82.4 v 1.4 c 0,0.8 0.1,12.2 0.1,25.4 l 0.1,24 10.5,0.5 0.1,2 v 2 l 2.8,0.2 c 1.5,0.1 3.8,0.1 5.2,0 2.4,-0.2 2.4,-0.4 2.6,-1.8 0.1,-0.9 0.1,-1.8 0.1,-2.1 C 276,133.6 290.6,133.5 347.1,133.5 c 39.1,0 71.6,0.1 72.2,0.3 1,0.3 1.1,0.6 0.8,2 -0.2,1.4 -0.1,1.7 0.9,1.9 0.6,0.1 7.1,0.2 14.4,0.1 L 448.6,137.8 448.7,91.9 448.8,46 h 82.5 l 0.1,55.6 c 0.1,30.6 0,56 -0.2,56.5 -0.2,0.8 -3.3,0.9 -56.2,0.9 h -56 l 0.2,55.1 c 0,30.3 0.2,67.4 0.4,82.4 0.2,15 0.4,37.2 0.5,49.5 l 0.2,22.2 -55,0.5 v 311 h 48 l 48,0.1 0.1,84.3 L 461.5,848.5 h 2.4 c 1.3,0 69.2,0 150.9,0 119.7,0 148.7,0.1 149.1,0.6 0.7,0.8 0.9,240.7 0.2,241.1 -0.2,0.1 -6.8,0.3 -14.7,0.4 l -14.2,0.1 -0.1,-73.6 L 735,943.4 541.4,943.6 347.9,943.8 l -0.1,216 h -16.5 l -0.5,31 -13.4,0.1 L 304,1191 l -0.1,-10.9 c 0,-6 -0.1,-12.9 -0.1,-15.4 l -0.1,-4.5 -5.9,-0.1 -5.9,-0.2 0.2,-107.9 0.1,-107.9 -2.8,-0.3 C 287.9,943.6 256,943.5 218.5,943.6 c -39.6,0 -68.3,-0.2 -68.6,-0.4 -0.2,-0.2 -0.4,-54.8 -0.3,-131.8 l 0.1,-131.4 54.9,-0.1 c 30.1,-0.1 54.9,-0.2 55,-0.3 0.1,-0.1 0.1,-51.7 0,-114.6 L 259.5,450.5 H 190.8 L 190.9,343.2 191,236 l 9.9,-0.1 c 5.4,-0 24.1,-0.1 41.4,-0.1 17.4,-0.1 31.9,-0.1 32.6,-0.1 L 275.9,235.5 275.8,198.1 c -0.1,-20.6 -0.1,-37.5 -0.2,-37.6 0,-0.1 -16.1,-0.1 -35.7,-0.1 -19.6,0.1 -38.6,0.1 -42.2,-0.1 L 191,159.9 V 46.1 l 17.6,0 L 226.2,46.2 Z"],"espacos":[{"id":"L4-01","d":"m 732.5,946.9 c 0,0.5 0.1,33.5 0.1,73.4 l 0.1,72.5 15.6,0.1 15.6,0.1 0.3,1.4 c 0.2,0.8 0.2,22.7 0.2,48.9 l -0.1,47.5 -215.5,0.1 -215.5,0.1 0.1,-13.4 c 0,-7.4 0.1,-13.8 0.1,-14.4 0.1,-0.9 0.4,-1 8.2,-1 H 349.8 L 349.9,1054.4 350,946.5 535.1,946.4 c 101.8,-0.1 187.9,-0.2 191.2,-0.2 5.5,-0.1 6.1,0 6.1,0.8 z","contrato":"","cx":471.2,"cy":1066.1,"r":116.5},{"id":"L4-02","d":"m 289.5,947.1 c 0.2,0.3 0.4,48.8 0.4,107.6 0.1,58.9 0.2,107.2 0.4,107.5 0.1,0.2 2.5,0.4 5.6,0.3 L 301.2,1162.2 v 28.5 l -75.9,0.1 L 149.5,1191 v -122.1 c 0,-67.2 0.1,-122.3 0.2,-122.4 0.1,-0.1 31.6,-0.1 69.9,-0.1 54.4,0 69.6,0.2 69.9,0.7 z","contrato":"","cx":219.5,"cy":1014.3,"r":66.9},{"id":"L4-03","d":"m 1752.2,848.9 c 0.2,0.2 0.3,77.2 0.3,171.1 V 1190.8 l -96,0.1 -96,0.1 V 1038.8 L 1348,1038.6 1347.9,944 c -0.1,-79 0.1,-94.7 0.6,-95.1 0.9,-0.6 403.3,-0.6 403.6,0 z","contrato":"","cx":1637.9,"cy":960.5,"r":108.7},{"id":"L4-04","d":"m 1344.9,849.1 c 0.5,0.4 0.6,22.5 0.6,96.2 V 1041 H 1558 v 150 H 766.5 v -171.2 l 0.1,-171.2 h 288.9 c 224,0 289,0.1 289.4,0.6 z","contrato":"","cx":938.5,"cy":1018.5,"r":164.3},{"id":"L4-05","d":"M 531.1,347.9 C 531.1,349.7 531.2,373.5 531.2,400.8 v 49.5 h -163.5 l -0.1,-39.6 -0.1,-39.6 6.1,-0.2 c 3.4,-0.1 15.8,-0.1 27.5,-0.1 H 422.5 l 0.1,-12.5 0.1,-12.5 28,-0.4 c 15.4,-0.2 32.1,-0.4 37.2,-0.5 5.1,-0.1 16.8,-0.2 26.1,-0.3 l 16.8,-0.2 z","contrato":"158","cx":471.5,"cy":396.4,"r":51.6},{"id":"L4-06","d":"M 531.1,238.6 C 531.2,240.9 531.2,265 531.2,292.2 v 49.5 l -7,0.3 c -3.9,0.2 -28.2,0.5 -54.1,0.7 -45.8,0.4 -47.1,0.4 -47.3,-0.6 -0.4,-1.1 -0.8,-26.9 -1.2,-72.8 L 421.4,234.5 h 109.5 z","contrato":"13","cx":473.4,"cy":286.5,"r":51.6},{"id":"L4-07","d":"m 273.2,163.6 c 0.1,0.6 0.2,16.5 0.1,35.3 l -0.1,34.2 -40.8,-0 c -22.4,0 -40.9,-0.1 -41.1,-0.1 C 191.1,233 191,217.1 191,197.8 V 162.5 h 82 z","contrato":"100260","cx":225.0,"cy":196.5,"r":34.4},{"id":"L4-08","d":"m 531.1,161.6 c 0.3,0.8 0.3,69.3 -0.1,69.9 -0.4,0.6 -6.4,0.8 -47.9,0.9 -26,0.1 -50.6,0 -54.5,-0.2 L 421.5,231.9 V 161.5 h 54.8 c 30.1,0 54.8,0.1 54.8,0.1 z","contrato":"12","cx":455.5,"cy":195.5,"r":34.4},{"id":"L4-09","d":"M 446.2,46.8 C 446.4,47.2 446.5,67.3 446.5,91.5 v 44 H 423 l -0.2,-1.1 c -0.2,-0.6 -0.4,-1.6 -0.4,-2.1 -0.1,-1 -0.6,-1 -36.6,-1.1 -20.1,-0.1 -36.8,-0.2 -37.1,-0.3 -0.4,-0.2 -0.6,-11.4 -0.6,-42 -0.1,-23 0,-42 0.1,-42.2 0.2,-0.2 20.8,-0.4 49,-0.5 43.9,-0.1 48.7,0 49,0.7 z","contrato":"332","cx":388.0,"cy":86.0,"r":40.1},{"id":"L4-10","d":"m 345.5,88.5 c 0,33.6 -0.1,42.5 -0.6,42.5 -0.3,0 -16.1,0 -35.1,0 -18.9,0 -34.9,0.1 -35.6,0.3 -0.9,0.2 -1.1,0.6 -1.1,2.1 l 0.1,1.9 -2.4,0.1 c -2.8,0.2 -3.4,-0.3 -2.9,-2.4 0.2,-1.2 0.1,-1.3 -1.8,-1.7 -1.2,-0.2 -3.6,-0.2 -5.4,-0.1 L 257.2,131.2 257.1,106.5 c -0.1,-13.6 -0.2,-25.1 -0.2,-25.4 -0.1,-0.6 -2.4,-0.8 -14.1,-0.8 l -14,-0.1 L 228.7,63.1 228.6,46 H 345.5 Z","contrato":"100306","cx":296.6,"cy":86.0,"r":40.1}]}};

/* ============================ Lojista (Com21), análises e mapa ============================ */
const baseContrato = c => String(c == null ? '' : c).split('-')[0].trim();
const variacao = (a, b) => (b ? (a / b - 1) * 100 : null);
const pctTxt = (p, casas = 1) => p == null || !isFinite(p) ? '—' : (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(p).toLocaleString('pt-BR', { maximumFractionDigits: casas }) + '%';
const deltaTag = (p, lab, inverso) => p == null || !isFinite(p) ? '' : `<span class="d ${(inverso ? p <= 0 : p >= 0) ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% ${lab}</span>`;
const somaObj = o => Object.values(o || {}).reduce((s, v) => s + (+v || 0), 0);
const totaisMes = o => { const r = {}; for (const k in (o || {})) r[k] = o[k][0]; return r; };
const ablNum = l => parseFloat(String((l && l.ABL) || '').replace(',', '.')) || 0;
const partesDe = l => String((l && l.Partes) || '').split(';').map(x => x.trim()).filter(Boolean).slice(0, 3);
const tituloCase = s => String(s || '').toLowerCase().replace(/(^|[\s/(-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

async function loadAnal(force) {
  if (!veAnalises() || S.analBusy) return;
  if (!force && S.anal && Date.now() - (S.analAt || 0) < 20 * 60e3) return;
  if (!DEMO && !navigator.onLine) { if (force) toast('Sem internet.'); return; }
  S.analBusy = true; S.analErr = '';
  if (force) refresh();
  const eu = S.user.id;
  try {
    const r = await api('analises', force ? { forcar: true } : {});
    if (!S.user || S.user.id !== eu) { S.analBusy = false; return; }
    delete r.ok;
    S.anal = r; S.analAt = Date.now();
    KV.set('anal', { r, at: S.analAt });
  } catch (e) { S.analErr = e.message; }
  S.analBusy = false;
  refresh();
}

/* contrato -> lojas do app (ativas primeiro) */
let lojaContratoCache = { ver: -1, map: null };
function lojasPorContrato() {
  if (lojaContratoCache.ver === S.ver && lojaContratoCache.map) return lojaContratoCache.map;
  const m = new Map();
  lojasAll().forEach(l => {
    const c = baseContrato(l.Contrato); if (!c) return;
    if (!m.has(c)) m.set(c, []);
    m.get(c).push(l);
  });
  m.forEach(arr => arr.sort((a, b) => (a['Situação'] === 'Inativo') - (b['Situação'] === 'Inativo') || (partesDe(b).length - partesDe(a).length)));
  lojaContratoCache = { ver: S.ver, map: m };
  return m;
}
const lojaDoContrato = c => (lojasPorContrato().get(c) || [])[0] || null;
function ablContrato(c) {
  const ls = (lojasPorContrato().get(c) || []);
  const at = ls.filter(l => l['Situação'] !== 'Inativo');
  return (at.length ? at : ls).reduce((s, l) => s + ablNum(l), 0);
}
function nomeContrato(c) {
  const l = lojaDoContrato(c);
  if (l) return l.NomeFantasia;
  const k = S.anal && S.anal.contratos[c];
  return k ? tituloCase(k.nome) : 'Contrato ' + c;
}

/* dados do Com21 de um mês, com o mesmo período quando o mês ainda está incompleto */
function com21Mes(m) {
  const A = S.anal; if (!A) return null;
  const parcial = !!(A.comp && A.comp.mes === m && A.comp.ate < daysIn(m));
  return {
    cur: totaisMes(A.mensal[m]),
    raw: A.mensal[m] || {},
    ly: parcial ? A.comp.ly : totaisMes(A.mensal[addMonth(m, -12)]),
    pm: parcial ? A.comp.ant : totaisMes(A.mensal[addMonth(m, -1)]),
    parcial, ate: parcial ? A.comp.ate : daysIn(m)
  };
}
function mesesCom21() { return S.anal ? Object.keys(S.anal.mensal).sort() : []; }
function mesAnalise() {
  const ms = mesesCom21();
  let m = S.ui.anMes;
  if (!m || (ms.length && !ms.includes(m) && S.ui.painelAba !== 'mapa')) m = S.anal && S.anal.ultima ? S.anal.ultima.slice(0, 7) : today().slice(0, 7);
  return m;
}

/* ---------- Gráfico de barras em pares (ano atual × ano anterior) ---------- */
function pairChart(items) {
  const W = 340, H = 160, top = 8, bottom = 22;
  const max = Math.max(1, ...items.map(i => Math.max(i.a || 0, i.b || 0)));
  const nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); const m = max / p; return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(x => m <= x) * p; })();
  const y = v => top + (H - top - bottom) * (1 - v / nice);
  const bw = W / items.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico comparativo">`;
  [0.5, 1].forEach(f => { s += `<line x1="0" x2="${W}" y1="${y(nice * f)}" y2="${y(nice * f)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${W}" y="${y(nice * f) - 3}" text-anchor="end" font-size="9" fill="var(--muted)">${esc(moneyShort(nice * f))}</text>`; });
  s += `<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
  items.forEach((it, i) => {
    const x = i * bw, w = bw * 0.36;
    s += `<g data-bar="par" data-key="${esc(it.key)}" data-value="${it.a || 0}" data-extra="${it.b || 0}" style="cursor:pointer">
      <rect x="${x}" y="${top}" width="${bw}" height="${H - top - bottom}" fill="transparent"/>
      <rect x="${x + bw * 0.12}" y="${y(it.b || 0)}" width="${w}" height="${Math.max(it.b ? 1.5 : 0, y(0) - y(it.b || 0))}" rx="2" fill="var(--line)"/>
      <rect x="${x + bw * 0.12 + w}" y="${y(it.a || 0)}" width="${w}" height="${Math.max(it.a ? 1.5 : 0, y(0) - y(it.a || 0))}" rx="2" fill="${it.hl ? 'var(--brand-strong)' : 'var(--brand)'}"/>
      <text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="9.5" fill="var(--muted)">${esc(it.label)}</text></g>`;
  });
  return s + '</svg>';
}

function semCom21Html(titulo) {
  return `<div class="gutter section" style="display:grid;gap:12px">
    ${S.analBusy ? '<div class="loading">Carregando dados do Com21…</div>' : S.analErr ? `<div class="alert bad"><div>${esc(S.analErr)}</div></div>` : `<div class="empty" style="padding:24px 8px">${ICON.chart}<div>${esc(titulo)}</div></div>`}
    ${isMaster() && !S.analBusy ? `<button class="btn primary" data-act="importar">${ICON.sync}Importar relatório do Com21</button>` : ''}
    ${!S.analBusy ? `<button class="btn" data-act="analRecarregar">${ICON.sync}Buscar dados de novo</button>` : ''}
  </div>`;
}

/* ---------- Painel > Lojista (Com21) ---------- */
VIEWS.analises = () => {
  if (!S.anal && !S.analBusy && !S.analErr) loadAnal();
  const A = S.anal;
  const vazio = !A || !Object.keys(A.mensal || {}).length;
  const head = `${topbar({ title: 'Painel', sub: 'Vendas declaradas no Com21', actions: `<button class="icon-btn" data-act="analRecarregar" aria-label="Atualizar análises" title="Atualizar análises">${ICON.chart}</button>` })}
  <main><div class="wrap"><div class="gutter" style="padding-top:14px">${painelAbas()}</div>`;
  if (vazio) return { html: head + semCom21Html(A ? 'Ainda não há vendas do Com21 na planilha.' : 'Carregando…') + `</div></main>${navbar('painel')}` };

  const ms = mesesCom21();
  const m = ms.includes(mesAnalise()) ? mesAnalise() : ms[ms.length - 1];
  const D = com21Mes(m);
  const lim = +A.limite || +cfg('div_limite') || 5;
  const tot = somaObj(D.cur), tLy = somaObj(D.ly), tPm = somaObj(D.pm);
  const per = D.parcial ? ` (1 a ${D.ate})` : '';
  // SSS: mesmas lojas com venda nos dois períodos
  let sA = 0, sB = 0, nS = 0;
  for (const c in ((A.sss || {})[m] || {})) { const x = A.sss[m][c]; sA += x[0]; sB += x[1]; nS++; }
  // venda por m²
  let vM = 0, aM = 0;
  for (const c in D.cur) { const a = ablContrato(c); if (a > 0 && D.cur[c] > 0) { vM += D.cur[c]; aM += a; } }
  const nDecl = Object.values(D.cur).filter(v => v > 0).length;
  // auditoria × lojista
  const cz = (A.cruz || {})[m] || {};
  let au = 0, lo = 0, diasCz = 0;
  const div = Object.keys(cz).map(c => { const [a, b, n, nd] = cz[c]; au += a; lo += b; diasCz += n; return { c, a, b, n, nd, p: b ? (a - b) / b * 100 : (a ? 100 : 0) }; })
    .sort((x, y) => Math.abs(y.p) - Math.abs(x.p) || y.nd - x.nd);
  const acima = div.filter(x => Math.abs(x.p) > lim || x.nd > 0);
  const divTotal = lo ? (au - lo) / lo * 100 : null;
  // 13 meses
  const serie = []; for (let i = 12; i >= 0; i--) { const mm = addMonth(m, -i); serie.push({ key: mm, label: MESES[+mm.slice(5) - 1].slice(0, 3), a: somaObj(totaisMes(A.mensal[mm])), b: somaObj(totaisMes(A.mensal[addMonth(mm, -12)])), hl: mm === m }); }
  // dia da semana
  const dw = Array.from({ length: 7 }, () => ({ s: 0, n: 0 }));
  Object.keys(A.diario).forEach(k => { if (k.startsWith(m)) { const w = new Date(k + 'T12:00:00').getDay(); dw[w].s += A.diario[k]; dw[w].n++; } });
  const dwItems = [1, 2, 3, 4, 5, 6, 0].map(w => ({ label: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][w], value: dw[w].n ? dw[w].s / dw[w].n : 0, key: String(w), extra: dw[w].n }));
  // ranking
  const by = S.ui.anRank || 'vendas';
  const linhas = Object.keys(D.cur).filter(c => D.cur[c] > 0).map(c => {
    const a = ablContrato(c);
    return { c, nome: nomeContrato(c), v: D.cur[c], m2: a ? D.cur[c] / a : null, cr: (D.ly[c] || 0) > 0 ? variacao(D.cur[c], D.ly[c]) : null, loja: lojaDoContrato(c) };
  });
  const rk = linhas.filter(r => by === 'vendas' ? true : by === 'm2' ? r.m2 != null : r.cr != null)
    .sort((x, y) => by === 'vendas' ? y.v - x.v : by === 'm2' ? y.m2 - x.m2 : y.cr - x.cr);
  const valR = r => by === 'vendas' ? r.v : by === 'm2' ? r.m2 : r.cr;
  const maxR = Math.max(1, ...rk.map(r => Math.abs(valR(r))));
  const mais = S.ui.anMais || {};
  // por ramo
  const ramo = {};
  for (const c in D.cur) {
    const k = S.anal.contratos[c]; const nm = tituloCase((k && k.ramo) || 'Sem ramo');
    const o = ramo[nm] || (ramo[nm] = { v: 0, ly: 0 }); o.v += D.cur[c]; o.ly += D.ly[c] || 0;
  }
  const ramos = Object.entries(ramo).filter(([, o]) => o.v > 0).sort((x, y) => y[1].v - x[1].v);
  // curva ABC
  const ord = linhas.slice().sort((x, y) => y.v - x.v);
  let acc = 0; const abc = { A: [], B: [], C: [] };
  ord.forEach(r => { acc += r.v; const sh = tot ? acc / tot : 1; (sh <= 0.8 || !abc.A.length ? abc.A : sh <= 0.95 ? abc.B : abc.C).push(r); });
  // altas e quedas (lojas com venda relevante no ano anterior)
  const comp = linhas.filter(r => r.cr != null && (D.ly[r.c] || 0) >= 5000).sort((x, y) => y.cr - x.cr);
  const altas = comp.slice(0, 5), quedas = comp.slice(-5).reverse().filter(r => r.cr < 0);
  // contratos do Com21 sem loja no app
  const semLoja = linhas.filter(r => !r.loja).sort((x, y) => y.v - x.v);
  const ultTxt = A.ultima ? dBR(A.ultima) : '—';
  const rowLink = r => r.loja ? `data-loja="${esc(r.loja.IdLoja)}" data-lojames="${m}"` : '';

  const html = head + `
    <div class="gutter section" style="display:grid;gap:12px">
      <div class="month-nav">
        <button class="cal-nav" data-act="anMes" data-mes="${addMonth(m, -1)}" ${m <= ms[0] ? 'disabled' : ''} aria-label="Mês anterior">${ICON.left}</button>
        <strong>${esc(mesNome(m))}${D.parcial ? ` <span class="muted" style="font-weight:600;font-size:13px">até dia ${D.ate}</span>` : ''}</strong>
        <button class="cal-nav" data-act="anMes" data-mes="${addMonth(m, 1)}" ${m >= ms[ms.length - 1] ? 'disabled' : ''} aria-label="Próximo mês">${ICON.right}</button>
      </div>
      <div class="kpis">
        <div class="kpi wide"><span class="l">Vendas declaradas pelos lojistas</span><span class="v num">${money(tot)}</span>${deltaTag(variacao(tot, tLy), 'vs. ' + MESES[+m.slice(5) - 1] + '/' + (+m.slice(0, 4) - 1) + per)}${deltaTag(variacao(tot, tPm), 'vs. mês anterior' + per)}</div>
        <div class="kpi"><span class="l">SSS (mesmas lojas)</span><span class="v num">${pctTxt(variacao(sA, sB))}</span><span class="d muted">${nS} lojas nos mesmos dias do ano anterior</span></div>
        <div class="kpi"><span class="l">Venda por m²</span><span class="v num">${aM ? money(vM / aM) : '—'}</span><span class="d muted">${aM ? int(aM) + ' m² com ABL cadastrada' : 'cadastre a ABL das lojas'}</span></div>
        <div class="kpi"><span class="l">Lojas que declararam</span><span class="v num">${nDecl}</span><span class="d muted">com venda no mês</span></div>
        <div class="kpi"><span class="l">Auditoria × lojista</span><span class="v num">${divTotal == null ? '—' : pctTxt(divTotal)}</span><span class="d ${acima.length ? 'down' : 'muted'}">${diasCz ? `${acima.length} loja${acima.length === 1 ? '' : 's'} fora do limite de ${String(lim).replace('.', ',')}%` : 'sem dias para comparar'}</span></div>
      </div>
      <div class="muted" style="font-size:12.5px">Com21 até ${ultTxt}${S.analAt ? ' · atualizado ' + new Date(S.analAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : ''}${S.analBusy ? ' · atualizando…' : ''}.${D.parcial ? ' Mês incompleto: as comparações usam o mesmo período (1 a ' + D.ate + ').' : ''} SSS compara só as lojas que venderam nos dois períodos.</div>
      ${isMaster() ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn" data-act="importar">${ICON.sync}Importar Com21</button><button class="btn" data-act="faixas">${ICON.chart}Limites</button></div>` : ''}
    </div>
    <div class="gutter section">
      <h3 class="h2">Últimos 13 meses</h3>
      <div class="card chart"><div class="tip num" id="tipPar"><span style="display:inline-block;width:10px;height:10px;background:var(--brand);border-radius:2px"></span> ${esc(m.slice(0, 4))} e anteriores &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--line);border-radius:2px"></span> mesmo mês do ano anterior. Toque num mês.</div>${pairChart(serie)}</div>
    </div>
    <div class="section">
      <h3 class="h2 gutter">Auditoria × lojista <span style="text-transform:none;letter-spacing:0;font-weight:600">nos dias lançados pelos dois</span></h3>
      <div class="list">${div.slice(0, mais.div ? 200 : 8).map(x => { const l = lojaDoContrato(x.c); const ruim = Math.abs(x.p) > lim || x.nd > 0; return `<button class="row" style="grid-template-columns:1fr auto" ${l ? `data-act="comparar" data-id="${esc(l.IdLoja)}" data-mes="${m}"` : ''}>
        <div><div class="t">${esc(nomeContrato(x.c))}</div><div class="s">Auditoria ${moneyShort(x.a)} · lojista ${moneyShort(x.b)} · ${x.n} dia${x.n === 1 ? '' : 's'}${x.nd ? ` · <b style="color:var(--bad)">${x.nd} com diferença</b>` : ''}</div></div>
        <div class="v num"><span class="status ${ruim ? 'st-no' : 'st-ok'}">${pctTxt(x.p)}</span></div></button>`; }).join('') || '<div class="empty">Nenhum dia com lançamento da auditoria e do lojista neste mês.</div>'}
      ${div.length > 8 ? `<button class="more" data-act="anMais" data-k="div">${mais.div ? 'Mostrar menos' : 'Ver todas as ' + div.length + ' lojas'}</button>` : ''}</div>
      <div class="gutter muted" style="font-size:12px;margin-top:6px">Diferença = (auditoria − lojista) ÷ lojista, somando só os dias que existem nos dois. Um dia conta como "com diferença" quando passa de ${String(lim).replace('.', ',')}%. Toque para ver dia a dia.</div>
    </div>
    <div class="section">
      <div class="gutter" style="display:grid;gap:10px;margin-bottom:10px">
        <h3 class="h2" style="margin:0">Ranking de lojas</h3>
        <div class="seg">${[['vendas', 'Vendas'], ['m2', 'R$ por m²'], ['cresc', 'Cresc. a/a']].map(([k, l]) => `<button data-anrank="${k}" aria-pressed="${by === k}">${l}</button>`).join('')}</div>
      </div>
      <div class="list">${rk.slice(0, mais.rank ? 300 : 10).map((r, i) => { const v = valR(r); return `<button class="hbar" ${rowLink(r)}><span class="n"><span class="rank num">${i + 1}</span>${esc(r.nome)}</span><span class="val num">${by === 'vendas' ? moneyShort(v) : by === 'm2' ? money(v) : pctTxt(v)}</span><span class="bar"><i style="width:${(Math.abs(v) / maxR * 100).toFixed(1)}%;${by === 'cresc' && v < 0 ? 'background:var(--bad)' : ''}"></i></span></button>`; }).join('') || '<div class="empty">Sem dados.</div>'}
      ${rk.length > 10 ? `<button class="more" data-act="anMais" data-k="rank">${mais.rank ? 'Mostrar só as 10 primeiras' : 'Ver todas as ' + rk.length + ' lojas'}</button>` : ''}</div>
      ${by === 'm2' ? '<div class="gutter muted" style="font-size:12px;margin-top:6px">Só lojas com ABL (m²) no cadastro.</div>' : by === 'cresc' ? `<div class="gutter muted" style="font-size:12px;margin-top:6px">Comparado com ${MESES[+m.slice(5) - 1]} de ${+m.slice(0, 4) - 1}${per}.</div>` : ''}
    </div>
    <div class="section">
      <h3 class="h2 gutter">Altas e quedas sobre o ano anterior</h3>
      <div class="list">${altas.concat(quedas).map(r => `<button class="row" style="grid-template-columns:1fr auto" ${rowLink(r)}><div><div class="t">${esc(r.nome)}</div><div class="s">${moneyShort(r.v)} · antes ${moneyShort(D.ly[r.c])}</div></div><div class="v num ${r.cr >= 0 ? 'up' : 'down'}">${pctTxt(r.cr)}</div></button>`).join('') || '<div class="empty">Sem lojas para comparar com o ano anterior.</div>'}</div>
    </div>
    <div class="section">
      <h3 class="h2 gutter">Por ramo de atividade</h3>
      <div class="list">${ramos.slice(0, mais.ramo ? 99 : 8).map(([n, o]) => `<div class="hbar"><span class="n">${esc(n)}</span><span class="val num">${moneyShort(o.v)} <span class="muted" style="font-weight:600">${tot ? Math.round(o.v / tot * 100) : 0}%</span>${o.ly ? ` <span class="${o.v >= o.ly ? 'up' : 'down'}" style="font-size:12px">${pctTxt(variacao(o.v, o.ly), 0)}</span>` : ''}</span><span class="bar"><i style="width:${(o.v / (ramos[0][1].v || 1) * 100).toFixed(1)}%"></i></span></div>`).join('')}
      ${ramos.length > 8 ? `<button class="more" data-act="anMais" data-k="ramo">${mais.ramo ? 'Mostrar menos' : 'Ver os ' + ramos.length + ' ramos'}</button>` : ''}</div>
    </div>
    <div class="gutter section">
      <h3 class="h2">Curva ABC</h3>
      <div class="kpis">${['A', 'B', 'C'].map(k => `<div class="kpi"><span class="l">Curva ${k}</span><span class="v num">${abc[k].length} lojas</span><span class="d muted">${tot ? Math.round(abc[k].reduce((s, r) => s + r.v, 0) / tot * 100) : 0}% das vendas</span></div>`).join('')}</div>
      <div class="muted" style="font-size:12.5px;margin-top:8px">A = lojas que somam 80% das vendas; B = os 15% seguintes; C = os últimos 5%.</div>
      <div class="list" style="margin-top:10px;border-radius:12px">${['A', 'B', 'C'].map(k => abc[k].slice(0, mais.abc ? 999 : (k === 'A' ? 8 : 4)).map(r => `<button class="hbar" ${rowLink(r)}><span class="n"><span class="rank num abc-${k}">${k}</span>${esc(r.nome)}</span><span class="val num">${moneyShort(r.v)} <span class="muted" style="font-weight:600">${tot ? (r.v / tot * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : 0}%</span></span></button>`).join('')).join('')}
      <button class="more" data-act="anMais" data-k="abc">${mais.abc ? 'Mostrar menos' : 'Ver todas as ' + ord.length + ' lojas'}</button></div>
    </div>
    <div class="gutter section">
      <h3 class="h2">Média por dia da semana</h3>
      <div class="card chart"><div class="tip num" id="tipDow">Toque num dia.</div>${barChart(dwItems, 'dow')}</div>
    </div>
    ${isMaster() && semLoja.length ? `<div class="section"><h3 class="h2 gutter">No Com21, mas sem loja no app <span>${semLoja.length}</span></h3>
      <div class="list">${semLoja.slice(0, mais.sem ? 99 : 5).map(r => { const k = A.contratos[r.c] || {}; return `<div class="row" style="grid-template-columns:1fr auto"><div><div class="t">${esc(tituloCase(k.nome || r.c))}</div><div class="s">Contrato ${esc(r.c)} · LUC ${esc(k.luc || '—')}</div></div><div class="v num">${moneyShort(r.v)}</div></div>`; }).join('')}
      ${semLoja.length > 5 ? `<button class="more" data-act="anMais" data-k="sem">${mais.sem ? 'Mostrar menos' : 'Ver todos'}</button>` : ''}</div>
      <div class="gutter muted" style="font-size:12px;margin-top:6px">Para ligar, preencha o Contrato no cadastro da loja (o número do Com21).</div></div>` : ''}
  </div></main>
  ${navbar('painel')}`;
  return {
    html,
    mount() {
      $$('[data-bar]').forEach(b => b.addEventListener('click', () => {
        const kind = b.dataset.bar, key = b.dataset.key;
        $$('[data-bar="' + kind + '"]').forEach(x => x.setAttribute('opacity', x === b ? '1' : '.55'));
        if (kind === 'par') $('#tipPar').textContent = `${mesNome(key)}: ${money(+b.dataset.value)} · ano anterior ${money(+b.dataset.extra)} (${pctTxt(variacao(+b.dataset.value, +b.dataset.extra))})`;
        if (kind === 'dow') $('#tipDow').textContent = `${DOW[+key]}: média de ${money(+b.dataset.value)} (${b.dataset.extra} dia${+b.dataset.extra === 1 ? '' : 's'})`;
      }));
    }
  };
};

/* ---------- Loja: cartão com o Com21 ---------- */
function cardCom21Loja(l, mes) {
  const c = baseContrato(l.Contrato);
  if (!S.anal) { loadAnal(); return ''; }
  if (!c) return `<div class="gutter section"><div class="muted" style="font-size:12.5px">Sem contrato no cadastro: não dá para comparar com o Com21.</div></div>`;
  const D = com21Mes(mes);
  const lojista = D.cur[c];
  const cz = ((S.anal.cruz || {})[mes] || {})[c];
  const lim = +S.anal.limite || 5;
  const p = cz && cz[1] ? (cz[0] - cz[1]) / cz[1] * 100 : null;
  const partes = D.raw[c] && partesDe(l).length ? partesDe(l).map((n, i) => `${n} ${moneyShort(D.raw[c][i + 1])}`).join(' · ') : '';
  if (lojista == null && !cz) return `<div class="gutter section"><div class="card" style="padding:12px 14px;display:grid;gap:4px"><b>Lojista (Com21)</b><span class="muted" style="font-size:13px">Sem vendas declaradas em ${esc(mesNome(mes))}${S.anal.ultima ? ' (Com21 até ' + dBR(S.anal.ultima) + ')' : ''}.</span></div></div>`;
  return `<div class="gutter section"><div class="card" style="padding:14px;display:grid;gap:8px">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>Lojista (Com21)</b><span class="muted" style="font-size:12px">até ${esc(dBR(S.anal.ultima))}</span></div>
    <div class="num" style="font-size:22px;font-weight:800">${money(lojista || 0)}${deltaTag(variacao(lojista || 0, D.ly[c]), 'vs. ano ant.' + (D.parcial ? ' (mesmo período)' : ''))}</div>
    ${partes ? `<div class="muted" style="font-size:12.5px">${esc(partes)}</div>` : ''}
    ${cz ? `<div style="font-size:13.5px">Nos <b>${cz[2]}</b> dias lançados pelos dois: auditoria <b>${money(cz[0])}</b> × lojista <b>${money(cz[1])}</b> <span class="status ${Math.abs(p) > lim || cz[3] ? 'st-no' : 'st-ok'}" style="margin-left:4px">${pctTxt(p)}</span>${cz[3] ? `<br><span style="color:var(--bad);font-size:12.5px">${cz[3]} dia${cz[3] > 1 ? 's' : ''} com diferença acima de ${String(lim).replace('.', ',')}%</span>` : ''}</div>` : '<div class="muted" style="font-size:12.5px">Nenhum dia com lançamento dos dois para comparar.</div>'}
    <button class="btn" data-act="comparar" data-id="${esc(l.IdLoja)}" data-mes="${mes}">${ICON.cal}Comparar dia a dia</button>
  </div></div>`;
}
/* o que a loja paga no mês e o ponto de equilíbrio */
/* ---------- Projeção do mês pela auditoria (dia da semana) ----------
   Dias lançados entram com o valor real; dias com motivo de loja fechada valem zero;
   os outros dias em que a loja abre são estimados pela média do mesmo dia da semana
   (no mês; se ainda não houver, nas 6 semanas anteriores; por último, a média do mês). */
const DIAS_SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
function projecaoMesLoja(l, mes, todas, mots) {
  const nd = daysIn(mes), hoje = today();
  if (mes > hoje.slice(0, 7)) return null;
  const real = new Map(); todas.forEach(v => { const d = v.data.slice(0, 10); if (d.startsWith(mes)) real.set(d, (real.get(d) || 0) + (+v.vendas || 0)); });
  if (!real.size) return null;
  const fechadoDia = new Set(mots.filter(m => /fechad|não abriu/i.test(m.motivo || '')).map(m => (m.motivo.match(/(\d{2})\/(\d{2})\/(\d{4})/) ? m.motivo.replace(/.*?(\d{2})\/(\d{2})\/(\d{4}).*/, '$3-$2-$1') : m.data.slice(0, 10))));
  const dow = d => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)).getDay();
  const soma = Array(7).fill(0), n = Array(7).fill(0);
  real.forEach((v, d) => { soma[dow(d)] += v; n[dow(d)]++; });
  const ini = mes + '-01', antes = addDays(ini, -42), s2 = Array(7).fill(0), n2 = Array(7).fill(0);
  todas.forEach(v => { const d = v.data.slice(0, 10); if (d >= antes && d < ini) { s2[dow(d)] += +v.vendas || 0; n2[dow(d)]++; } });
  const mediaMes = Array.from(real.values()).reduce((a, b) => a + b, 0) / real.size;
  const media = w => n[w] ? soma[w] / n[w] : n2[w] ? s2[w] / n2[w] : mediaMes;
  let total = 0, lancado = 0, est = 0, nEst = 0, nFech = 0;
  for (let k = 1; k <= nd; k++) {
    const d = mes + '-' + pad(k);
    if (real.has(d)) { total += real.get(d); lancado += real.get(d); continue; }
    if (!lojaEsperada(l, d) && l['Situação'] !== 'Inativo') continue;
    if (fechadoDia.has(d)) { nFech++; continue; }
    const e = media(dow(d)); total += e; est += e; nEst++;
  }
  if (!nEst) return null;   // mês todo lançado: não há o que projetar
  return { total, lancado, est, nLanc: real.size, nEst, nFech, medias: [1, 2, 3, 4, 5, 6, 0].map(w => ({ w, v: media(w), n: n[w], fonte: n[w] ? 'mes' : n2[w] ? 'antes' : 'media' })) };
}
function cardProjMes(l, mes, todas, mots) {
  const P = projecaoMesLoja(l, mes, todas, mots); if (!P) return '';
  const c = baseContrato(l.Contrato || ''); const A = veAnalises() ? S.anal : null;
  let cmp = '';
  if (A && c) {
    const ly = (((A.mensal || {})[addMonth(mes, -12)] || {})[c] || [0])[0];
    if (ly > 0) cmp += `<div style="font-size:13px">Mesmo mês de ${addMonth(mes, -12).slice(0, 4)} (lojista): ${money(ly)} ${deltaTag(variacao(P.total, ly), '')}</div>`;
    // ponto de equilíbrio com o aluguel mínimo do último mês faturado
    const pct = (A.perc || {})[c] > 0 ? +A.perc[c] : null;
    const mf = Object.keys(A.fat || {}).filter(m => m <= mes && A.fat[m][c] && A.fat[m][c][6] > 0).sort().pop();
    if (pct && mf) cmp += `<div>${avisoPE(P.total, A.fat[mf][c][6] / (pct / 100), true)}</div>`;
  }
  return `<div class="gutter section"><div class="card" style="padding:14px;display:grid;gap:6px">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>Projeção de ${esc(mesNome(mes).toLowerCase())}</b><span class="muted" style="font-size:12px">pela auditoria</span></div>
    <div class="num" style="font-size:22px;font-weight:800">${money(P.total)}</div>
    <div class="muted" style="font-size:12.5px">${money(P.lancado)} lançados em ${P.nLanc} dia${P.nLanc > 1 ? 's' : ''} + ${money(P.est)} estimados para ${P.nEst} dia${P.nEst > 1 ? 's' : ''} sem lançamento${P.nFech ? ` (${P.nFech} dia${P.nFech > 1 ? 's' : ''} fechado${P.nFech > 1 ? 's' : ''} contam zero)` : ''}.</div>
    ${cmp}
    <details><summary class="muted" style="font-size:12.5px;cursor:pointer">Média por dia da semana usada</summary>
      <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:6px;text-align:center;font-size:11.5px">${P.medias.map(x => `<div style="border:1px solid var(--line);border-radius:8px;padding:4px 2px"><div class="muted">${DIAS_SEM[x.w]}</div><b class="num" style="font-size:11px">${moneyShort(x.v).replace('R$ ', '')}</b><div class="muted" style="font-size:10px">${x.fonte === 'mes' ? x.n + '×' : x.fonte === 'antes' ? '6 sem.' : 'média'}</div></div>`).join('')}</div>
      <div class="muted" style="font-size:11.5px;margin-top:4px">"3×" = média de 3 dias lançados no mês; "6 sem." = sem esse dia no mês ainda, usa as 6 semanas anteriores.</div>
    </details>
  </div></div>`;
}
/* aviso do ponto de equilíbrio: quanto faltou para alcançar ou quanto passou (em % do ponto e em R$).
   futuro = true para projeção ("faltam", "deve passar") */
function avisoPE(v, pe, futuro) {
  if (!(pe > 0) || v == null) return '';
  const dif = v - pe, pc = Math.abs(dif) / pe * 100;
  const pct = pc < 1 && dif !== 0 ? fmtPP(Math.round(pc * 10) / 10) : fmtPP(Math.round(pc));
  if (dif >= 0) return `<span class="pe pe-ok">${ICON.check}<span>${futuro ? 'Deve passar' : 'Passou'} o ponto de equilíbrio em <b>${pct}</b> (${money(dif)} a mais)</span></span>`;
  return `<span class="pe pe-no">${ICON.x}<span>${futuro ? 'Faltam' : 'Faltaram'} <b>${pct}</b> (${money(-dif)}) para alcançar o ponto de equilíbrio</span></span>`;
}
function cardAluguelLoja(c, mes) {
  const A = S.anal; if (!A || !c) return '';
  // mês sem faturamento importado ainda: mostra o último mês faturado da loja
  if (!(((A.fat || {})[mes] || {})[c])) { const ms = Object.keys(A.fat || {}).filter(m => m <= mes && A.fat[m][c]).sort(); if (!ms.length) return ''; mes = ms[ms.length - 1]; }
  const f = A.fat[mes][c];
  if (!(f[0] > 0)) return '';
  const outros = Math.max(0, Math.round((f[0] - f[6] - f[7] - f[3] - f[4]) * 100) / 100);
  const D = com21Mes(mes); const v = D.cur[c] > 0 ? D.cur[c] : null; const pct = (A.perc || {})[c] > 0 ? +A.perc[c] : null;
  const pe = pct && f[6] > 0 ? f[6] / (pct / 100) : null; const fechado = v && !D.parcial;
  const cel = (r, x) => `<div><span>${r}</span>${x ? money(x) : '—'}</div>`;
  return `<div class="gutter section"><div class="card" style="padding:14px;display:grid;gap:8px">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>O que a loja paga</b><span class="muted" style="font-size:12px">${esc(mesNome(mes))}</span></div>
    <div class="alug-g num" style="grid-template-columns:1fr 1fr">${cel('Aluguel mínimo', f[6])}${cel('Aluguel percentual', f[7])}${cel('Condomínio', f[3])}${cel('Fundo de promoção', f[4])}${outros > 0 ? cel('Outras cobranças', outros) : ''}${cel('Boleto inteiro', f[0])}</div>
    <div class="alug-s">${fechado ? `Custo de ocupação (boleto ÷ vendas): <b>${fmtPP(f[0] / v * 100)}</b><br>` : ''}${pe ? `Ponto de equilíbrio: <b>${money(pe)}</b> em vendas (aluguel mínimo ÷ ${fmtPP(pct)})${fechado ? `<br>${avisoPE(v, pe)}` : ''}` : f[6] > 0 ? '<span class="muted">Sem % de aluguel definido: ponto de equilíbrio não calculado.</span>' : ''}</div>
    ${encargosLojaHtml(c, mes)}
    ${isMaster() ? `<button class="btn" data-act="percEditar" data-c="${esc(c)}">${ICON.edit}${pct ? 'Alterar o % de aluguel' : 'Informar o % de aluguel'}</button>` : ''}
  </div></div>`;
}
function encargosLojaHtml(c, mes) {
  const A = S.anal || {}; const E = ((A.enc || {})[mes] || {})[c]; if (!E) return '';
  const it = Object.keys(E).map(i => Object.assign({ v: E[i] }, (A.encargos || [])[i])).filter(x => x.nome).sort((a, b) => b.v - a.v);
  if (!it.length) return '';
  const es = encSel();
  return `<details ${es.length ? 'open' : ''}><summary class="muted" style="font-size:13px;cursor:pointer">Ver por encargo (${it.length})</summary>
    <div style="display:grid;gap:3px;margin-top:6px;font-size:13px">${it.map(x => `<div style="display:flex;justify-content:space-between;gap:8px${es.includes(x.nome) ? ';font-weight:700;color:var(--brand)' : ''}"><span>${esc(x.nome)} <span class="muted" style="font-size:11.5px">${esc(x.grupo)}</span></span><span class="num">${money(x.v)}</span></div>`).join('')}</div></details>`;
}

/* ---------- Comparar dia a dia (auditoria × Com21) ---------- */
VIEWS.comparar = (p) => {
  const l = lojaById(p.id);
  if (!l) return { html: topbar({ title: 'Comparar', backBtn: true }) + '<div class="empty">Loja não encontrada.</div>' };
  const c = baseContrato(l.Contrato);
  S.lojCache = S.lojCache || {};
  const dados = S.lojCache[c];
  if (!dados && !(S.lojBusy || {})[c]) {
    S.lojBusy = Object.assign({}, S.lojBusy, { [c]: true });
    api('lojistaContrato', { contrato: c }).then(r => { S.lojCache[c] = r; }).catch(e => { S.lojCache[c] = { erro: e.message }; }).finally(() => { S.lojBusy[c] = false; refresh(); });
  }
  const mes = p.mes || today().slice(0, 7);
  const lim = (S.anal && +S.anal.limite) || +cfg('div_limite') || 5;
  const M = merged();
  let corpo = '';
  if (!dados) corpo = '<div class="loading">Buscando os dados do Com21…</div>';
  else if (dados.erro) corpo = `<div class="gutter"><div class="alert bad"><div>${esc(dados.erro)}</div></div></div>`;
  else {
    const loj = {}; dados.lojista.forEach(x => { if (x[0].startsWith(mes)) loj[x[0]] = x; });
    const partes = partesDe(l);
    let sa = 0, sl = 0;
    const linhas = [];
    for (let d = daysIn(mes); d >= 1; d--) {
      const k = mes + '-' + pad(d);
      if (k > today()) continue;
      const au = k in dados.auditoria ? dados.auditoria[k] : (lojasPorContrato().get(c) || []).reduce((s, x) => { const v = M.byLojaData.get(x.IdLoja + '|' + k); return v ? (s || 0) + (+v.vendas || 0) : s; }, null);
      const lo = loj[k] ? loj[k][1] : null;
      if (au == null && lo == null) continue;
      const pd = au != null && lo != null ? (lo ? (au - lo) / lo * 100 : (au ? 100 : 0)) : null;
      if (pd != null) { sa += au; sl += lo; }
      linhas.push(`<div class="row" style="grid-template-columns:1fr auto">
        <div><div class="t">${esc(diaLongo(k))}</div><div class="s">Auditoria ${au == null ? '<b>sem lançamento</b>' : money(au)} · lojista ${lo == null ? '<b>não declarou</b>' : money(lo)}${lo != null && partes.length ? '<br>' + partes.map((n, i) => n + ' ' + money(loj[k][i + 2])).join(' · ') : ''}</div></div>
        <div class="v">${pd == null ? '<span class="status" style="background:var(--soft);color:var(--muted)">—</span>' : `<span class="status ${Math.abs(pd) > lim ? 'st-no' : 'st-ok'}">${pctTxt(pd)}</span>`}</div></div>`);
    }
    corpo = `<div class="gutter section"><div class="kpis">
        <div class="kpi"><span class="l">Auditoria</span><span class="v num">${money(sa)}</span><span class="d muted">dias com os dois</span></div>
        <div class="kpi"><span class="l">Lojista</span><span class="v num">${money(sl)}</span><span class="d muted">mesmos dias</span></div>
        <div class="kpi wide"><span class="l">Diferença</span><span class="v num">${sl ? pctTxt((sa - sl) / sl * 100) : '—'}</span><span class="d muted">limite aceitável por dia: ${String(lim).replace('.', ',')}%</span></div></div></div>
      <div class="list">${linhas.join('') || '<div class="empty">Sem dados neste mês.</div>'}</div>`;
  }
  const html = `${topbar({ title: l.NomeFantasia, sub: 'Auditoria × lojista (Com21)', backBtn: true })}
  <main><div class="wrap">
    <div class="gutter section"><div class="month-nav">
      <button class="cal-nav" data-act="lojaMes" data-mes="${addMonth(mes, -1)}" aria-label="Mês anterior">${ICON.left}</button>
      <strong>${esc(mesNome(mes))}</strong>
      <button class="cal-nav" data-act="lojaMes" data-mes="${addMonth(mes, 1)}" ${mes >= today().slice(0, 7) ? 'disabled' : ''} aria-label="Próximo mês">${ICON.right}</button></div></div>
    ${corpo}
  </div></main>`;
  return { html };
};

/* ---------- Mapa de calor ---------- */
const lucNorm = s => String(s || '').toUpperCase().replace(/[+\s]/g, '').replace(/^0+(?=[0-9A-Z])/, '');
function lojaPorLuc(luc) {
  const n = lucNorm(luc); if (!n) return null;
  const cand = lojasAll().filter(l => { const x = lucNorm(l.Luc); return x === n || (x.startsWith(n) && !/[0-9]/.test(x.charAt(n.length))) || x.split('/')[0] === n; });
  cand.sort((a, b) => (a['Situação'] === 'Inativo') - (b['Situação'] === 'Inativo') || ehEventual(a) - ehEventual(b) || partesDe(b).length - partesDe(a).length);
  return cand[0] || null;
}
function contratoPorLuc(luc) {
  if (!S.anal) return '';
  const n = lucNorm(luc); if (!n) return '';
  let best = '', dt = '';
  for (const [c, k] of Object.entries(S.anal.contratos)) { if (lucNorm(k.luc) === n && k.ultima > dt) { best = c; dt = k.ultima; } }
  return best;
}
/* espaços de um piso: os da planta + os quiosques desenhados pelo master */
/* espaços de um piso: os da planta (menos os retirados) + os desenhados pelo master.
   comRetirados = true devolve também os retirados (com retirado: true) */
function espacosDoPiso(p, comRetirados) {
  const P = window.MAPA_PLANTA || {};
  const ext = ((S.data && S.data.mapaExtra) || []).filter(x => x.piso === p);
  const oculto = new Set(ext.filter(x => x.oculto).map(x => x.id));
  const ex = ext.filter(x => x.extra !== false && /-9\d\d$/.test(x.id)).map(x => {
    const w = x.w || x.lado, h = x.h || x.lado;
    return { id: x.id, extra: true, contrato: '', cx: x.x, cy: x.y, w, h, r: Math.min(w, h) / 2, d: `M${x.x - w / 2} ${x.y - h / 2}h${w}v${h}h${-w}z`, retirado: oculto.has(x.id) };
  });
  const orig = ((P[p] || {}).espacos || []).map(e => oculto.has(e.id) ? Object.assign({}, e, { retirado: true }) : e);
  return orig.concat(ex).filter(e => comRetirados || !e.retirado);
}
/* linhas da aba Mapa por espaço, em ordem de "Desde" ('' = desde sempre) */
function mapaLinhas() {
  const o = {};
  ((S.data && S.data.mapa) || []).forEach(r => { (o[r.Espaco] = o[r.Espaco] || []).push(r); });
  Object.values(o).forEach(a => a.sort((x, y) => String(x.Desde || '').localeCompare(String(y.Desde || ''))));
  return o;
}
function linhaNoMes(arr, m) { let r = null; (arr || []).forEach(x => { if (!x.Desde || x.Desde <= m) r = x; }); return r; }
function resolverEspaco(e, linhas, mes) {
  const m = mes || today().slice(0, 7);
  let r = linhaNoMes((linhas || mapaLinhas())[e.id], m);
  if (r && r.Rotulo === 'Sugestao') r = null;
  if (r) {
    if (r.IdLoja) { const l = lojaById(r.IdLoja); if (l) return { loja: l, contrato: baseContrato(l.Contrato), nome: l.NomeFantasia, escolhido: true }; }
    if (r.Contrato) return { loja: lojaDoContrato(r.Contrato), contrato: r.Contrato, nome: nomeContrato(r.Contrato), escolhido: true };
    return { vazio: true, nome: r.Rotulo || 'Disponível', escolhido: true };
  }
  // sugestão: o contrato marcado na planta
  const c = e.contrato;
  if (!c) return { vazio: true, nome: 'Disponível' };
  const l = lojaDoContrato(c);
  if (l) return { loja: l, contrato: c, nome: l.NomeFantasia };
  if (S.anal && S.anal.contratos[c]) return { contrato: c, nome: nomeContrato(c) };
  return { nome: 'Contrato ' + c, semLoja: true, contrato: c };
}
const MET = {
  vendas: { nome: 'Vendas', ks: ['mapa_vendas_verm', 'mapa_vendas_verde'], fmt: v => kShort(v).replace('mi', 'M').replace('k', 'K'), unid: v => moneyShort(v) },
  m2: { nome: 'R$ por m²', ks: ['mapa_m2_verm', 'mapa_m2_verde'], fmt: v => int(v), unid: v => money(v) + '/m²' },
  cresc: { nome: 'Cresc. a/a', ks: ['mapa_cresc_verm', 'mapa_cresc_verde'], fmt: v => pctTxt(v, 0), unid: v => pctTxt(v) },
  div: { nome: 'Divergência', ks: ['mapa_div_verm', 'mapa_div_verde'], fmt: v => pctTxt(v, 0).replace('+', ''), unid: v => pctTxt(v).replace('+', ''), inverso: true }
};
function faixa(met, v) {
  if (v == null || !isFinite(v)) return 'na';
  const [kr, kg] = MET[met].ks; const r = +cfg(kr), g = +cfg(kg);
  if (MET[met].inverso) return v <= g ? 'ok' : v > r ? 'bad' : 'mid';
  return v < r ? 'bad' : v >= g ? 'ok' : 'mid';
}
function legendaFaixas(met) {
  const [kr, kg] = MET[met].ks; const r = +cfg(kr), g = +cfg(kg);
  const f = met === 'vendas' ? moneyShort : met === 'm2' ? (v => money(v)) : (v => String(v).replace('.', ',') + '%');
  const it = MET[met].inverso
    ? [['ok', 'até ' + f(g)], ['mid', f(g) + ' a ' + f(r)], ['bad', 'acima de ' + f(r)]]
    : [['bad', 'abaixo de ' + f(r)], ['mid', f(r) + ' a ' + f(g)], ['ok', f(g) + ' ou mais']];
  return it.concat([['na', 'sem dados / disponível']]).map(([k, t]) => `<span><i class="hm-${k}"></i>${esc(t)}</span>`).join('');
}
/* valor de um espaço: fonte 'com21' (lojista) ou 'aud' (auditoria) */
/* loja inativa (ou contrato sem loja) sem nenhuma venda no mês: o espaço aparece vago */
function temVendaNoMes(r, m) {
  const c = r.contrato;
  if (S.anal && c && ((((S.anal.mensal || {})[m] || {})[c] || [])[0] > 0)) return true;
  const ids = c ? (lojasPorContrato().get(c) || []).map(l => l.IdLoja) : r.loja ? [r.loja.IdLoja] : [];
  const o = (S.data && S.data.mensal[m]) || {};
  return ids.some(id => o[id] && o[id][0] > 0);
}
function vagoSeSaiu(r, m) {
  if (r.vazio) return r;
  const saiu = r.loja ? r.loja['Situação'] === 'Inativo' : true;
  if (saiu && !temVendaNoMes(r, m)) return { vazio: true, nome: 'Vago (era ' + r.nome + ')', era: r, escolhido: r.escolhido };
  return r;
}
function valoresEspaco(res, m, fonte) {
  const out = { vendas: null, m2: null, cresc: null, div: null };
  if (!res || res.vazio || (!res.contrato && !res.loja)) return out;
  const c = res.contrato;
  const abl = c ? ablContrato(c) : ablNum(res.loja);
  if (fonte === 'aud') {
    const ids = c ? (lojasPorContrato().get(c) || []).map(l => l.IdLoja) : [res.loja.IdLoja];
    const tot = mm => { const o = (S.data && S.data.mensal[mm]) || {}; let s = null; ids.forEach(id => { if (o[id]) s = (s || 0) + o[id][0]; }); return s; };
    out.vendas = tot(m);
    const fechado = m < today().slice(0, 7);
    const ly = tot(addMonth(m, -12));
    if (out.vendas != null && fechado && ly) out.cresc = variacao(out.vendas, ly);
  } else if (S.anal && c) {
    const D = com21Mes(m);
    out.vendas = c in D.cur ? D.cur[c] : null;
    if (out.vendas != null && D.ly[c]) out.cresc = variacao(out.vendas, D.ly[c]);
  }
  if (out.vendas != null && abl > 0) out.m2 = out.vendas / abl;
  if (S.anal && c) { const cz = ((S.anal.cruz || {})[m] || {})[c]; if (cz && cz[1]) out.div = Math.abs(cz[0] - cz[1]) / cz[1] * 100; }
  return out;
}

VIEWS.mapa = () => {
  const P = window.MAPA_PLANTA;
  if (!S.anal && !S.analBusy && !S.analErr) loadAnal();
  const pisos = P ? Object.keys(P) : [];
  const piso = pisos.includes(S.ui.mapaPiso) ? S.ui.mapaPiso : pisos[0];
  const met = S.ui.mapaMet || 'vendas';
  let fonte = S.ui.mapaFonte || (S.anal && S.anal.ultima ? 'com21' : 'aud');
  if (met === 'div') fonte = 'com21';
  const ms = fonte === 'com21' ? mesesCom21() : Object.keys((S.data && S.data.mensal) || {}).sort();
  let m = S.ui.anMes || (fonte === 'com21' && S.anal && S.anal.ultima ? S.anal.ultima.slice(0, 7) : today().slice(0, 7));
  if (ms.length && !ms.includes(m)) m = ms[ms.length - 1];
  const edit = S.ui.mapaEdit && isMaster();
  const head = `${topbar({ title: 'Painel', sub: 'Mapa de calor por piso' })}
  <main><div class="wrap"><div class="gutter" style="padding-top:14px">${painelAbas()}</div>`;
  if (!P) return { html: head + '<div class="empty">Planta não encontrada no app.</div></div></main>' + navbar('painel') };
  const F = P[piso];
  const linhasMapa = mapaLinhas();
  const itens = espacosDoPiso(piso).map(e => { const r = vagoSeSaiu(resolverEspaco(e, linhasMapa, m), m); const vals = valoresEspaco(r, m, fonte); return { e, r, vals, v: vals[met] }; });
  // rótulo só no maior pedaço de cada loja
  const chave = it => it.r.loja ? 'L' + it.r.loja.IdLoja : it.r.contrato ? 'C' + it.r.contrato : 'E' + it.e.id;
  const maior = {};
  itens.forEach(it => { const k = chave(it); if (!maior[k] || it.e.r > maior[k].e.r) maior[k] = it; });
  const zoom = S.ui.mapaZoom || 1;
  const sel = S.ui.mapaSel ? itens.find(it => it.e.id === S.ui.mapaSel) : null;
  let svg = `<svg viewBox="${F.vb.join(' ')}" class="planta${edit && S.ui.mapaTool ? ' planta-ed' : ''}" data-piso="${esc(piso)}" style="width:${zoom * 100}%" role="img" aria-label="Planta do piso ${esc(piso)}">`;
  F.corredor.forEach(c => { svg += `<path d="${c}" class="hm-corr"/>`; });
  itens.forEach(it => {
    const { e } = it;
    const fx = edit ? (it.r.vazio ? 'na' : it.r.semLoja ? 'na' : 'edit') : (it.r.vazio ? 'na' : faixa(met, it.v));
    svg += `<g data-esp="${e.id}" ${e.extra ? 'data-extra="1"' : ''} style="cursor:${edit && S.ui.mapaTool === 'move' && e.extra ? 'move' : 'pointer'}"><path d="${e.d}" class="hm-${fx}${sel && sel.e.id === e.id ? ' hm-sel' : ''}${edit && S.ui.mapaTool === 'move' && e.extra ? ' hm-movel' : ''}"/></g>`;
  });
  if (edit && S.ui.mapaTool === 'move') itens.forEach(({ e }) => { if (e.extra) svg += `<circle class="hm-alca" data-alca="${e.id}" cx="${e.cx + e.w / 2}" cy="${e.cy + e.h / 2}" r="${Math.max(9, Math.min(F.vb[2], F.vb[3]) * 0.012)}"/>`; });
  // rótulos por cima de todas as formas (no ponto mais "dentro" de cada uma)
  itens.forEach(it => {
    const { e } = it;
    const lab = edit ? (it.r.vazio ? 'Vago' : it.r.nome) : (it.v == null || maior[chave(it)] !== it ? '' : MET[met].fmt(it.v));
    if (!lab) return;
    const larg = e.r * 2;
    const txt = edit ? lab.slice(0, Math.max(3, Math.floor(larg / 11))) : lab;
    const fs = Math.min(edit ? 22 : 30, larg / (txt.length * 0.62 + 0.3), e.r * 1.3);
    if (fs >= (edit ? 8 : 14)) svg += `<text x="${e.cx}" y="${e.cy + fs * 0.36}" font-size="${fs.toFixed(1)}" class="hm-txt">${esc(txt)}</text>`;
    else if (!edit) svg += `<g class="hm-tag"><rect x="${e.cx - txt.length * 4.2 - 5}" y="${e.cy - 9}" width="${txt.length * 8.4 + 10}" height="18" rx="3"/><text x="${e.cx}" y="${e.cy + 4.5}" font-size="13" class="hm-txt">${esc(txt)}</text></g>`;
  });
  svg += '</svg>';
  const alertas = isMaster() ? alertasMapa() : '';
  const lista = itens.filter(it => !it.r.vazio && maior[chave(it)] === it).sort((a, b) => (b.v == null ? -Infinity : b.v) - (a.v == null ? -Infinity : a.v));
  const vagos = itens.filter(it => it.r.vazio).length;
  const selHtml = sel ? (() => {
    const r = sel.r, v = sel.vals;
    return `<div class="card" style="padding:14px;display:grid;gap:8px;border-left:6px solid var(--hm-${r.vazio ? 'na' : faixa(met, sel.v)})">
      <div style="display:flex;justify-content:space-between;gap:8px"><div><b style="font-size:16px">${esc(r.nome)}</b><div class="muted" style="font-size:12.5px">Espaço ${esc(sel.e.id)}${r.loja ? ' · LUC ' + esc(r.loja.Luc) : ''}${r.contrato ? ' · contrato ' + esc(r.contrato) : ''}${r.escolhido ? ' · escolhido pelo master' : ''}</div>${historicoEspaco(sel.e, linhasMapa)}</div><button class="icon-btn" data-act="mapaFechar" aria-label="Fechar">${ICON.x}</button></div>
      ${r.vazio ? '<span class="muted">Espaço sem loja.</span>' : `<div class="kpis" style="grid-template-columns:1fr 1fr">${Object.keys(MET).map(k => `<div class="kpi" style="padding:10px"><span class="l">${MET[k].nome}</span><span class="v num" style="font-size:17px">${v[k] == null ? '—' : MET[k].unid(v[k])}</span></div>`).join('')}</div>`}
      <div style="display:grid;grid-template-columns:${r.loja && isMaster() ? '1fr 1fr' : '1fr'};gap:8px">
        ${r.loja ? `<button class="btn" data-loja="${esc(r.loja.IdLoja)}" data-lojames="${m}">${ICON.store}Abrir loja</button>` : ''}
        ${isMaster() ? `<button class="btn" data-act="mapaTrocar" data-id="${esc(sel.e.id)}">${ICON.edit}Trocar loja</button>` : ''}
      </div></div>`;
  })() : '';
  const html = head + `
    <div class="gutter section" style="display:grid;gap:10px">
      <div class="seg">${pisos.map(p => `<button data-mpiso="${p}" aria-pressed="${p === piso}">${p}</button>`).join('')}</div>
      <div class="seg" style="font-size:12.5px">${Object.keys(MET).map(k => `<button data-mmet="${k}" aria-pressed="${met === k}">${MET[k].nome}</button>`).join('')}</div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        ${met === 'div' ? '<span class="muted" style="font-size:12.5px">Divergência compara auditoria × lojista</span>' : `<div class="seg" style="flex:1;min-width:220px;font-size:12.5px">${[['com21', 'Lojista (Com21)'], ['aud', 'Auditoria']].map(([k, l]) => `<button data-mfonte="${k}" aria-pressed="${fonte === k}">${l}</button>`).join('')}</div>`}
      </div>
      <div class="month-nav">
        <button class="cal-nav" data-act="anMes" data-mes="${addMonth(m, -1)}" ${ms.length && m <= ms[0] ? 'disabled' : ''} aria-label="Mês anterior">${ICON.left}</button>
        <strong>${esc(mesNome(m))}${fonte === 'com21' && S.anal && S.anal.comp && S.anal.comp.mes === m && S.anal.comp.ate < daysIn(m) ? ` <span class="muted" style="font-weight:600;font-size:13px">até dia ${S.anal.comp.ate}</span>` : ''}</strong>
        <button class="cal-nav" data-act="anMes" data-mes="${addMonth(m, 1)}" ${ms.length && m >= ms[ms.length - 1] ? 'disabled' : ''} aria-label="Próximo mês">${ICON.right}</button>
      </div>
      ${fonte === 'com21' && !S.anal ? `<div class="alert warn"><div>${S.analBusy ? 'Carregando os dados do Com21…' : 'Sem dados do Com21 neste aparelho ainda.'}</div></div>` : ''}
      ${alertas}
      ${edit ? `<div class="alert warn"><div><b>Modo edição.</b> ${{ draw: 'Arraste o dedo na planta para desenhar o espaço. Um toque só cria um quiosque quadrado.', move: 'Arraste um espaço desenhado para mudar de lugar. Puxe a bolinha do canto para mudar o tamanho.' }[S.ui.mapaTool] || 'Toque num espaço para escolher a loja que fica nele ou para tirá-lo do mapa.'}</div></div>` : ''}
    </div>
    <div class="planta-wrap gutter"><div class="planta-scroll">${svg}</div>
      <div class="planta-zoom"><span class="muted" style="font-size:12px;align-self:center;margin-right:auto">Toque numa loja para ver os números</span>${[[1, '1×'], [1.7, '2×'], [2.6, '3×']].map(([z, l]) => `<button data-act="mapaZoom" data-z="${z}" aria-pressed="${zoom === z}" aria-label="Zoom ${l}">${l}</button>`).join('')}</div></div>
    <div class="gutter" style="display:grid;gap:10px;padding-top:10px">
      ${edit ? '' : `<div class="legend hm-legend">${legendaFaixas(met)}</div>`}
      ${selHtml}
      ${isMaster() ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn ${edit ? 'primary' : ''}" data-act="mapaEdit">${ICON.edit}${edit ? 'Concluir edição' : 'Escolher lojas'}</button><button class="btn" data-act="faixas">${ICON.chart}Faixas de cor</button></div>
        ${edit ? ferramentasPlanta(piso) : ''}` : ''}
    </div>
    <div class="section">
      <h3 class="h2 gutter">Lojas do ${esc(piso)} <span>${lista.length}${vagos ? ' · ' + vagos + ' espaço' + (vagos > 1 ? 's' : '') + ' vago' + (vagos > 1 ? 's' : '') : ''}</span></h3>
      <div class="list">${lista.map(it => `<button class="row" style="grid-template-columns:auto 1fr auto;gap:12px" data-esp="${it.e.id}"><span class="hm-dot hm-${faixa(met, it.v)}"></span><div><div class="t">${esc(it.r.nome)}</div><div class="s">${it.r.loja ? 'LUC ' + esc(it.r.loja.Luc) : it.r.contrato ? 'Contrato ' + esc(it.r.contrato) : 'sem loja ligada'}</div></div><div class="v num">${it.v == null ? '—' : esc(MET[met].unid(it.v))}</div></button>`).join('')}</div>
    </div>
  </div></main>
  ${navbar('painel')}`;
  return { html, mount() { if (edit && S.ui.mapaTool) ligarEditorPlanta(); } };
};

/* ---------- Escolher a loja de um espaço (master) ---------- */
VIEWS.mapaEspaco = (p) => {
  const P = window.MAPA_PLANTA || {};
  let e = null; Object.keys(P).forEach(pp => espacosDoPiso(pp).forEach(x => { if (x.id === p.id) e = x; }));
  if (!e || !isMaster()) return { html: topbar({ title: 'Espaço', backBtn: true }) + '<div class="empty">Espaço não encontrado.</div>' };
  const mAtual = today().slice(0, 7);
  const r = resolverEspaco(e);
  const sug = resolverEspaco(e, {});
  const piso = p.id.slice(0, 2);
  const hist = linhasEspaco(e.id).slice().reverse();
  const desde = S.ui.espDesde == null ? mAtual : S.ui.espDesde;
  const optsDesde = [mAtual]; for (let i = 1; i <= 24; i++) optsDesde.push(addMonth(mAtual, -i));
  const ls = lojasAll().slice().sort((a, b) => (a['Situação'] === 'Inativo') - (b['Situação'] === 'Inativo') || ((a.Piso === piso) ? 0 : 1) - ((b.Piso === piso) ? 0 : 1) || String(a.Luc).localeCompare(String(b.Luc), 'pt-BR', { numeric: true }));
  const contratosLivres = S.anal ? Object.keys(S.anal.contratos).filter(c => !lojaDoContrato(c)).sort((a, b) => (S.anal.contratos[b].ultima || '').localeCompare(S.anal.contratos[a].ultima || '')) : [];
  const opt = (val, t, s, on) => `<button class="row" style="grid-template-columns:1fr auto" data-act="escolher" data-val="${esc(val)}" data-busca="${esc(norm(t + ' ' + s))}"><div><div class="t">${esc(t)}</div><div class="s">${esc(s)}</div></div><div class="v">${on ? '<span class="status st-ok">Atual</span>' : ''}</div></button>`;
  const html = `${topbar({ title: 'Espaço ' + p.id, sub: 'Qual loja fica aqui?', backBtn: true })}
  <main><div class="wrap">
    <div class="gutter section" style="display:grid;gap:8px">
      <div class="card" style="padding:12px 14px"><b>Agora:</b> ${esc(r.nome)}${r.escolhido ? '' : ' <span class="muted">(sugestão pelo contrato da planta)</span>'}<div class="muted" style="font-size:12.5px">${e.extra ? 'Quiosque desenhado pelo master' : e.contrato ? 'Contrato na planta: ' + esc(e.contrato) : 'Espaço sem contrato na planta'}</div>
        <div style="display:grid;grid-template-columns:${e.extra ? '1fr 1fr' : '1fr'};gap:8px;margin-top:8px">
          <button class="btn" data-act="mapaOcultar" data-id="${esc(e.id)}">${ICON.x}${S.ui.ocultarConf === e.id ? 'Toque de novo: tirar' : 'Tirar do mapa'}</button>
          ${e.extra ? `<button class="btn" data-act="mapaExtraDel" data-id="${esc(e.id)}" style="color:var(--bad)">${S.ui.apagarConf === e.id ? 'Toque de novo: apagar' : 'Apagar de vez'}</button>` : ''}</div>
        <div class="muted" style="font-size:12px;margin-top:6px">"Tirar do mapa" esconde o espaço e guarda a loja dele: dá para devolver depois em "Espaços retirados".${e.extra ? ' "Apagar de vez" some com o espaço e com o histórico de lojas dele.' : ''}</div></div>
      <div class="field" style="margin:0"><label for="espDesde">A troca vale a partir de</label>
        <select class="input" id="espDesde"><option value="" ${desde === '' ? 'selected' : ''}>Sempre (corrige o histórico todo)</option>${optsDesde.map(k => `<option value="${k}" ${k === desde ? 'selected' : ''}>${esc(mesNome(k))}</option>`).join('')}</select>
        <div class="hint">Os meses anteriores continuam mostrando quem estava no espaço.</div></div>
      ${hist.length ? `<div class="card" style="padding:10px 14px;display:grid;gap:6px"><b style="font-size:13.5px">Trocas registradas</b>${hist.map(h => `<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px"><span>${h.Desde ? 'Desde ' + esc(mesNome(h.Desde)) : 'Desde sempre'}: <b>${esc(h.IdLoja ? (lojaById(h.IdLoja) || {}).NomeFantasia || h.IdLoja : h.Contrato ? nomeContrato(h.Contrato) : h.Rotulo === 'Sugestao' ? 'sugestão da planta' : h.Rotulo || 'Disponível')}</b></span><button class="btn" style="min-height:32px;padding:4px 10px;font-size:12.5px" data-act="mapaRemover" data-id="${esc(e.id)}" data-desde="${esc(h.Desde || '')}">Remover</button></div>`).join('')}</div>` : ''}
      <div class="search" style="padding:0"><input id="espBusca" type="search" placeholder="Buscar loja, LUC ou contrato…" value="${esc(S.ui.espBusca || '')}" autocomplete="off"></div>
      <div id="espErr"></div>
    </div>
    <div class="list" id="espOpts">
      ${opt('', 'Usar a sugestão da planta', sug.nome, !r.escolhido)}
      ${opt('V:Disponível', 'Disponível (espaço vago)', 'fica cinza no mapa', r.escolhido && r.vazio && r.nome === 'Disponível')}
      ${opt('V:Expansão', 'Expansão / obra', 'fica cinza no mapa', r.escolhido && r.vazio && r.nome === 'Expansão')}
      ${ls.map(l => opt('L:' + l.IdLoja, l.NomeFantasia, `LUC ${l.Luc} · ${l.Piso || '—'}${l.Contrato ? ' · contrato ' + l.Contrato : ''}${l['Situação'] === 'Inativo' ? ' · inativa' : ''}`, r.escolhido && r.loja && r.loja.IdLoja === l.IdLoja)).join('')}
      ${contratosLivres.length ? `<div class="group-h"><span>Só no Com21 (sem cadastro no app)</span></div>` + contratosLivres.map(c => { const k = S.anal.contratos[c]; return opt('C:' + c, tituloCase(k.nome), `Contrato ${c} · LUC ${k.luc} · último dado ${dBR(k.ultima)}`, r.escolhido && !r.loja && r.contrato === c); }).join('') : ''}
    </div>
  </div></main>`;
  return { html, mount() { filtrarEscolhas(); } };
};
function filtrarEscolhas() {
  const q = norm(S.ui.espBusca || '');
  $$('#espOpts [data-busca]').forEach(b => { b.hidden = !!q && !b.dataset.busca.includes(q) && b.dataset.val !== ''; });
}
async function escolherEspaco(id, val) {
  if (!DEMO && !navigator.onLine) { $('#espErr').innerHTML = '<div class="alert bad">Alterar o mapa precisa de internet.</div>'; return; }
  const m = val === '' ? { Rotulo: 'Sugestao' } : val.startsWith('L:') ? { IdLoja: val.slice(2) } : val.startsWith('C:') ? { Contrato: val.slice(2) } : { Rotulo: val.slice(2) };
  m.Piso = id.slice(0, 2);
  m.Desde = $('#espDesde') ? $('#espDesde').value : today().slice(0, 7);
  $$('#espOpts button').forEach(b => { b.disabled = true; });
  try {
    const r = await api('salvarMapa', { mudancas: { [id]: m } });
    S.ui.espDesde = null;
    if (S.data) S.data.mapa = r.mapa;
    S.ver++; await persist();
    S.ui.espBusca = '';
    toast('Mapa atualizado.');
    back();
  } catch (e) { $('#espErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; $$('#espOpts button').forEach(b => { b.disabled = false; }); }
}

/* ---------- Faixas de cor e limites (master) ---------- */
VIEWS.faixas = () => {
  if (!isMaster()) return VIEWS.painel();
  const campo = (k, rot, hint) => `<div class="field"><label for="cf_${k}">${rot}</label><input class="input num" id="cf_${k}" data-fx="${k}" inputmode="decimal" value="${esc(String(cfg(k)).replace('.', ','))}">${hint ? `<div class="hint">${hint}</div>` : ''}</div>`;
  const bloco = (met, t, a, b, hint) => `<div class="card" style="padding:14px;display:grid;gap:10px"><b>${t}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${a}${b}</div><div class="hm-legend legend" style="margin:0">${legendaFaixas(met)}</div>${hint ? `<div class="hint muted" style="font-size:12.5px">${hint}</div>` : ''}</div>`;
  const html = `${topbar({ title: 'Faixas de cor e limites', backBtn: true })}
  <main class="form-main"><div class="wrap gutter" style="display:grid;gap:14px;padding-top:14px">
    <div class="muted" style="font-size:13.5px">Defina a partir de quando cada loja fica <b style="color:var(--hm-bad)">vermelha</b>, <b style="color:#b8860b">amarela</b> ou <b style="color:var(--hm-ok)">verde</b> no mapa. Vale para todas as lojas e para todos que veem o mapa.</div>
    ${bloco('vendas', 'Vendas do mês (R$)', campo('mapa_vendas_verm', 'Vermelho abaixo de'), campo('mapa_vendas_verde', 'Verde a partir de'))}
    ${bloco('m2', 'Venda por m² no mês (R$/m²)', campo('mapa_m2_verm', 'Vermelho abaixo de'), campo('mapa_m2_verde', 'Verde a partir de'))}
    ${bloco('cresc', 'Crescimento sobre o mesmo mês do ano anterior (%)', campo('mapa_cresc_verm', 'Vermelho abaixo de'), campo('mapa_cresc_verde', 'Verde a partir de'), 'Use número negativo para queda (ex.: -5).')}
    ${bloco('div', 'Divergência auditoria × lojista (%)', campo('mapa_div_verde', 'Verde até'), campo('mapa_div_verm', 'Vermelho acima de'), 'Aqui quanto menor, melhor.')}
    <div class="card" style="padding:14px;display:grid;gap:10px"><b>Análises</b>${campo('div_limite', 'Diferença aceitável por dia entre auditoria e lojista (%)', 'Dias acima disso aparecem como "com diferença" nas análises e na comparação dia a dia.')}
      ${campo('abl_total', 'ABL total do shopping (m²)', 'Usada na taxa de ocupação do Resumo: ABL das lojas fixas ativas ÷ ABL total.')}
      ${campo('cto_limite', 'Custo de ocupação: vermelho acima de (% das vendas)', 'Boleto inteiro da loja (aluguel mínimo, percentual, condomínio, fundo de promoção e outras cobranças) ÷ vendas.')}
      ${campo('aviso_dias', 'Avisar quando um relatório ficar sem importar por mais de (dias)', 'Vale para Com21, fluxo e faturamento. O aviso aparece para o master no Resumo.')}</div>
    <div id="fxErr"></div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveFaixas">${ICON.check}Salvar</button></div>`;
  return { html, form: true };
};
async function saveFaixas() {
  if (!DEMO && !navigator.onLine) { $('#fxErr').innerHTML = '<div class="alert bad">Precisa de internet.</div>'; return; }
  const valores = {}; let erro = '';
  $$('[data-fx]').forEach(i => { const v = i.value.trim().replace(/\./g, '').replace(',', '.'); if (!/^-?\d+(\.\d+)?$/.test(v)) erro = 'Use apenas números.'; valores[i.dataset.fx] = +v; });
  const par = (a, b, msg) => { if (!erro && valores[a] > valores[b]) erro = msg; };
  par('mapa_vendas_verm', 'mapa_vendas_verde', 'Vendas: o limite do vermelho deve ser menor que o do verde.');
  par('mapa_m2_verm', 'mapa_m2_verde', 'Venda por m²: o limite do vermelho deve ser menor que o do verde.');
  par('mapa_cresc_verm', 'mapa_cresc_verde', 'Crescimento: o limite do vermelho deve ser menor que o do verde.');
  par('mapa_div_verde', 'mapa_div_verm', 'Divergência: o limite do verde deve ser menor que o do vermelho.');
  if (erro) { $('#fxErr').innerHTML = `<div class="alert bad">${esc(erro)}</div>`; return; }
  const btn = $('[data-act="saveFaixas"]'); btn.disabled = true;
  try {
    const r = await api('salvarConfig', { valores });
    if (S.data) S.data.config = r.config;
    if (S.anal) S.anal.limite = r.config.div_limite;
    S.ver++; await persist();
    toast('Faixas salvas.');
    back();
    if (S.anal && valores.div_limite !== undefined) loadAnal(true);
  } catch (e) { $('#fxErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; }
}

/* ---------- Importar o relatório do Com21 (master) ---------- */
const nrmCab = s => norm(s).replace(/[^a-z0-9]/g, '');
const CAB_COM21 = ['datadavenda', 'numerodocontrato', 'loja', 'nomefantasia', 'tipodeloja', 'ramodeatividade', 'vendas1', 'vendas2', 'vendas3', 'vendastotais'];
function numBR(v) {
  if (typeof v === 'number') return v;
  let s = String(v == null ? '' : v).replace(/[^\d,.-]/g, '');
  if (!s) return 0;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s); return isNaN(n) ? 0 : n;
}
function ymdCom21(v) {
  if (typeof v === 'number' && v > 20000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 864e5)); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  const s = String(v == null ? '' : v).trim();
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) return m[3] + '-' + pad(m[2]) + '-' + pad(m[1]);
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : '';
}
async function lerArquivoCom21(file) {
  if (!file) return;
  S.imp = { lendo: true, nome: file.name }; render();
  try {
    await carregarXLSX();
    const buf = await file.arrayBuffer();
    const wb = window.XLSX.read(buf, { type: 'array', raw: /\.csv$/i.test(file.name) });
    let rows = null, pos = null;
    for (const nome of wb.SheetNames) {
      const aoa = window.XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, raw: true, defval: '' });
      for (let i = 0; i < Math.min(15, aoa.length); i++) {
        const cab = aoa[i].map(nrmCab);
        if (cab.includes('datadavenda') && cab.includes('vendastotais')) { pos = CAB_COM21.map(c => cab.indexOf(c)); rows = aoa.slice(i + 1); break; }
      }
      if (rows) break;
    }
    if (!rows) throw new Error('Não encontrei as colunas "Data da Venda" e "Vendas Totais". Use o relatório de vendas totais do Com21.');
    const linhas = []; let ign = 0;
    rows.forEach(r => {
      const g = k => pos[k] < 0 ? '' : r[pos[k]];
      const d = ymdCom21(g(0)), c = String(g(1) == null ? '' : g(1)).trim();
      if (!d || !c) { if (r.some(x => x !== '' && x != null)) ign++; return; }
      const v1 = numBR(g(6)), v2 = numBR(g(7)), v3 = numBR(g(8));
      const tot = pos[9] < 0 || g(9) === '' ? v1 + v2 + v3 : numBR(g(9));
      linhas.push([d, c, String(g(2)).trim(), String(g(3)).trim(), String(g(4)).trim(), String(g(5)).trim(), v1, v2, v3, Math.round(tot * 100) / 100]);
    });
    if (!linhas.length) throw new Error('O arquivo não tem linhas de venda.');
    const ds = linhas.map(l => l[0]).sort();
    const contratos = Array.from(new Set(linhas.map(l => l[1])));
    S.imp = { nome: file.name, linhas, ign, de: ds[0], ate: ds[ds.length - 1], contratos, total: linhas.reduce((s, l) => s + l[9], 0) };
  } catch (e) { S.imp = { erro: e.message }; }
  render();
}
async function enviarImportacao() {
  const I = S.imp; if (!I || !I.linhas || I.enviando) return;
  if (!DEMO && !navigator.onLine) return toast('Importar precisa de internet.');
  I.enviando = true; I.feito = 0; render();
  const TAM = 8000;
  try {
    for (let i = 0; i < I.linhas.length; i += TAM) {
      await api('importarLojista', { linhas: I.linhas.slice(i, i + TAM), inicio: i === 0, ultima: i + TAM >= I.linhas.length, de: I.de, ate: I.ate, contratos: I.contratos, totalLinhas: I.linhas.length });
      I.feito = Math.min(I.linhas.length, i + TAM);
      const b = $('#impProg'); if (b) { b.style.width = (I.feito / I.linhas.length * 100).toFixed(0) + '%'; $('#impProgTxt').textContent = int(I.feito) + ' de ' + int(I.linhas.length) + ' linhas enviadas'; }
    }
    S.imp = { ok: `${int(I.linhas.length)} linhas importadas (${dBR(I.de)} a ${dBR(I.ate)}).` };
    toast('Vendas do Com21 importadas.');
    loadAnal(true);
  } catch (e) { I.enviando = false; I.erroEnvio = e.message + (I.feito ? ` (${int(I.feito)} linhas já tinham sido enviadas; importe o arquivo de novo para completar)` : ''); }
  render();
}
async function importarColado() {
  if (!DEMO && !navigator.onLine) return toast('Precisa de internet.');
  const btn = $('[data-act="impColado"]'); if (btn) { btn.disabled = true; btn.lastChild.textContent = 'Processando…'; }
  try {
    const r = await api('importarColado');
    S.imp = { ok: `${int(r.linhas)} linhas importadas da aba Com21_Colar (${dBR(r.de)} a ${dBR(r.ate)}).` };
    loadAnal(true);
  } catch (e) { S.imp = { erro: e.message }; }
  render();
}
VIEWS.importar = () => {
  if (!isMaster()) return VIEWS.painel();
  const I = S.imp || {};
  const html = `${topbar({ title: 'Importar dados', backBtn: true })}
  <main><div class="wrap gutter" style="display:grid;gap:14px;padding-top:14px">
    ${I.ok ? `<div class="alert ok"><div>${esc(I.ok)}</div></div>` : ''}
    ${I.erro ? `<div class="alert bad"><div>${esc(I.erro)}</div></div>` : ''}
    <div class="card" style="padding:16px;display:grid;gap:12px">
      <b>Vendas do Com21</b>
      <div class="muted" style="font-size:13.5px">Escolha o relatório de vendas totais (.xlsx) exportado do Com21, com as colunas Data da Venda, Numero Do Contrato, Loja, Nome Fantasia, Vendas1, Vendas2, Vendas3 e Vendas Totais. Pode ser de um mês ou de vários.</div>
      <label class="btn primary" style="position:relative">${ICON.plus}Escolher arquivo<input type="file" id="impArq" accept=".xlsx,.xls,.csv" style="position:absolute;inset:0;opacity:0"></label>
      ${I.lendo ? `<div class="loading">Lendo ${esc(I.nome)}…</div>` : ''}
      ${I.linhas ? `<div class="kpis">
        <div class="kpi wide"><span class="l">${esc(I.nome)}</span><span class="v num">${dBR(I.de)} a ${dBR(I.ate)}</span></div>
        <div class="kpi"><span class="l">Linhas</span><span class="v num">${int(I.linhas.length)}</span>${I.ign ? `<span class="d muted">${I.ign} ignoradas</span>` : ''}</div>
        <div class="kpi"><span class="l">Contratos</span><span class="v num">${int(I.contratos.length)}</span></div>
        <div class="kpi wide"><span class="l">Vendas totais no arquivo</span><span class="v num">${money(I.total)}</span></div></div>
        <div class="alert warn"><div>As vendas desses contratos entre ${dBR(I.de)} e ${dBR(I.ate)} que já estiverem na planilha serão <b>substituídas</b> pelas do arquivo. O resto fica como está.</div></div>
        ${I.erroEnvio ? `<div class="alert bad"><div>${esc(I.erroEnvio)}</div></div>` : ''}
        ${I.enviando ? `<div class="bar"><i id="impProg" style="width:${I.feito ? (I.feito / I.linhas.length * 100).toFixed(0) : 2}%"></i></div><div class="muted num" id="impProgTxt" style="font-size:13px">Enviando…</div>`
          : `<button class="btn primary" data-act="impEnviar">${ICON.check}Enviar para a planilha</button>`}` : ''}
    </div>
    <div class="card" style="padding:16px;display:grid;gap:10px">
      <b>Vendas do Com21, colando na planilha</b>
      <div class="muted" style="font-size:13.5px">Abra a planilha, vá na aba <b>Com21_Colar</b>, cole o relatório a partir da célula A1 (com ou sem o cabeçalho) e toque no botão abaixo. A aba é limpa depois de processar.</div>
      <button class="btn" data-act="impColado">${ICON.sync}Processar a aba Com21_Colar</button>
    </div>
    <div class="card" style="padding:16px;display:grid;gap:10px">
      <b>Fluxo de visitantes</b>
      <div class="muted" style="font-size:13.5px">Relatório "Fluxo por dia" (.xls ou .xlsx). Os dias do arquivo substituem os que já estavam na planilha.</div>
      <label class="btn primary" style="position:relative">${ICON.plus}Escolher arquivo de fluxo<input type="file" id="impFluxo" accept=".xlsx,.xls,.csv" style="position:absolute;inset:0;opacity:0"></label>
      <button class="btn" data-act="impColadoTipo" data-tipo="fluxo">${ICON.sync}Processar a aba Fluxo_Colar</button>
    </div>
    <div class="card" style="padding:16px;display:grid;gap:10px">
      <b>Faturamento</b>
      <div class="muted" style="font-size:13.5px">Relatório de faturamento RMD (.xls ou .xlsx). Só entram cobranças <b>emitidas ou baixadas</b>; as canceladas ficam de fora. Os meses de referência do arquivo substituem os que já estavam na planilha.</div>
      <label class="btn primary" style="position:relative">${ICON.plus}Escolher arquivo de faturamento<input type="file" id="impFat" accept=".xlsx,.xls,.csv" style="position:absolute;inset:0;opacity:0"></label>
      <button class="btn" data-act="impColadoTipo" data-tipo="faturamento">${ICON.sync}Processar a aba Faturamento_Colar</button>
    </div>
    ${I.enviando && I.tipo ? `<div class="loading">Enviando ${esc(I.nome)}…</div>` : ''}
    <div class="muted" style="font-size:12.5px">Os dados ficam nas abas <b>Vendas_Lojista</b>, <b>Fluxo</b> e <b>Faturamento</b>. O cinema, a Littera e a Fini entram pelo total; no cinema o app guarda também bilheteria (Vendas1), bomboniere (Vendas2) e publicidade (Vendas3).</div>
  </div></main>`;
  return { html };
};

/* ---------- Juntar as lojas do cinema (master) ---------- */
function cinemaSeparado() {
  return lojasAll().filter(l => /^20102-/.test(String(l.Contrato).trim()) && l['Situação'] !== 'Inativo');
}
VIEWS.cinema = () => {
  const ps = cinemaSeparado();
  const n = merged().list.filter(v => ps.some(l => l.IdLoja === v.loja)).length;
  const html = `${topbar({ title: 'Cinema numa loja só', backBtn: true })}
  <main><div class="wrap gutter" style="display:grid;gap:14px;padding-top:14px">
    ${ps.length ? `<div class="card" style="padding:16px;display:grid;gap:10px">
      <div>Hoje o cinema está em <b>${ps.length} lojas</b>: ${ps.map(l => esc(l.NomeFantasia)).join(', ')}.</div>
      <div>O app vai:</div>
      <ul style="margin:0;padding-left:20px;display:grid;gap:6px;font-size:14px">
        <li>criar a loja <b>Cine Show</b> (LUC 201, contrato 20102), com os campos Bilheteria, Bomboniere e Publicidade no lançamento;</li>
        <li>somar os lançamentos antigos por dia (cada parte no seu campo) na loja nova${n ? ` (${int(n)} lançamentos carregados neste aparelho; os demais são somados na planilha)` : ''};</li>
        <li>guardar os lançamentos originais na aba <b>Dados_Arquivo</b>;</li>
        <li>deixar as ${ps.length} lojas antigas inativas.</li>
      </ul>
      <div class="alert warn"><div>Faça quando ninguém estiver lançando o cinema. Não dá para desfazer pelo app (os originais ficam guardados na aba Dados_Arquivo).</div></div>
      <div id="cineErr"></div>
      <button class="btn primary" data-act="cinemaGo">${ICON.check}Juntar agora</button></div>` : '<div class="alert ok"><div>O cinema já está numa loja só.</div></div>'}
  </div></main>`;
  return { html };
};
async function unificarCinema() {
  if (!DEMO && !navigator.onLine) { $('#cineErr').innerHTML = '<div class="alert bad">Precisa de internet.</div>'; return; }
  if (S.queue.some(q => q.type === 'venda' && cinemaSeparado().some(l => l.IdLoja === q.venda.Loja))) { $('#cineErr').innerHTML = '<div class="alert bad">Há lançamentos do cinema na fila deste aparelho. Sincronize antes.</div>'; return; }
  const btn = $('[data-act="cinemaGo"]'); btn.disabled = true; btn.lastChild.textContent = 'Juntando… (pode levar até 1 minuto)';
  try {
    const r = await api('unificarCinema');
    S.lojaFetched = new Set(); S.mesFetched = new Set();
    toast(r.jaFeito ? 'O cinema já estava unificado.' : `Pronto: ${int(r.lancamentos)} lançamentos viraram ${int(r.dias)} dias em ${r.loja.NomeFantasia}.`);
    await sync({ full: true, quiet: false });
    back();
  } catch (e) { $('#cineErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; btn.lastChild.textContent = 'Juntar agora'; }
}

/* ============================ Resumo do shopping (sócios) ============================ */
const MES_CURTO = m => MESES[+m.slice(5) - 1].slice(0, 3) + '/' + m.slice(2, 4);
const sinal = ok => `<span class="sem ${ok == null ? 'na' : ok ? 'ok' : 'bad'}" aria-label="${ok == null ? 'sem comparação' : ok ? 'bom' : 'atenção'}"></span>`;
const fmtPP = v => v == null || !isFinite(v) ? '—' : v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';

/* atributos de um contrato para os filtros (tipo de loja e segmento) */
function attrContrato(c) {
  const k = (S.anal && S.anal.contratos[c]) || {};
  const l = lojaDoContrato(c);
  return { tipo: tituloCase(k.tipo || (l && l.Tipo) || 'Sem tipo'), seg: tituloCase(k.ramo || (l && l.Segmento) || 'Sem segmento'), nome: nomeContrato(c) };
}
function filtroAtivo() { return !!(S.ui.rTipo || S.ui.rSeg || S.ui.rLoja); }
function passaFiltro(c) {
  if (S.ui.rLoja) return c === S.ui.rLoja;
  const a = attrContrato(c);
  return (!S.ui.rTipo || a.tipo === S.ui.rTipo) && (!S.ui.rSeg || a.seg === S.ui.rSeg);
}
const somaFiltro = (o, idx) => { let s = 0; for (const c in (o || {})) if (passaFiltro(c)) s += idx == null ? (+o[c] || 0) : (+o[c][idx] || 0); return s; };

/* IPCA acumulado em 12 meses até m (ou até o último mês publicado antes de m) */
function ipca12(m) {
  const ind = (S.anal && S.anal.ind) || {};
  let fim = m; for (let i = 0; i < 3 && !(ind[fim] && ind[fim].IPCA != null); i++) fim = addMonth(fim, -1);
  if (!(ind[fim] && ind[fim].IPCA != null)) return null;
  let f = 1, n = 0;
  for (let i = 0; i < 12; i++) { const x = ind[addMonth(fim, -i)]; if (x && x.IPCA != null) { f *= 1 + x.IPCA / 100; n++; } }
  return n === 12 ? { v: (f - 1) * 100, mes: fim, mesV: ind[fim].IPCA } : null;
}
/* último número da Abrasce informado até o mês m */
function abrasce(m, campo) {
  const ind = (S.anal && S.anal.ind) || {};
  const ms = Object.keys(ind).filter(k => k <= m && ind[k][campo] != null).sort();
  const k = ms[ms.length - 1];
  return k ? { v: ind[k][campo], mes: k } : null;
}

function resumoMes(m) {
  const A = S.anal; const r = {};
  const D = com21Mes(m);
  r.parcial = D.parcial; r.ate = D.ate;
  r.vendas = somaFiltro(D.cur); r.vendasLy = somaFiltro(D.ly);
  r.temVendas = Object.keys(D.cur).length > 0;
  // fluxo (do shopping todo): mesmo período quando o mês ainda não acabou
  const fl = A.fluxo || {};
  let ateF = 0; for (let d = 1; d <= daysIn(m); d++) if (fl[m + '-' + pad(d)] != null) ateF = d;
  const somaF = (mm, ate) => { let s = 0, n = 0; for (let d = 1; d <= Math.min(ate, daysIn(mm)); d++) { const v = fl[mm + '-' + pad(d)]; if (v != null) { s += v; n++; } } return n ? s : null; };
  r.fluxo = ateF ? somaF(m, ateF) : null; r.fluxoLy = ateF ? somaF(addMonth(m, -12), ateF) : null; r.ateF = ateF;
  r.fluxoParcial = ateF && ateF < daysIn(m);
  // mesmos dias da semana: cada dia comparado com o de 52 semanas antes (tira o efeito de ter mais ou menos fins de semana)
  let fa = 0, fb = 0, np = 0;
  for (let d = 1; d <= ateF; d++) { const k = m + '-' + pad(d); const v = fl[k], w = fl[addDays(k, -364)]; if (v != null && w != null) { fa += v; fb += w; np++; } }
  r.fluxoSemana = fb && np >= ateF * 0.8 ? variacao(fa, fb) : null;
  // faturamento (só emitidas e baixadas)
  const F = (A.fat || {})[m] || {}, Fly = (A.fat || {})[addMonth(m, -12)] || {};
  r.temFat = Object.keys(F).length > 0;
  r.fat = somaFiltro(F, 0); r.receb = somaFiltro(F, 1); r.fatLy = somaFiltro(Fly, 0);
  // inadimplência: só cobranças já vencidas na data do relatório, por tipo
  const In = (A.inad || {})[m] || {};
  r.inadTipo = [0, 1, 2].map(i => { let v = 0, ab = 0; for (const c in In) if (passaFiltro(c)) { v += In[c][i * 2]; ab += In[c][i * 2 + 1]; } return { venc: v, aberto: ab, pct: v ? ab / v * 100 : null }; });
  let aV = 0; for (const c in In) if (passaFiltro(c)) aV += In[c][6];
  r.aVencer = aV;
  const vt = r.inadTipo.reduce((s, x) => s + x.venc, 0), at = r.inadTipo.reduce((s, x) => s + x.aberto, 0);
  r.inad = vt ? at / vt * 100 : null; r.inadAberto = at;
  // SSS (mesmas lojas, mesmos dias), SSR (aluguel mesmas lojas) e SAR (aluguel mesma área)
  let a1 = 0, b1 = 0, n1 = 0; const SS = (A.sss || {})[m] || {};
  for (const c in SS) if (passaFiltro(c)) { a1 += SS[c][0]; b1 += SS[c][1]; n1++; }
  r.sss = b1 ? variacao(a1, b1) : null; r.sssN = n1;
  // o aluguel percentual é faturado depois: até dois meses após a referência, compara só o aluguel mínimo
  r.aluguelParcial = !!(A.fatAte && addMonth(m, 2) > A.fatAte);
  const ia = r.aluguelParcial ? 6 : 5;
  let a2 = 0, b2 = 0, n2 = 0;
  for (const c in F) if (passaFiltro(c) && F[c][ia] > 0 && Fly[c] && Fly[c][ia] > 0) { a2 += F[c][ia]; b2 += Fly[c][ia]; n2++; }
  r.ssr = b2 ? variacao(a2, b2) : null; r.ssrN = n2;
  const Sa = (A.sar || {})[m] || {}, Sb = (A.sar || {})[addMonth(m, -12)] || {};
  const lucOk = filtroAtivo() ? new Set(Object.keys(A.contratos).filter(passaFiltro).map(c => String(A.contratos[c].luc || '').toUpperCase().replace(/^0+(?=\w)/, ''))) : null;
  let a3 = 0, b3 = 0, n3 = 0;
  const is = r.aluguelParcial ? 1 : 0;
  for (const l in Sa) if ((!lucOk || lucOk.has(l)) && Sa[l][is] > 0 && Sb[l] && Sb[l][is] > 0) { a3 += Sa[l][is]; b3 += Sb[l][is]; n3++; }
  r.sar = b3 ? variacao(a3, b3) : null; r.sarN = n3;
  // custo de ocupação: boleto inteiro da loja (aluguel, condomínio, fundo de promoção e outras cobranças) ÷ vendas,
  // só contratos com os dois e só com o mês de vendas fechado
  let oc = 0, vv = 0;
  for (const c in F) { if (!passaFiltro(c)) continue; const v = D.cur[c]; if (v > 0 && F[c][0] > 0) { oc += F[c][0]; vv += v; } }
  r.cto = vv && !r.parcial ? oc / vv * 100 : null;
  r.pago = [6, 7, 3, 4].map(i => somaFiltro(F, i));
  // ocupação (ABL das lojas fixas ativas ÷ ABL total)
  r.ocup = null;
  if (!filtroAtivo() && A.ablTotal > 0) {
    const abl = lojasAll().filter(l => l['Situação'] !== 'Inativo' && !ehEventual(l)).reduce((s, l) => s + ablNum(l), 0);
    r.ocup = Math.min(100, abl / A.ablTotal * 100);
  }
  // venda por m² e por visitante
  let vm = 0, am = 0; for (const c in D.cur) { if (!passaFiltro(c)) continue; const a = ablContrato(c); if (a > 0 && D.cur[c] > 0) { vm += D.cur[c]; am += a; } }
  r.m2 = am ? vm / am : null;
  // venda por visitante: os mesmos dias nos dois (até onde há vendas E fluxo)
  r.porVisit = null;
  if (r.temVendas && ateF && !filtroAtivo()) {
    const lim = Math.min(ateF, r.parcial ? r.ate : daysIn(m)); let sv = 0, sf = 0;
    for (let d = 1; d <= lim; d++) { const k = m + '-' + pad(d); sv += (A.diario || {})[k] || 0; sf += fl[k] || 0; }
    r.porVisit = sf ? sv / sf : null;
  }
  r.ipca = ipca12(m);
  r.cresc = r.temVendas && r.vendasLy ? variacao(r.vendas, r.vendasLy) : null;
  const real = v => v != null && r.ipca ? ((1 + v / 100) / (1 + r.ipca.v / 100) - 1) * 100 : null;
  r.real = real(r.cresc); r.sssReal = real(r.sss); r.ssrReal = real(r.ssr); r.sarReal = real(r.sar);
  r.fluxoCresc = r.fluxo && r.fluxoLy ? variacao(r.fluxo, r.fluxoLy) : null;
  r.fatCresc = r.fatLy ? variacao(r.fat, r.fatLy) : null;
  r.ab = { vendas: abrasce(m, 'AbrasceVendas'), vm2: abrasce(m, 'AbrasceVendasM2'), fluxo: abrasce(m, 'AbrasceFluxo'), ocup: abrasce(m, 'AbrasceOcupacao'), inad: abrasce(m, 'AbrasceInadimplencia') };
  return r;
}

function mesesResumo() {
  const A = S.anal; if (!A) return [];
  const s = new Set(Object.keys(A.mensal || {}).concat(Object.keys(A.fat || {})));
  Object.keys(A.fluxo || {}).forEach(d => s.add(d.slice(0, 7)));
  return Array.from(s).filter(m => m <= today().slice(0, 7)).sort();
}

async function atualizarResumo() {
  if (!DEMO && !navigator.onLine) return toast('Sem internet.');
  S.resumoMsg = 'Atualizando…'; refresh();
  let aviso = '';
  try { const r = await api('atualizarIndicadores'); if (r.ipca === 'erro') aviso = r.erro; } catch (e) { aviso = e.message; }
  await loadAnal(true);
  sync({ full: true });
  S.resumoMsg = '';
  toast(aviso ? 'Dados atualizados. IPCA: ' + aviso : 'Dados atualizados.');
  refresh();
}

VIEWS.resumo = () => {
  if (!S.anal && !S.analBusy && !S.analErr) loadAnal();
  const A = S.anal;
  const head = `${topbar({ title: 'Painel', sub: 'Resumo do shopping' })}
  <main><div class="wrap"><div class="gutter" style="padding-top:14px">${painelAbas()}</div>`;
  const ms = mesesResumo();
  if (!A || !ms.length) return { html: head + semCom21Html(A ? 'Ainda não há dados de vendas, fluxo ou faturamento. Importe os relatórios.' : 'Carregando…') + `</div></main>${navbar('painel')}` };
  let m = S.ui.rMes || (A.ultima ? A.ultima.slice(0, 7) : ms[ms.length - 1]);
  if (!ms.includes(m)) m = ms[ms.length - 1];
  // opções dos filtros
  const cs = new Set(Object.keys((A.mensal || {})[m] || {}).concat(Object.keys((A.fat || {})[m] || {})));
  const tipos = new Set(), segs = new Set(); const lojasOpt = [];
  cs.forEach(c => { const a = attrContrato(c); tipos.add(a.tipo); segs.add(a.seg); lojasOpt.push([c, a.nome]); });
  lojasOpt.sort((x, y) => x[1].localeCompare(y[1], 'pt-BR'));
  const sel = (id, rot, val, opts) => `<label class="field" style="gap:4px;margin:0;min-width:0"><span style="font-size:12px;font-weight:700;color:var(--muted)">${rot}</span><select class="input" id="${id}" style="min-height:42px;font-size:14px;padding:6px 10px"><option value="">Todos</option>${opts.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const R = resumoMes(m);
  const filt = filtroAtivo();
  const per = R.parcial ? ` (1 a ${R.ate})` : '';
  const lyTxt = MES_CURTO(addMonth(m, -12));
  const kpi = (rot, val, linhas, ok, wide) => `<div class="kpi${wide ? ' wide' : ''}"><span class="l">${sinal(ok)}${rot}</span><span class="v num">${val}</span>${linhas}</div>`;
  const ab = R.ab;
  const okV = R.real == null ? (R.cresc == null ? null : R.cresc >= 0) : ab.vendas ? R.real >= ab.vendas.v : R.real >= 0;
  const okF = R.fluxoCresc == null ? null : ab.fluxo ? R.fluxoCresc >= ab.fluxo.v : R.fluxoCresc >= 0;
  const okFat = R.fatCresc == null ? null : R.ipca ? R.fatCresc >= R.ipca.v : R.fatCresc >= 0;
  const okI = R.inad == null ? null : ab.inad ? R.inad <= ab.inad.v : R.inad <= 5;
  const okO = R.ocup == null ? null : ab.ocup ? R.ocup >= ab.ocup.v : R.ocup >= 95;
  const okC = R.cto == null ? null : R.cto <= (A.ctoLimite || 12);
  const capa = `<div class="kpis">
    ${kpi('Vendas' + per, R.temVendas ? moneyShort(R.vendas) : '—', `${deltaTag(R.cresc, 'vs. ' + lyTxt)}${R.real != null ? `<span class="d ${R.real >= 0 ? 'up' : 'down'}">${pctTxt(R.real)} acima da inflação</span>` : ''}`, okV)}
    ${kpi('Visitantes' + (R.fluxoParcial ? ` (1 a ${R.ateF})` : ''), R.fluxo == null ? '—' : int(R.fluxo), `${deltaTag(R.fluxoCresc, 'vs. ' + lyTxt)}${R.fluxoSemana != null ? `<span class="d muted">${pctTxt(R.fluxoSemana)} nos mesmos dias da semana</span>` : ''}${filt ? '<span class="d muted">shopping todo</span>' : ''}`, okF)}
    ${kpi('Aluguel e encargos', R.temFat ? moneyShort(R.fat) : '—', `${deltaTag(R.fatCresc, 'vs. ' + lyTxt)}<span class="d muted">faturado no mês</span>`, okFat)}
    ${kpi('Inadimplência', fmtPP(R.inad), `<span class="d muted">${ab.inad ? 'Abrasce ' + fmtPP(ab.inad.v) : 'das cobranças vencidas'}</span>`, okI)}
    ${kpi('Ocupação', R.ocup == null ? '—' : fmtPP(R.ocup), `<span class="d muted">${filt ? 'shopping todo' : !A.ablTotal ? (isMaster() ? 'defina a ABL total em Limites' : 'ABL total não definida') : ab.ocup ? 'Abrasce ' + fmtPP(ab.ocup.v) : 'da ABL total'}</span>`, okO)}
    ${kpi('Custo de ocupação', fmtPP(R.cto), `<span class="d muted">${R.parcial ? 'aparece com o mês de vendas fechado' : 'boleto ÷ vendas · limite ' + fmtPP(A.ctoLimite || 12)}</span>`, okC)}
  </div>`;
  // shopping × mercado
  const barra = (rot, nos, eles, unid, inverso) => {
    if (nos == null && eles == null) return '';
    const max = Math.max(Math.abs(nos || 0), Math.abs(eles ? eles.v : 0), 1);
    const okk = nos == null || !eles ? null : inverso ? nos <= eles.v : nos >= eles.v;
    const w = v => (Math.abs(v) / max * 100).toFixed(0) + '%';
    const lab = v => unid === 'pp' ? fmtPP(v) : pctTxt(v);
    return `<div class="cmp"><div class="cmp-t">${rot}</div>
      <div class="cmp-r"><span>${filt ? 'Seleção' : 'Shopping'}</span><span class="cmp-b"><i class="${okk == null ? '' : okk ? 'ok' : 'bad'}" style="width:${nos == null ? 0 : w(nos)}"></i></span><b class="num">${nos == null ? '—' : lab(nos)}</b></div>
      <div class="cmp-r"><span>Abrasce</span><span class="cmp-b"><i class="ref" style="width:${eles ? w(eles.v) : 0}"></i></span><b class="num">${eles ? lab(eles.v) : '—'}</b></div>
      ${eles ? `<div class="muted" style="font-size:11.5px">Abrasce de ${MES_CURTO(eles.mes)}</div>` : ''}</div>`;
  };
  const mercado = [
    barra('Vendas, crescimento real sobre o ano anterior', R.real, ab.vendas),
    filt ? '' : barra('Visitantes, crescimento sobre o ano anterior', R.fluxoCresc, ab.fluxo),
    filt ? '' : barra('Ocupação', R.ocup, ab.ocup, 'pp'),
    barra('Inadimplência', R.inad, ab.inad, 'pp', true)
  ].join('');
  // funil
  const fun = [];
  if (!filt && R.fluxo != null) fun.push(['Visitantes', int(R.fluxo), R.fluxoParcial ? `dias 1 a ${R.ateF}` : 'no mês', 100]);
  if (R.temVendas) fun.push(['Vendas das lojas', moneyShort(R.vendas), R.porVisit ? money(R.porVisit) + ' por visitante' : R.m2 ? money(R.m2) + ' por m²' : '', 86]);
  if (R.temFat) fun.push(['Faturado pelo shopping', moneyShort(R.fat), R.temVendas && !R.parcial && !filt && R.vendas ? fmtPP(R.fat / R.vendas * 100) + ' das vendas (tudo que foi cobrado)' : '', 72]);
  if (R.temFat) fun.push(['Recebido até hoje', moneyShort(R.receb), R.fat ? fmtPP(R.receb / R.fat * 100) + ' do faturado' : '', 58]);
  const funil = fun.map(([t, v, s, w]) => `<div class="fun" style="width:${w}%"><span>${t}</span><b class="num">${v}</b><small>${esc(s)}</small></div>`).join('');
  // destaques (respeitam o filtro)
  const D = com21Mes(m);
  const linhasV = Object.keys(D.cur).filter(c => passaFiltro(c) && D.cur[c] > 0).map(c => ({ c, nome: nomeContrato(c), v: D.cur[c], cr: (D.ly[c] || 0) >= 5000 ? variacao(D.cur[c], D.ly[c]) : null, loja: lojaDoContrato(c) }));
  const top = linhasV.slice().sort((x, y) => y.v - x.v).slice(0, 5);
  const comp = linhasV.filter(x => x.cr != null).sort((x, y) => y.cr - x.cr);
  const F = (A.fat || {})[m] || {};
  const aberto = Object.keys(F).filter(c => passaFiltro(c) && F[c][0] - F[c][1] > 1).map(c => ({ c, nome: nomeContrato(c), v: F[c][0] - F[c][1], loja: lojaDoContrato(c) })).sort((x, y) => y.v - x.v).slice(0, 5);
  const link = x => x.loja ? `data-loja="${esc(x.loja.IdLoja)}" data-lojames="${m}"` : '';
  const lista = (tit, arr, val) => arr.length ? `<div class="section"><h3 class="h2 gutter">${tit}</h3><div class="list">${arr.map(x => `<button class="row" style="grid-template-columns:1fr auto" ${link(x)}><div><div class="t">${esc(x.nome)}</div></div><div class="v num">${val(x)}</div></button>`).join('')}</div></div>` : '';
  const ip = R.ipca;
  const html = head + `
    <div class="gutter section" style="display:grid;gap:12px">
      <div class="month-nav">
        <button class="cal-nav" data-act="rMes" data-mes="${addMonth(m, -1)}" ${m <= ms[0] ? 'disabled' : ''} aria-label="Mês anterior">${ICON.left}</button>
        <strong>${esc(mesNome(m))}</strong>
        <button class="cal-nav" data-act="rMes" data-mes="${addMonth(m, 1)}" ${m >= ms[ms.length - 1] ? 'disabled' : ''} aria-label="Próximo mês">${ICON.right}</button>
      </div>
      <div class="filtros3">${sel('rTipo', 'Tipo de loja', S.ui.rTipo || '', Array.from(tipos).sort().map(x => [x, x]))}${sel('rSeg', 'Segmento', S.ui.rSeg || '', Array.from(segs).sort().map(x => [x, x]))}${sel('rLoja', 'Loja', S.ui.rLoja || '', lojasOpt)}</div>
      ${filt ? `<button class="btn" data-act="rLimpar" style="justify-self:start;min-height:36px;padding:6px 12px;font-size:13px">${ICON.x}Limpar filtros</button>` : ''}
      ${capa}
      <div class="muted" style="font-size:12px">${ip ? `IPCA de ${MES_CURTO(ip.mes)}: ${fmtPP(ip.mesV)} · 12 meses: ${fmtPP(ip.v)}. ` : 'IPCA ainda não carregado: toque em Atualizar. '}${R.parcial ? 'Vendas do mês até o dia ' + R.ate + ', comparadas com os mesmos dias do ano anterior. ' : ''}Bolinha verde: melhor que a Abrasce (ou que a inflação, no faturamento). Faturamento considera só cobranças emitidas ou baixadas.${S.analAt ? ' Atualizado em ' + new Date(S.analAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '.' : ''}</div>
      ${fontesHtml()}
      <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:10px" class="no-print"><button class="btn" data-act="resumoAtualizar" ${S.resumoMsg || S.analBusy ? 'disabled' : ''}>${ICON.sync}${S.resumoMsg || (S.analBusy ? 'Atualizando…' : 'Atualizar informações')}</button><button class="btn" data-act="imprimir">${ICON.hist}Salvar em PDF</button></div>
    </div>
    <div class="gutter section"><h3 class="h2">Crescimento sobre ${esc(mesNome(addMonth(m, -12)).toLowerCase())}</h3>
      <div class="kpis">
        ${[['Ano -1', 'vendas totais, todas as lojas', R.cresc, R.real, ''], ['SSS', 'vendas, mesmas lojas e mesmos dias', R.sss, R.sssReal, R.sssN + ' lojas'], ['SSR', (R.aluguelParcial ? 'só aluguel mínimo (percentual ainda não faturado)' : 'aluguel mínimo + percentual') + ', mesmas lojas', R.ssr, R.ssrReal, R.ssrN + ' lojas'], ['SAR', (R.aluguelParcial ? 'só aluguel mínimo' : 'aluguel mínimo + percentual') + ', mesma área (LUC)', R.sar, R.sarReal, R.sarN + ' espaços']]
          .map(([t, sub, v, rv, n]) => `<div class="kpi"><span class="l">${sinal(v == null ? null : (rv == null ? v : rv) >= 0)}${t}</span><span class="v num">${pctTxt(v)}</span><span class="d ${rv == null ? 'muted' : rv >= 0 ? 'up' : 'down'}">${v == null ? 'sem dados no mês' : rv == null ? 'real: sem IPCA' : 'real ' + pctTxt(rv)}</span><span class="d muted">${sub}${n ? ' · ' + n : ''}</span></div>`).join('')}
      </div>
      <div class="muted" style="font-size:12px;margin-top:6px">Real = descontada a inflação (IPCA 12 meses). SSS compara só os dias em que a loja operava nos dois anos: quem abriu ou fechou no meio do mês entra com os mesmos dias.</div></div>
    ${R.temFat ? `<div class="gutter section"><h3 class="h2">Inadimplência por tipo</h3><div class="list" style="border-radius:12px">
      ${[['Empreendedores', 'aluguel e afins'], ['Condomínio', 'encargos, água, energia'], ['Fundo de promoção', '']].map(([t, sub], i) => { const x = R.inadTipo[i]; return `<div class="row" style="grid-template-columns:1fr auto"><div><div class="t">${t}</div><div class="s">${x.venc ? moneyShort(x.aberto) + ' em aberto de ' + moneyShort(x.venc) + ' vencidos' : 'nada vencido ainda'}${sub ? ' · ' + sub : ''}</div></div><div class="v num"><span class="status ${x.pct == null ? '' : x.pct > ((ab.inad && ab.inad.v) || 5) ? 'st-no' : 'st-ok'}">${fmtPP(x.pct)}</span></div></div>`; }).join('')}
      </div><div class="muted" style="font-size:12px;margin-top:6px">Só cobranças emitidas ou baixadas e já vencidas na data do relatório importado.${R.aVencer ? ' A vencer: ' + moneyShort(R.aVencer) + '.' : ''}</div></div>` : ''}
    ${mercado ? `<div class="gutter section"><h3 class="h2">Shopping × mercado</h3><div class="card" style="padding:14px;display:grid;gap:14px">${mercado}</div>
      ${!Object.values(A.ind || {}).some(x => x.AbrasceVendas != null || x.AbrasceOcupacao != null) ? `<div class="muted" style="font-size:12.5px;margin-top:6px">Sem números da Abrasce ainda.${isMaster() ? ' Cadastre em Conta > Indicadores da Abrasce.' : ''}</div>` : ''}</div>` : ''}
    ${funil ? `<div class="gutter section"><h3 class="h2">Do visitante ao caixa</h3><div class="card" style="padding:14px;display:grid;gap:8px;justify-items:center">${funil}</div></div>` : ''}
    ${lista('Maiores vendas', top, x => moneyShort(x.v))}
    ${lista('Maiores altas e quedas', comp.slice(0, 3).concat(comp.slice(-3).reverse().filter(x => x.cr < 0 && !comp.slice(0, 3).includes(x))), x => `<span class="${x.cr >= 0 ? 'up' : 'down'}">${pctTxt(x.cr)}</span>`)}
    ${lista('Maiores valores em aberto no mês', aberto, x => moneyShort(x.v))}
  </div></main>
  ${navbar('painel')}`;
  return { html };
};

/* ---------- Indicadores da Abrasce (master digita todo mês) ---------- */
VIEWS.abrasce = () => {
  if (!isMaster()) return VIEWS.painel();
  if (!S.anal && !S.analBusy) loadAnal();
  const ind = (S.anal && S.anal.ind) || {};
  const m = S.ui.abMes || addMonth(today().slice(0, 7), -1);
  const x = ind[m] || {};
  const campos = [['AbrasceVendas', 'Vendas: crescimento sobre o ano anterior (%)'], ['AbrasceVendasM2', 'Vendas por m²: crescimento (%)'], ['AbrasceFluxo', 'Visitantes: crescimento (%)'], ['AbrasceOcupacao', 'Taxa de ocupação (%)'], ['AbrasceInadimplencia', 'Inadimplência (%)']];
  const opts = []; for (let i = 0; i < 18; i++) { const k = addMonth(today().slice(0, 7), -i); opts.push(k); }
  const salvos = Object.keys(ind).filter(k => campos.some(([c]) => ind[k][c] != null)).sort().reverse();
  const html = `${topbar({ title: 'Indicadores da Abrasce', backBtn: true })}
  <main class="form-main"><div class="wrap gutter" style="display:grid;gap:14px;padding-top:14px">
    <div class="muted" style="font-size:13.5px">Digite os números divulgados pela Abrasce para comparar com o shopping no Resumo. Deixe em branco o que não foi divulgado. Os números valem até você cadastrar um mês mais novo. O IPCA vem sozinho do Banco Central.</div>
    <div class="field"><label for="abMes">Mês</label><select class="input" id="abMes">${opts.map(k => `<option value="${k}" ${k === m ? 'selected' : ''}>${esc(mesNome(k))}</option>`).join('')}</select></div>
    ${campos.map(([c, t]) => `<div class="field"><label for="ab_${c}">${t}</label><input class="input num" id="ab_${c}" data-ab="${c}" inputmode="decimal" placeholder="ex.: 2,6" value="${x[c] == null ? '' : String(x[c]).replace('.', ',')}"></div>`).join('')}
    <div class="field"><label for="abFonte">Fonte (opcional)</label><input class="input" id="abFonte" placeholder="Abrasce, relatório do 3º trimestre" value="${esc(x.fonte || '')}"></div>
    <div id="abErr"></div>
    ${salvos.length ? `<div class="section"><h3 class="h2">Já cadastrados</h3><div class="list" style="border-radius:12px">${salvos.map(k => `<div class="row" style="grid-template-columns:1fr"><div><div class="t">${esc(mesNome(k))}</div><div class="s">${campos.filter(([c]) => ind[k][c] != null).map(([c, t]) => t.split(':')[0].replace(' (%)', '') + ' ' + fmtPP(ind[k][c])).join(' · ')}</div></div></div>`).join('')}</div></div>` : ''}
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveAbrasce">${ICON.check}Salvar</button></div>`;
  return { html, form: true };
};
async function saveAbrasce() {
  if (!DEMO && !navigator.onLine) { $('#abErr').innerHTML = '<div class="alert bad">Precisa de internet.</div>'; return; }
  const a = { mes: $('#abMes').value, fonte: $('#abFonte').value.trim() };
  let erro = '';
  $$('[data-ab]').forEach(i => { const v = i.value.trim().replace(',', '.'); if (v && !/^-?\d+(\.\d+)?$/.test(v)) erro = 'Use apenas números (ex.: 2,6).'; a[i.dataset.ab] = v; });
  if (erro) { $('#abErr').innerHTML = `<div class="alert bad">${esc(erro)}</div>`; return; }
  const btn = $('[data-act="saveAbrasce"]'); btn.disabled = true;
  try {
    const r = await api('salvarAbrasce', { abrasce: a });
    if (S.anal) S.anal.ind = r.indicadores;
    toast('Indicadores salvos.'); back();
  } catch (e) { $('#abErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; }
}

/* ---------- Importar fluxo e faturamento (arquivo inteiro, o servidor lê) ---------- */
async function lerArquivoGeral(file, tipo) {
  if (!file) return;
  S.imp = { lendo: true, nome: file.name }; render();
  try {
    await carregarXLSX();
    const wb = window.XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const aoa = window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' });
    S.imp = { nome: file.name, enviando: true, tipo }; render();
    const r = await api(tipo === 'fluxo' ? 'importarFluxo' : 'importarFaturamento', { linhas: aoa });
    S.imp = { ok: tipo === 'fluxo' ? `Fluxo importado: ${int(r.linhas)} dias (${dBR(r.de)} a ${dBR(r.ate)}).` : `Faturamento importado: ${int(r.linhas)} cobranças emitidas ou baixadas (${MES_CURTO(r.de)} a ${MES_CURTO(r.ate)}). ${int(r.ignoradas)} canceladas ficaram de fora.` };
    loadAnal(true);
  } catch (e) { S.imp = { erro: e.message }; }
  render();
}
async function importarColadoTipo(tipo) {
  if (!DEMO && !navigator.onLine) return toast('Precisa de internet.');
  try {
    const r = await api('importarColado', { tipo });
    S.imp = { ok: tipo === 'fluxo' ? `Fluxo importado da aba Fluxo_Colar: ${int(r.linhas)} dias.` : `Faturamento importado da aba Faturamento_Colar: ${int(r.linhas)} cobranças.` };
    loadAnal(true);
  } catch (e) { S.imp = { erro: e.message }; }
  render();
}

/* ---------- Mapa: histórico de quem ocupou cada espaço ---------- */
function linhasEspaco(esp, linhas) { return ((linhas || mapaLinhas())[esp] || []); }
function espacosDaLoja(l, m) {
  const P = window.MAPA_PLANTA || {}; const out = []; const L = mapaLinhas();
  Object.keys(P).forEach(p => espacosDoPiso(p).forEach(e => { const r = resolverEspaco(e, L, m); if (r.loja && r.loja.IdLoja === l.IdLoja) out.push(e); }));
  return out;
}
function cardMapaLoja(l) {
  if (!isMaster() || !window.MAPA_PLANTA) return '';
  const m = today().slice(0, 7);
  const es = espacosDaLoja(l, m);
  const inativa = l['Situação'] === 'Inativo';
  if (inativa && !es.length) return '';
  return `<div class="card" style="margin-top:10px;padding:12px 14px;display:grid;gap:8px">
    <b>No mapa</b>
    ${es.length ? `<span class="muted" style="font-size:13px">Espaço ${es.map(e => e.id).join(', ')}</span>` : '<span class="muted" style="font-size:13px">Esta loja ainda não está no mapa.</span>'}
    ${inativa && es.length ? `<div class="alert warn"><div>A loja está inativa, mas ainda ocupa ${es.length > 1 ? 'os espaços' : 'o espaço'} ${es.map(e => e.id).join(', ')}.</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${es.map(e => `<button class="btn" data-act="liberarEspaco" data-id="${e.id}">Deixar ${e.id} vago a partir de ${MES_CURTO(m)}</button><button class="btn" data-act="mapaTrocar" data-id="${e.id}">Colocar outra loja</button>`).join('')}</div>` : ''}
    ${!inativa ? `<button class="btn" data-act="mapaPick" data-id="${esc(l.IdLoja)}">${ICON.store}${es.length ? 'Mudar de espaço' : 'Colocar no mapa'}</button>` : ''}
  </div>`;
}
async function salvarEspaco(id, valor, desde) {
  if (!DEMO && !navigator.onLine) { toast('Alterar o mapa precisa de internet.'); return false; }
  try {
    const r = await api('salvarMapa', { mudancas: { [id]: Object.assign({ Piso: id.slice(0, 2), Desde: desde }, valor) } });
    if (S.data) S.data.mapa = r.mapa;
    S.ver++; await persist();
    return true;
  } catch (e) { toast(e.message); return false; }
}
VIEWS.mapaPick = (p) => {
  const l = lojaById(p.id);
  const P = window.MAPA_PLANTA || {};
  if (!l || !isMaster()) return { html: topbar({ title: 'Mapa', backBtn: true }) + '<div class="empty">Loja não encontrada.</div>' };
  const m = today().slice(0, 7); const L = mapaLinhas();
  const pisoLoja = String(l.Piso || '').toUpperCase();
  const pisos = Object.keys(P).sort((a, b) => (a === pisoLoja ? -1 : b === pisoLoja ? 1 : a.localeCompare(b)));
  const html = `${topbar({ title: 'Colocar no mapa', sub: l.NomeFantasia, backBtn: true })}
  <main><div class="wrap">
    <div class="gutter section muted" style="font-size:13.5px">Escolha o espaço. A loja passa a aparecer nele a partir de ${esc(mesNome(m))}; os meses anteriores continuam com quem estava lá.</div>
    ${pisos.map(pp => `<div class="group-h"><span>${pp}</span></div><div class="list">${espacosDoPiso(pp).map(e => { const r = resolverEspaco(e, L, m); const vago = r.vazio || r.semLoja || (r.loja && r.loja['Situação'] === 'Inativo'); return `<button class="row" style="grid-template-columns:1fr auto" data-act="pickEspaco" data-id="${e.id}"><div><div class="t">${esc(e.id)} · ${esc(vago ? 'Vago' + (r.loja || r.contrato ? ' (era ' + r.nome + ')' : '') : r.nome)}</div></div><div class="v">${vago ? '<span class="status st-ok">Livre</span>' : ''}</div></button>`; }).join('')}</div>`).join('')}
  </div></main>`;
  return { html };
};

function historicoEspaco(e, L) {
  const h = linhasEspaco(e.id, L);
  if (!h.length) return '';
  return `<div class="muted" style="font-size:12px;margin-top:2px">Histórico: ${h.map(x => (x.Desde ? MES_CURTO(x.Desde) : 'início') + ' ' + (x.IdLoja ? ((lojaById(x.IdLoja) || {}).NomeFantasia || '') : x.Contrato ? nomeContrato(x.Contrato) : x.Rotulo === 'Sugestao' ? 'sugestão' : x.Rotulo || 'vago')).map(esc).join(' → ')}</div>`;
}
/* avisos para o master: espaços que ficaram vagos por loja inativa e lojas ativas fora do mapa */
function alertasMapa() {
  const P = window.MAPA_PLANTA; if (!P) return '';
  const m = today().slice(0, 7); const L = mapaLinhas();
  const vagos = []; const noMapa = new Set(); const contratosNoMapa = new Set();
  Object.keys(P).forEach(p => espacosDoPiso(p).forEach(e => {
    const r0 = resolverEspaco(e, L, m); const r = vagoSeSaiu(r0, m);
    if (r0.loja) noMapa.add(r0.loja.IdLoja);
    if (r0.contrato) contratosNoMapa.add(r0.contrato);
    if (r.era && r.era.loja) vagos.push([e.id, r.era.nome]);
  }));
  const fora = lojasAll().filter(l => l['Situação'] !== 'Inativo' && !ehEventual(l) && !noMapa.has(l.IdLoja) && !contratosNoMapa.has(baseContrato(l.Contrato)));
  if (!vagos.length && !fora.length) return '';
  const k = S.ui.mapaAvisos;
  return `<div class="alert warn" style="display:grid;gap:6px"><div><b>${vagos.length ? vagos.length + ' espaço' + (vagos.length > 1 ? 's' : '') + ' com loja inativa' : ''}${vagos.length && fora.length ? ' · ' : ''}${fora.length ? fora.length + ' loja' + (fora.length > 1 ? 's' : '') + ' ativa' + (fora.length > 1 ? 's' : '') + ' fora do mapa' : ''}</b>
    <button class="linkbtn" data-act="mapaAvisos" style="margin-left:6px">${k ? 'esconder' : 'ver'}</button></div>
    ${k ? `${vagos.map(([id, n]) => `<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px"><span>${esc(id)}: ${esc(n)} (inativa)</span><button class="btn" style="min-height:32px;padding:4px 10px;font-size:12.5px" data-act="mapaTrocar" data-id="${esc(id)}">Trocar</button></div>`).join('')}
    ${fora.map(l => `<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px"><span>${esc(l.NomeFantasia)} (LUC ${esc(l.Luc)})</span><button class="btn" style="min-height:32px;padding:4px 10px;font-size:12.5px" data-act="mapaPick" data-id="${esc(l.IdLoja)}">Colocar</button></div>`).join('')}` : ''}</div>`;
}

/* ---------- Vendas projetadas (ano seguinte) ---------- */
function premissaPadrao() { const ip = ipca12(today().slice(0, 7)); return ip ? Math.round(ip.v * 10) / 10 : 4; }
function crescimentoDe(c) {
  const P = (S.anal && S.anal.proj) || {}; const a = attrContrato(c);
  for (const k of ['c:' + c, 'seg:' + a.seg, 'tipo:' + a.tipo, 'geral']) if (P[k] != null) return { g: P[k], origem: k };
  return { g: premissaPadrao(), origem: 'padrao' };
}
/* base do ano anterior por loja e mês: realizado onde já existe; nos meses que faltam, o mesmo mês do ano anterior corrigido pelo crescimento da loja no ano */
function projecao(ano, soC) {
  const A = S.anal; const y0 = ano - 1;
  const ultimoCompleto = A.comp && A.comp.ate < daysIn(A.comp.mes) ? addMonth(A.comp.mes, -1) : (A.ultima || '').slice(0, 7);
  const recentes = [ultimoCompleto, addMonth(ultimoCompleto, -1)];
  const ativos = new Set();
  recentes.forEach(mm => Object.entries((A.mensal || {})[mm] || {}).forEach(([c, x]) => { if (x[0] > 0) ativos.add(c); }));
  const lojas = [];
  const saz = []; for (let mo = 1; mo <= 12; mo++) { let t = 0; const o = (A.mensal || {})[(y0 - 1) + '-' + pad(mo)] || {}; for (const c in o) t += o[c][0] || 0; saz.push(t); }
  ativos.forEach(c => {
    if (soC ? c !== soC : !passaFiltro(c)) return;
    let a = 0, b = 0; const reais = [];
    for (let mo = 1; mo <= 12; mo++) {
      const k = y0 + '-' + pad(mo); if (k > ultimoCompleto) break;
      const v = (((A.mensal || {})[k] || {})[c] || [0])[0]; const v1 = (((A.mensal || {})[(y0 - 1) + '-' + pad(mo)] || {})[c] || [0])[0];
      if (v > 0) reais.push(v);
      if (v > 0 && v1 > 0) { a += v; b += v1; }
    }
    const ytd = b ? Math.max(-0.5, Math.min(1, a / b - 1)) : 0;
    const media = reais.length ? reais.reduce((s, x) => s + x, 0) / reais.length : 0;
    // loja sem o mesmo mês no ano anterior: média dos meses dela, ajustada pelo peso de cada mês no shopping
    const mesesReais = []; for (let mo = 1; mo <= 12; mo++) { const k = y0 + '-' + pad(mo); if (k <= ultimoCompleto && (((A.mensal || {})[k] || {})[c] || [0])[0] > 0) mesesReais.push(mo); }
    const refS = mesesReais.length ? mesesReais.reduce((t, mo) => t + saz[mo - 1], 0) / mesesReais.length : 0;
    const base = [], estimado = [];
    for (let mo = 1; mo <= 12; mo++) {
      const k = y0 + '-' + pad(mo);
      const real = (((A.mensal || {})[k] || {})[c] || [null])[0];
      if (k <= ultimoCompleto && real != null) { base.push(real); estimado.push(false); continue; }
      const ant = (((A.mensal || {})[(y0 - 1) + '-' + pad(mo)] || {})[c] || [0])[0];
      base.push(ant > 0 ? ant * (1 + ytd) : refS > 0 && saz[mo - 1] > 0 ? media * saz[mo - 1] / refS : media); estimado.push(true);
    }
    const cr = crescimentoDe(c);
    const proj = base.map(v => v * (1 + cr.g / 100));
    lojas.push({ c, nome: nomeContrato(c), loja: lojaDoContrato(c), base, estimado, proj, g: cr.g, origem: cr.origem, tb: base.reduce((s, x) => s + x, 0), tp: proj.reduce((s, x) => s + x, 0) });
  });
  lojas.sort((x, y) => y.tp - x.tp);
  return { lojas, ultimoCompleto, y0 };
}
VIEWS.projecao = () => {
  if (!S.anal && !S.analBusy && !S.analErr) loadAnal();
  const A = S.anal;
  const ano = anoProjecao();
  const head = `${topbar({ title: 'Painel', sub: 'Vendas projetadas ' + ano })}
  <main><div class="wrap"><div class="gutter" style="padding-top:14px">${painelAbas()}</div>`;
  if (!A || !Object.keys(A.mensal || {}).length) return { html: head + semCom21Html('Sem vendas do Com21 para projetar.') + `</div></main>${navbar('painel')}` };
  const P = projecao(ano);
  const tb = P.lojas.reduce((s, l) => s + l.tb, 0), tp = P.lojas.reduce((s, l) => s + l.tp, 0);
  const mesesEst = []; for (let mo = 1; mo <= 12; mo++) if ((P.y0 + '-' + pad(mo)) > P.ultimoCompleto) mesesEst.push(MESES[mo - 1].slice(0, 3));
  const serie = []; for (let mo = 1; mo <= 12; mo++) serie.push({ key: String(mo), label: MESES[mo - 1].slice(0, 3), a: P.lojas.reduce((s, l) => s + l.proj[mo - 1], 0), b: P.lojas.reduce((s, l) => s + l.base[mo - 1], 0) });
  const Pm = A.proj || {};
  const origemTxt = o => o === 'padrao' ? 'inflação (padrão)' : o === 'geral' ? 'premissa geral' : o.startsWith('seg:') ? 'segmento' : o.startsWith('tipo:') ? 'tipo de loja' : 'definido para a loja';
  const tipos = new Set(), segs = new Set(), lojasOpt = [];
  Object.keys(A.contratos).forEach(c => { const a = attrContrato(c); tipos.add(a.tipo); segs.add(a.seg); });
  P.lojas.forEach(l => lojasOpt.push([l.c, l.nome]));
  const sel = (id, rot, val, opts) => `<label class="field" style="gap:4px;margin:0;min-width:0"><span style="font-size:12px;font-weight:700;color:var(--muted)">${rot}</span><select class="input" id="${id}" style="min-height:42px;font-size:14px;padding:6px 10px"><option value="">Todos</option>${opts.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const mais = S.ui.anMais || {};
  const html = head + `
    <div class="gutter section" style="display:grid;gap:12px">
      <div class="month-nav"><button class="cal-nav" data-act="projAno" data-ano="${ano - 1}" aria-label="Ano anterior">${ICON.left}</button><strong>Projeção ${ano}</strong><button class="cal-nav" data-act="projAno" data-ano="${ano + 1}" ${ano >= +today().slice(0, 4) + 1 ? 'disabled' : ''} aria-label="Próximo ano">${ICON.right}</button></div>
      <div class="filtros3">${sel('rTipo', 'Tipo de loja', S.ui.rTipo || '', Array.from(tipos).sort().map(x => [x, x]))}${sel('rSeg', 'Segmento', S.ui.rSeg || '', Array.from(segs).sort().map(x => [x, x]))}${sel('rLoja', 'Loja', S.ui.rLoja || '', lojasOpt.sort((x, y) => x[1].localeCompare(y[1], 'pt-BR')))}</div>
      <div class="kpis">
        <div class="kpi wide"><span class="l">Vendas projetadas ${ano}</span><span class="v num">${money(tp)}</span>${deltaTag(variacao(tp, tb), 'sobre ' + P.y0)}</div>
        <div class="kpi"><span class="l">Base ${P.y0}</span><span class="v num">${moneyShort(tb)}</span><span class="d muted">${mesesEst.length ? mesesEst.join(', ') + ' estimados' : 'realizado'}</span></div>
        <div class="kpi"><span class="l">Lojas na projeção</span><span class="v num">${P.lojas.length}</span><span class="d muted">com venda nos últimos 2 meses</span></div>
      </div>
      <div class="muted" style="font-size:12.5px">Como é calculado: para cada loja, as vendas de ${P.y0} no Com21 (realizado até ${esc(mesNome(P.ultimoCompleto).toLowerCase())}); os meses que faltam usam o mesmo mês de ${P.y0 - 1} corrigido pelo crescimento da loja em ${P.y0}. Sobre essa base entra o crescimento previsto: o da loja, se o master definiu; senão o do segmento, o do tipo de loja ou o geral (${Pm.geral != null ? fmtPP(Pm.geral) : 'padrão: IPCA de 12 meses, ' + fmtPP(premissaPadrao())}).</div>
      ${isMaster() ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn" data-act="premissas">${ICON.edit}Premissas</button><button class="btn" data-act="projExcel" data-ano="${ano}">${ICON.sync}Baixar Excel</button></div>` : ''}
    </div>
    <div class="gutter section"><h3 class="h2">Por mês</h3>
      <div class="card chart"><div class="tip num" id="tipPar"><span style="display:inline-block;width:10px;height:10px;background:var(--brand);border-radius:2px"></span> ${ano} projetado &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--line);border-radius:2px"></span> ${P.y0}. Toque num mês.</div>${pairChart(serie)}</div></div>
    <div class="section"><h3 class="h2 gutter">Por loja <span>${P.lojas.length}</span></h3>
      <div class="list">${P.lojas.slice(0, mais.proj ? 999 : 15).map(l => `<${isMaster() ? `button data-act="premissaLoja" data-c="${esc(l.c)}"` : 'div'} class="row" style="grid-template-columns:1fr auto"><div><div class="t">${esc(l.nome)}</div><div class="s">${P.y0}: ${moneyShort(l.tb)} · ${fmtPP(l.g).replace(/^(?!-)/, '+')} (${origemTxt(l.origem)})</div></div><div class="v num">${moneyShort(l.tp)}</div></${isMaster() ? 'button' : 'div'}>`).join('')}
      ${P.lojas.length > 15 ? `<button class="more" data-act="anMais" data-k="proj">${mais.proj ? 'Mostrar menos' : 'Ver todas as ' + P.lojas.length + ' lojas'}</button>` : ''}</div></div>
  </div></main>
  ${navbar('painel')}`;
  return { html, mount() { $$('[data-bar="par"]').forEach(b => b.addEventListener('click', () => { $$('[data-bar="par"]').forEach(x => x.setAttribute('opacity', x === b ? '1' : '.55')); $('#tipPar').textContent = `${MESES[+b.dataset.key - 1]}: ${money(+b.dataset.value)} em ${ano} · ${money(+b.dataset.extra)} em ${P.y0} (${pctTxt(variacao(+b.dataset.value, +b.dataset.extra))})`; })); } };
};
VIEWS.premissas = (p) => {
  if (!isMaster()) return VIEWS.painel();
  const Pm = (S.anal && S.anal.proj) || {};
  const segs = new Set(), tipos = new Set();
  Object.keys((S.anal && S.anal.contratos) || {}).forEach(c => { const a = attrContrato(c); segs.add(a.seg); tipos.add(a.tipo); });
  const campo = (k, rot, ph) => `<div class="field" style="margin:0"><label for="pm_${esc(k)}" style="font-size:13.5px">${esc(rot)}</label><input class="input num" id="pm_${esc(k)}" data-pm="${esc(k)}" inputmode="decimal" placeholder="${esc(ph)}" value="${Pm[k] == null ? '' : String(Pm[k]).replace('.', ',')}"></div>`;
  const lojasDef = Object.keys(Pm).filter(k => k.startsWith('c:'));
  const so = p && p.c ? 'c:' + p.c : '';
  const html = `${topbar({ title: so ? 'Crescimento da loja' : 'Premissas da projeção', backBtn: true })}
  <main class="form-main"><div class="wrap gutter" style="display:grid;gap:14px;padding-top:14px">
    <div class="muted" style="font-size:13.5px">Crescimento previsto das vendas sobre o ano anterior, em %. Vale o mais específico: loja, depois segmento, depois tipo de loja, depois o geral. Em branco = usa o próximo nível.</div>
    ${so ? campo(so, nomeContrato(p.c), 'em branco: usa ' + (crescimentoDe(p.c).origem === so ? 'o padrão' : fmtPP(crescimentoDe(p.c).g))) : `
    ${campo('geral', 'Geral (todas as lojas)', 'padrão: IPCA 12 meses, ' + fmtPP(premissaPadrao()))}
    <h3 class="h2" style="margin:6px 0 0">Por tipo de loja</h3>${Array.from(tipos).sort().map(t => campo('tipo:' + t, t, 'usa o geral')).join('')}
    <h3 class="h2" style="margin:6px 0 0">Por segmento</h3>${Array.from(segs).sort().map(t => campo('seg:' + t, t, 'usa o tipo ou o geral')).join('')}
    ${lojasDef.length ? `<h3 class="h2" style="margin:6px 0 0">Definidos por loja</h3>${lojasDef.map(k => campo(k, nomeContrato(k.slice(2)), '')).join('')}` : ''}
    <div class="muted" style="font-size:12.5px">Para uma loja específica, toque nela na lista da projeção.</div>`}
    <div id="pmErr"></div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="savePremissas">${ICON.check}Salvar</button></div>`;
  return { html, form: true };
};
/* ano que a projeção mostra: o próximo, a partir de julho */
function anoProjecao() { return S.ui.projAno || (+today().slice(0, 4) + (+today().slice(5, 7) >= 7 ? 1 : 0)); }
function cardProjLoja(c) {
  const A = S.anal; if (!A || !c || !Object.keys(A.mensal || {}).length) return '';
  const ano = anoProjecao(); const P = projecao(ano, c); const l = P.lojas[0];
  if (!l) return `<div class="gutter section"><div class="card" style="padding:12px 14px;display:grid;gap:4px"><b>Vendas projetadas ${ano}</b><span class="muted" style="font-size:13px">Sem vendas no Com21 nos últimos 2 meses: a loja fica fora da projeção.</span></div></div>`;
  const serie = l.proj.map((v, i) => ({ key: String(i + 1), label: MESES[i].slice(0, 3), a: v, b: l.base[i] }));
  const est = l.estimado.map((e, i) => e ? MESES[i].slice(0, 3) : '').filter(Boolean);
  const origem = l.origem === 'padrao' ? 'inflação (padrão)' : l.origem === 'geral' ? 'premissa geral' : l.origem.startsWith('seg:') ? 'premissa do segmento' : l.origem.startsWith('tipo:') ? 'premissa do tipo de loja' : 'definido para a loja';
  return `<div class="gutter section"><div class="card" style="padding:14px;display:grid;gap:8px">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b>Vendas projetadas ${ano}</b><span class="muted" style="font-size:12px">crescimento ${fmtPP(l.g)} · ${esc(origem)}</span></div>
    <div><div class="num" style="font-size:22px;font-weight:800">${money(l.tp)}</div><div style="font-size:13px">${deltaTag(variacao(l.tp, l.tb), 'sobre ' + P.y0)}</div></div>
    <div class="muted" style="font-size:12.5px">${P.y0}: ${money(l.tb)}${est.length ? ' (realizado até ' + esc(mesNome(P.ultimoCompleto).toLowerCase()) + '; ' + est.join(', ') + ' estimados)' : ''} · média de ${moneyShort(l.tp / 12)} por mês em ${ano}</div>
    <div class="chart" style="padding:0">${pairChart(serie)}</div>
    <div class="muted" style="font-size:12px"><span style="display:inline-block;width:10px;height:10px;background:var(--brand);border-radius:2px"></span> ${ano} projetado &nbsp; <span style="display:inline-block;width:10px;height:10px;background:var(--line);border-radius:2px"></span> ${P.y0}</div>
    ${isMaster() ? `<button class="btn" data-act="premissaLoja" data-c="${esc(c)}">${ICON.edit}Alterar o crescimento da loja</button>` : ''}
  </div></div>`;
}
async function savePremissas() {
  if (!DEMO && !navigator.onLine) { $('#pmErr').innerHTML = '<div class="alert bad">Precisa de internet.</div>'; return; }
  const Pm = (S.anal && S.anal.proj) || {}; const mud = {}; let erro = '';
  $$('[data-pm]').forEach(i => {
    const v = i.value.trim().replace(',', '.'); const k = i.dataset.pm;
    if (v && !/^-?\d+(\.\d+)?$/.test(v)) erro = 'Use apenas números (ex.: 5 ou -2,5).';
    const novo = v === '' ? null : +v;
    if ((Pm[k] == null ? null : Pm[k]) !== novo) mud[k] = novo;
  });
  if (erro) { $('#pmErr').innerHTML = `<div class="alert bad">${esc(erro)}</div>`; return; }
  if (!Object.keys(mud).length) return back();
  const btn = $('[data-act="savePremissas"]'); btn.disabled = true;
  try { const r = await api('salvarProjecao', { premissas: mud }); S.anal.proj = r.proj; KV.set('anal', { r: S.anal, at: S.analAt }); toast('Premissas salvas.'); back(); }
  catch (e) { $('#pmErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; }
}
async function projExcel(ano) {
  try {
    await carregarXLSX();
    const X = window.XLSX; const P = projecao(ano);
    const cab = ['Loja', 'Contrato', 'Tipo', 'Segmento', 'Crescimento %', 'Origem', 'Total ' + P.y0, 'Total ' + ano].concat(MESES.map(m => m.slice(0, 3) + '/' + ano));
    const rows = P.lojas.map(l => { const a = attrContrato(l.c); return [l.nome, l.c, a.tipo, a.seg, l.g, l.origem, Math.round(l.tb * 100) / 100, Math.round(l.tp * 100) / 100].concat(l.proj.map(v => Math.round(v * 100) / 100)); });
    const ws = X.utils.aoa_to_sheet([cab].concat(rows));
    const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Projeção ' + ano);
    X.writeFile(wb, `Vendas projetadas ${ano}.xlsx`);
  } catch (e) { toast(e.message); }
}

/* ---------- Aluguéis: o que cada loja paga, custo de ocupação e ponto de equilíbrio ---------- */
const addDays = (k, n) => { const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10) + n); return ymdOf(d); };
const diasDesde = k => k ? Math.round((new Date(today() + 'T12:00:00') - new Date(k.slice(0, 10) + 'T12:00:00')) / 864e5) : null;
function fontesHtml() {
  const f = (S.anal && S.anal.fontes) || {}; const lim = (S.anal && S.anal.avisoDias) || 10;
  const it = [['Vendas (Com21)', f.com21], ['Fluxo', f.fluxo], ['Faturamento importado', f.fatImport]];
  const txt = it.map(([n, d]) => `${n}${n.startsWith('Fat') ? ' em ' : ' até '}<b>${d ? dBR(String(d).slice(0, 10)) : 'sem dados'}</b>`).join(' · ');
  const velhos = it.filter(([, d]) => d && diasDesde(String(d)) > lim).map(([n, d]) => `${n.replace(' importado', '')} (${diasDesde(String(d))} dias)`);
  return `<div class="muted" style="font-size:12px">Dados: ${txt}.</div>${isMaster() && velhos.length ? `<div class="alert warn no-print" style="font-size:13px">Sem importação há mais de ${lim} dias: ${esc(velhos.join(', '))}. Importe os relatórios para os sócios verem números atuais.</div>` : ''}`;
}
/* % do contrato sugerido pelo que já foi cobrado: nos meses com aluguel percentual, (mínimo + percentual) ÷ vendas */
function sugerePerc(c) {
  const A = S.anal; const rs = [];
  Object.keys(A.fat || {}).forEach(m => {
    const F = A.fat[m][c]; const v = (((A.mensal || {})[m] || {})[c] || [0])[0];
    if (F && F[7] > 0 && F[6] > 0 && v > 0 && !(A.comp && A.comp.mes === m && A.comp.ate < daysIn(m))) rs.push((F[6] + F[7]) / v * 100);
  });
  if (!rs.length) return null;
  rs.sort((a, b) => a - b); const med = rs[Math.floor(rs.length / 2)];
  const r = Math.round(med * 2) / 2;
  return r >= 1 && r <= 30 ? r : null;
}
function alugueisMes(m) {
  const A = S.anal; const D = com21Mes(m); const F = (A.fat || {})[m] || {}; const P = A.perc || {};
  const out = [];
  Object.keys(F).forEach(c => {
    if (!passaFiltro(c)) return;
    const f = F[c]; const min = f[6] || 0, perc = f[7] || 0, cond = f[3] || 0, fpp = f[4] || 0, boleto = f[0] || 0;
    const outros = Math.max(0, Math.round((boleto - min - perc - cond - fpp) * 100) / 100);
    if (!(boleto > 0)) return;
    const v = D.cur[c] > 0 ? D.cur[c] : null; const pct = P[c] > 0 ? +P[c] : null;
    const pe = pct && min > 0 ? min / (pct / 100) : null;
    const enc = {}; const E = ((A.enc || {})[m] || {})[c] || {};
    Object.keys(E).forEach(i => { const n = (A.encargos || [])[i]; if (n) enc[n.nome] = E[i]; });
    out.push({ c, nome: nomeContrato(c), loja: lojaDoContrato(c), v, min, perc, cond, fpp, outros, boleto, pct, pe, enc,
      cto: v && !D.parcial ? boleto / v * 100 : null,
      ating: pe && v && !D.parcial ? v / pe * 100 : null });
  });
  return { linhas: out, parcial: D.parcial, ate: D.ate };
}
/* encargos do mês (com o total de cada um, do maior para o menor) */
function encargosDoMes(m) {
  const A = S.anal || {}; const tot = {};
  Object.values((A.enc || {})[m] || {}).forEach(o => Object.keys(o).forEach(i => { tot[i] = (tot[i] || 0) + o[i]; }));
  return Object.keys(tot).map(i => Object.assign({ total: tot[i] }, (A.encargos || [])[i])).filter(e => e.nome).sort((a, b) => b.total - a.total);
}
const encSel = () => S.ui.encSel || [];
const somaEnc = x => encSel().reduce((t, n) => t + ((x.enc || {})[n] || 0), 0);
VIEWS.alugueis = () => {
  if (!S.anal && !S.analBusy && !S.analErr) loadAnal();
  const A = S.anal;
  const head = `${topbar({ title: 'Painel', sub: 'Aluguéis e ponto de equilíbrio' })}
  <main><div class="wrap"><div class="gutter" style="padding-top:14px">${painelAbas()}</div>`;
  const ms = A ? Object.keys(A.fat || {}).sort() : [];
  if (!A || !ms.length) return { html: head + semCom21Html(A ? 'Ainda não há faturamento importado.' : 'Carregando…') + `</div></main>${navbar('painel')}` };
  let m = S.ui.rMes || (A.ultima ? A.ultima.slice(0, 7) : ms[ms.length - 1]);
  if (!ms.includes(m)) m = ms[ms.length - 1];
  const tipos = new Set(), segs = new Set(); const lojasOpt = [];
  Object.keys(A.fat[m] || {}).forEach(c => { const a = attrContrato(c); tipos.add(a.tipo); segs.add(a.seg); lojasOpt.push([c, a.nome]); });
  lojasOpt.sort((x, y) => x[1].localeCompare(y[1], 'pt-BR'));
  const sel = (id, rot, val, opts) => `<label class="field" style="gap:4px;margin:0;min-width:0"><span style="font-size:12px;font-weight:700;color:var(--muted)">${rot}</span><select class="input" id="${id}" style="min-height:42px;font-size:14px;padding:6px 10px"><option value="">Todos</option>${opts.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const T = alugueisMes(m); let L = T.linhas;
  // filtro por encargo: mostra só as lojas que pagaram algum dos encargos escolhidos (o CTO continua sendo o do boleto inteiro)
  const EN = encargosDoMes(m); const es = encSel().filter(n => EN.some(e => e.nome === n));
  if (es.length) L = L.filter(x => somaEnc(x) > 0);
  const ord = S.ui.alOrd || 'cto';
  const chave = { cto: x => x.cto == null ? -1 : x.cto, pe: x => x.ating == null ? 1e9 : x.ating, vendas: x => x.v || 0, alug: x => es.length ? somaEnc(x) : x.boleto };
  if (ord === 'nome') L.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  else if (ord === 'pe') L.sort((a, b) => chave.pe(a) - chave.pe(b));
  else L.sort((a, b) => chave[ord](b) - chave[ord](a));
  const s = k => L.reduce((t, x) => t + (x[k] || 0), 0);
  const comV = L.filter(x => x.v && x.boleto > 0);
  const ctoT = !T.parcial && comV.length ? comV.reduce((t, x) => t + x.boleto, 0) / comV.reduce((t, x) => t + x.v, 0) * 100 : null;
  const comPe = L.filter(x => x.ating != null), acima = comPe.filter(x => x.ating >= 100).length;
  const semPct = L.filter(x => x.min > 0 && !x.pct).length;
  const limC = A.ctoLimite || 12; const mais = S.ui.anMais || {};
  const cel = (r, v) => `<div><span>${r}</span>${v ? moneyShort(v) : '—'}</div>`;
  const linha = x => {
    const tag = isMaster() ? `button data-act="percEditar" data-c="${esc(x.c)}"` : 'div';
    const peTxt = x.pe ? `Ponto de equilíbrio <b>${money(x.pe)}</b> (${fmtPP(x.pct)} das vendas)` : x.min > 0 ? `<span class="muted">Sem % de aluguel definido${isMaster() ? ' · toque para informar' : ''}</span>` : '<span class="muted">Sem aluguel mínimo no mês</span>';
    const st = x.ating == null ? '' : '<br>' + avisoPE(x.v, x.pe);
    return `<${tag} class="alug"><div class="alug-h"><div class="t">${esc(x.nome)}</div><div class="num ${x.cto != null && x.cto > limC ? 'bad' : ''}">${x.cto == null ? '' : 'CTO ' + fmtPP(x.cto)}</div></div>
      <div class="alug-g num">${cel('Aluguel mínimo', x.min)}${cel('Aluguel percentual', x.perc)}${cel('Condomínio', x.cond)}${cel('Fundo de promoção', x.fpp)}</div>
      <div class="alug-s">Boleto <b>${money(x.boleto)}</b>${x.outros > 0 ? ` <span class="muted">(inclui ${money(x.outros)} de outras cobranças)</span>` : ''} · vendas ${x.v ? '<b>' + money(x.v) + '</b>' + (T.parcial ? ' (até o dia ' + T.ate + ')' : '') : '<span class="muted">sem Com21</span>'}</div>
      ${es.length ? `<div class="alug-enc">${es.filter(n => (x.enc || {})[n]).map(n => `<span>${esc(n)} <b class="num">${money(x.enc[n])}</b></span>`).join('')}${es.length > 1 ? `<span class="tot">Escolhidos <b class="num">${money(somaEnc(x))}</b></span>` : ''}</div>` : ''}
      <div class="alug-s">${peTxt} ${st}</div></${tag.split(' ')[0]}>`;
  };
  const grupos = ['Empreendedor', 'Condomínio', 'Fundo de promoção', 'Outros'];
  const encHtml = !EN.length ? '' : `<details class="card no-print enc-box" ${S.ui.encAberto || es.length ? 'open' : ''}>
      <summary data-act="encAbrir"><b>Filtrar por encargo</b> <span class="muted">${es.length ? es.length + ' escolhido' + (es.length > 1 ? 's' : '') + ': ' + esc(es.join(', ')) : 'todos'}</span></summary>
      ${grupos.map(g => { const it = EN.filter(e => e.grupo === g); return it.length ? `<div class="enc-g"><span class="muted">${g}</span><div class="chips" style="padding:0">${it.map(e => `<button class="chip" aria-pressed="${es.includes(e.nome)}" data-act="encTog" data-n="${esc(e.nome)}">${esc(e.nome)} <span class="muted num">${moneyShort(e.total)}</span></button>`).join('')}</div></div>` : ''; }).join('')}
      ${es.length ? `<button class="btn" data-act="encLimpar" style="min-height:36px;justify-self:start">${ICON.x}Ver todos os encargos</button>` : ''}
    </details>`;
  const html = head + `
    <div class="gutter section" style="display:grid;gap:12px">
      <div class="month-nav">
        <button class="cal-nav" data-act="rMes" data-mes="${addMonth(m, -1)}" ${m <= ms[0] ? 'disabled' : ''} aria-label="Mês anterior">${ICON.left}</button>
        <strong>${esc(mesNome(m))}</strong>
        <button class="cal-nav" data-act="rMes" data-mes="${addMonth(m, 1)}" ${m >= ms[ms.length - 1] ? 'disabled' : ''} aria-label="Próximo mês">${ICON.right}</button>
      </div>
      <div class="filtros3">${sel('rTipo', 'Tipo de loja', S.ui.rTipo || '', Array.from(tipos).sort().map(x => [x, x]))}${sel('rSeg', 'Segmento', S.ui.rSeg || '', Array.from(segs).sort().map(x => [x, x]))}${sel('rLoja', 'Loja', S.ui.rLoja || '', lojasOpt)}</div>
      ${filtroAtivo() ? `<button class="btn" data-act="rLimpar" style="justify-self:start;min-height:36px;padding:6px 12px;font-size:13px">${ICON.x}Limpar filtros</button>` : ''}
      ${encHtml}
      <div class="kpis">
        ${es.length ? `<div class="kpi" style="grid-column:1 / -1;border-color:var(--brand)"><span class="l">${esc(es.length > 2 ? es.length + ' encargos escolhidos' : es.join(' + '))}</span><span class="v num">${money(L.reduce((t, x) => t + somaEnc(x), 0))}</span><span class="d muted">${L.length} loja${L.length > 1 ? 's' : ''} pagaram em ${esc(mesNome(m).toLowerCase())}</span></div>` : ''}
        <div class="kpi"><span class="l">Aluguel mínimo</span><span class="v num">${moneyShort(s('min'))}</span></div>
        <div class="kpi"><span class="l">Aluguel percentual</span><span class="v num">${moneyShort(s('perc'))}</span><span class="d muted">${L.filter(x => x.perc > 0).length} lojas pagaram</span></div>
        <div class="kpi"><span class="l">Condomínio</span><span class="v num">${moneyShort(s('cond'))}</span></div>
        <div class="kpi"><span class="l">Fundo de promoção</span><span class="v num">${moneyShort(s('fpp'))}</span>${s('outros') > 0 ? `<span class="d muted">outras cobranças ${moneyShort(s('outros'))}</span>` : ''}</div>
        <div class="kpi"><span class="l">Custo de ocupação</span><span class="v num">${fmtPP(ctoT)}</span><span class="d muted">${T.parcial ? 'aparece com o mês fechado' : 'boleto ÷ vendas · limite ' + fmtPP(limC)}</span></div>
        <div class="kpi"><span class="l">Acima do ponto de equilíbrio</span><span class="v num">${comPe.length ? acima + ' de ' + comPe.length : '—'}</span><span class="d muted">${T.parcial ? 'aparece com o mês fechado' : semPct ? semPct + ' loja' + (semPct > 1 ? 's' : '') + ' sem % definido' : 'lojas com % definido'}</span></div>
      </div>
      <div class="muted" style="font-size:12.5px">Ponto de equilíbrio = aluguel mínimo ÷ % do contrato: é quanto a loja precisa vender para o aluguel percentual passar do mínimo. Custo de ocupação (CTO) = boleto inteiro da loja (aluguel mínimo, percentual, condomínio, fundo de promoção e outras cobranças) ÷ vendas declaradas no Com21. ${A.fatAte && addMonth(m, 2) > A.fatAte ? 'O aluguel percentual deste mês ainda pode não ter sido faturado. ' : ''}Valores do mês de referência, só cobranças emitidas ou baixadas.</div>
      <div class="no-print" style="display:grid;grid-template-columns:${isMaster() ? '1fr 1fr' : '1fr'};gap:10px">${isMaster() ? `<button class="btn" data-act="percTodos">${ICON.edit}% de cada loja</button>` : ''}<button class="btn" data-act="alugExcel" data-mes="${m}">${ICON.sync}Baixar Excel</button></div>
      <div class="chips no-print" style="padding-block:0">${[['cto', 'Maior custo'], ['pe', 'Mais longe do ponto'], ['vendas', 'Maior venda'], ['alug', es.length ? 'Maior valor do encargo' : 'Maior boleto'], ['nome', 'Nome']].map(([k, t]) => `<button class="chip" aria-pressed="${ord === k}" data-act="alOrd" data-k="${k}">${t}</button>`).join('')}</div>
    </div>
    <div class="section"><h3 class="h2 gutter">Por loja <span>${L.length}</span></h3>
      <div class="list">${L.slice(0, mais.alug ? 999 : 20).map(linha).join('') || '<div class="empty">Nenhuma loja com cobrança neste mês.</div>'}
      ${L.length > 20 ? `<button class="more no-print" data-act="anMais" data-k="alug">${mais.alug ? 'Mostrar menos' : 'Ver todas as ' + L.length + ' lojas'}</button>` : ''}</div></div>
  </div></main>
  ${navbar('painel')}`;
  return { html };
};
async function alugExcel(m) {
  try {
    await carregarXLSX();
    const X = window.XLSX; const T = alugueisMes(m); const r2 = v => v == null ? '' : Math.round(v * 100) / 100;
    const cab = ['Loja', 'Contrato', 'Tipo', 'Segmento', 'Vendas (Com21)', 'Aluguel mínimo', 'Aluguel percentual', 'Condomínio', 'Fundo de promoção', 'Outras cobranças', 'Boleto inteiro', 'CTO % (boleto ÷ vendas)', '% do contrato', 'Ponto de equilíbrio', '% do ponto atingido', 'Situação', 'Diferença para o ponto (R$)', 'Diferença para o ponto (%)'];
    const rows = T.linhas.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map(x => { const a = attrContrato(x.c); return [x.nome, x.c, a.tipo, a.seg, r2(x.v), r2(x.min), r2(x.perc), r2(x.cond), r2(x.fpp), r2(x.outros), r2(x.boleto), r2(x.cto), x.pct == null ? '' : x.pct, r2(x.pe), r2(x.ating), x.ating == null ? '' : x.ating >= 100 ? 'Passou o ponto' : 'Faltou para o ponto', x.ating == null ? '' : r2(x.v - x.pe), x.ating == null ? '' : r2(x.ating - 100)]; });
    const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([cab].concat(rows)), mesNome(m));
    // segunda aba: cada loja × cada encargo do mês
    const EN = encargosDoMes(m).map(e => e.nome);
    if (EN.length) X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['Loja', 'Contrato'].concat(EN, ['Boleto inteiro'])].concat(T.linhas.map(x => [x.nome, x.c].concat(EN.map(n => r2((x.enc || {})[n] || 0)), [r2(x.boleto)])))), 'Por encargo');
    X.writeFile(wb, `Alugueis ${mesNome(m).replace('ç', 'c')}.xlsx`);
  } catch (e) { toast(e.message); }
}
/* % de aluguel percentual de cada contrato (só o master) */
VIEWS.percentuais = (p) => {
  if (!isMaster() || !S.anal) return VIEWS.painel();
  const A = S.anal; const P = A.perc || {};
  let cs;
  if (p && p.c) cs = [p.c];
  else {
    const rec = Object.keys(A.fat || {}).sort().slice(-3); const set = new Set(Object.keys(P));
    rec.forEach(m => Object.keys(A.fat[m]).forEach(c => { if (A.fat[m][c][6] > 0) set.add(c); }));
    cs = Array.from(set).sort((a, b) => nomeContrato(a).localeCompare(nomeContrato(b), 'pt-BR'));
  }
  const campo = c => { const sg = P[c] == null ? sugerePerc(c) : null;
    return `<div class="field" style="margin:0"><label for="pc_${esc(c)}" style="font-size:13.5px">${esc(nomeContrato(c))} <span class="muted" style="font-weight:500">· contrato ${esc(c)}</span></label><input class="input num" id="pc_${esc(c)}" data-pc="${esc(c)}" ${sg ? `data-sug="${sg}"` : ''} inputmode="decimal" placeholder="${sg ? 'sugestão: ' + String(sg).replace('.', ',') + '%' : 'ex.: 6'}" value="${P[c] == null ? '' : String(P[c]).replace('.', ',')}"></div>`; };
  const temSug = cs.some(c => P[c] == null && sugerePerc(c));
  const html = `${topbar({ title: p && p.c ? '% de aluguel da loja' : '% de aluguel de cada loja', backBtn: true })}
  <main class="form-main"><div class="wrap gutter" style="display:grid;gap:14px;padding-top:14px">
    <div class="muted" style="font-size:13.5px">Informe o % sobre as vendas previsto no contrato (ex.: 6). Com ele o app calcula o ponto de equilíbrio: aluguel mínimo ÷ %. Em branco = a loja fica sem ponto de equilíbrio. A sugestão aparece quando a loja já pagou aluguel percentual: (mínimo + percentual) ÷ vendas daquele mês.</div>
    ${temSug ? `<button class="btn" data-act="percSug">${ICON.check}Preencher os vazios com a sugestão</button>` : ''}
    ${cs.map(campo).join('')}
    <div id="pcErr"></div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="savePerc">${ICON.check}Salvar</button></div>`;
  return { html, form: true };
};
async function savePercentuais() {
  if (!DEMO && !navigator.onLine) { $('#pcErr').innerHTML = '<div class="alert bad">Precisa de internet.</div>'; return; }
  const P = (S.anal && S.anal.perc) || {}; const mud = {}; let erro = '';
  $$('[data-pc]').forEach(i => {
    const v = i.value.trim().replace('%', '').replace(',', '.'); const k = i.dataset.pc;
    if (v && (!/^\d+(\.\d+)?$/.test(v) || !(+v > 0) || +v > 50)) erro = 'O % deve ser um número entre 0 e 50 (ex.: 6 ou 7,5).';
    const novo = v === '' ? null : +v;
    if ((P[k] == null ? null : +P[k]) !== novo) mud[k] = novo;
  });
  if (erro) { $('#pcErr').innerHTML = `<div class="alert bad">${esc(erro)}</div>`; return; }
  if (!Object.keys(mud).length) return back();
  const btn = $('[data-act="savePerc"]'); btn.disabled = true;
  try { const r = await api('salvarPercentuais', { valores: mud }); S.anal.perc = r.perc; KV.set('anal', { r: S.anal, at: S.analAt }); toast('Percentuais salvos.'); back(); }
  catch (e) { $('#pcErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; }
}
/* ---------- editor da planta (master) ---------- */
function ferramentasPlanta(piso) {
  const t = S.ui.mapaTool || '';
  const ret = espacosDoPiso(piso, true).filter(e => e.retirado);
  return `<div class="seg" style="font-size:13px">${[['', 'Escolher loja'], ['draw', 'Desenhar'], ['move', 'Mover / tamanho']].map(([k, l]) => `<button data-act="mapaTool" data-t="${k}" aria-pressed="${t === k}">${l}</button>`).join('')}</div>
    ${ret.length ? `<details class="card" style="padding:10px 14px"><summary style="font-weight:700;cursor:pointer">Espaços retirados do ${esc(piso)} (${ret.length})</summary>
      <div style="display:grid;gap:6px;margin-top:8px">${ret.map(e => { const r = resolverEspaco(e); return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13.5px"><span>${esc(e.id)} · ${esc(r.nome)}${e.extra ? ' <span class="muted">(desenhado)</span>' : ''}</span><button class="btn" style="min-height:34px;padding:4px 12px" data-act="mapaDevolver" data-id="${esc(e.id)}">Devolver</button></div>`; }).join('')}</div></details>` : ''}`;
}
function pontoSvg(svg, ev) { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
function ladoQuiosque(piso) { const F = (window.MAPA_PLANTA || {})[piso]; return Math.round(Math.max(18, Math.min(F.vb[2], F.vb[3]) * 0.035)); }
/* desenhar (arrastar = retângulo; toque = quiosque quadrado) e mover/redimensionar os espaços desenhados */
function ligarEditorPlanta() {
  const svg = $('svg.planta'); if (!svg) return;
  const piso = svg.dataset.piso; const tool = S.ui.mapaTool;
  const NS = 'http://www.w3.org/2000/svg';
  let st = null;
  svg.addEventListener('pointerdown', ev => {
    if (ev.button > 0) return;
    const p0 = pontoSvg(svg, ev);
    if (tool === 'draw') {
      const r = document.createElementNS(NS, 'rect'); r.setAttribute('class', 'hm-rasc'); svg.appendChild(r);
      st = { p0, r };
    } else if (tool === 'move') {
      const al = ev.target.closest('[data-alca]'), g = ev.target.closest('[data-esp][data-extra]');
      const id = al ? al.dataset.alca : g ? g.dataset.esp : null; if (!id) return;
      const x = ((S.data && S.data.mapaExtra) || []).find(e => e.id === id); if (!x) return;
      st = { p0, id, modo: al ? 'tam' : 'mover', orig: { x: x.x, y: x.y, w: x.w || x.lado, h: x.h || x.lado }, path: svg.querySelector(`[data-esp="${id}"] path`), alca: svg.querySelector(`[data-alca="${id}"]`) };
    } else return;
    svg.setPointerCapture(ev.pointerId); ev.preventDefault();
  });
  svg.addEventListener('pointermove', ev => {
    if (!st) return;
    const p = pontoSvg(svg, ev);
    if (tool === 'draw') {
      const x = Math.min(st.p0.x, p.x), y = Math.min(st.p0.y, p.y);
      st.r.setAttribute('x', x); st.r.setAttribute('y', y); st.r.setAttribute('width', Math.abs(p.x - st.p0.x)); st.r.setAttribute('height', Math.abs(p.y - st.p0.y));
      st.fim = p;
    } else {
      const o = st.orig, dx = p.x - st.p0.x, dy = p.y - st.p0.y;
      const n = st.modo === 'mover' ? { x: o.x + dx, y: o.y + dy, w: o.w, h: o.h }
        : (() => { const w = Math.max(10, o.w + dx), h = Math.max(10, o.h + dy); return { x: o.x - o.w / 2 + w / 2, y: o.y - o.h / 2 + h / 2, w, h }; })();
      st.novo = n; st.moveu = st.moveu || Math.abs(dx) + Math.abs(dy) > 2;
      if (st.path) st.path.setAttribute('d', `M${n.x - n.w / 2} ${n.y - n.h / 2}h${n.w}v${n.h}h${-n.w}z`);
      if (st.alca) { st.alca.setAttribute('cx', n.x + n.w / 2); st.alca.setAttribute('cy', n.y + n.h / 2); }
    }
  });
  const fim = async ev => {
    if (!st) return; const s0 = st; st = null;
    if (tool === 'draw') {
      s0.r.remove();
      const p = s0.fim || s0.p0; const w = Math.abs(p.x - s0.p0.x), h = Math.abs(p.y - s0.p0.y);
      if (w < 8 && h < 8) { const l = ladoQuiosque(piso); return criarEspaco(piso, s0.p0.x, s0.p0.y, l, l); }
      if (w < 10 || h < 10) return toast('Espaço muito fino: arraste um pouco mais.');
      return criarEspaco(piso, Math.min(s0.p0.x, p.x) + w / 2, Math.min(s0.p0.y, p.y) + h / 2, w, h);
    }
    if (!s0.moveu || !s0.novo) return;
    const n = s0.novo;
    try {
      const r = await api('moverEspacoExtra', { espaco: { id: s0.id, x: Math.round(n.x), y: Math.round(n.y), w: Math.round(n.w), h: Math.round(n.h) } });
      S.data.mapaExtra = r.mapaExtra; S.ver++; persist();
    } catch (e) { toast(e.message); }
    refresh();
  };
  svg.addEventListener('pointerup', fim);
  svg.addEventListener('pointercancel', () => { if (st && st.r) st.r.remove(); st = null; refresh(); });
}
async function criarEspaco(piso, x, y, w, h) {
  if (!DEMO && !navigator.onLine) return toast('Desenhar na planta precisa de internet.');
  try {
    const lado = ladoQuiosque(piso);
    const r = await api('salvarEspacoExtra', { espaco: { piso, x: Math.round(x), y: Math.round(y), lado, w: Math.round(w), h: Math.round(h) } });
    S.data.mapaExtra = r.mapaExtra; S.ver++; await persist();
    toast('Espaço criado. Escolha a loja.');
    go('mapaEspaco', { id: r.id });
  } catch (e) { toast(e.message); refresh(); }
}
async function ocultarEspaco(id, oculto) {
  if (!DEMO && !navigator.onLine) return toast('Precisa de internet.');
  try {
    const r = await api('ocultarEspaco', { id, oculto });
    S.data.mapaExtra = r.mapaExtra; S.ver++; await persist();
    toast(oculto ? 'Espaço tirado do mapa.' : 'Espaço devolvido ao mapa.');
    if (oculto) { S.ui.mapaSel = ''; back(); } else refresh();
  } catch (e) { toast(e.message); }
}
/* quiosques desenhados pelo master */
async function criarQuiosque(ev, svg) {
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const q = pt.matrixTransform(svg.getScreenCTM().inverse());
  const piso = S.ui.mapaPiso || 'L1'; const F = (window.MAPA_PLANTA || {})[piso];
  const lado = Math.round(Math.max(18, Math.min(F.vb[2], F.vb[3]) * 0.035));
  S.ui.mapaAdd = false;
  try {
    const r = await api('salvarEspacoExtra', { espaco: { piso, x: Math.round(q.x), y: Math.round(q.y), lado } });
    S.data.mapaExtra = r.mapaExtra; S.ver++; await persist();
    toast('Quiosque criado. Escolha a loja.');
    go('mapaEspaco', { id: r.id });
  } catch (e) { toast(e.message); refresh(); }
}
async function removerQuiosque(id) {
  try {
    const r = await api('removerEspacoExtra', { id });
    S.data.mapaExtra = r.mapaExtra; if (r.mapa) S.data.mapa = r.mapa;
    S.ver++; await persist(); toast('Quiosque apagado.'); back();
  } catch (e) { toast(e.message); }
}

/* ---------- Conta / sincronização ---------- */
VIEWS.mais = () => {
  const errs = S.queue.filter(q => q.error);
  const qdesc = q => {
    if (q.type === 'venda') { const l = lojaById(q.venda.Loja); return `Venda · ${l ? l.NomeFantasia : ''} · ${dBR(q.venda.Data)} · ${money(q.venda.Vendas)}`; }
    if (q.type === 'motivo') { const l = lojaById(q.motivo.loja); return `Motivo · ${l ? l.NomeFantasia : ''}`; }
    if (q.type === 'loja') return `Cadastro · ${q.loja.NomeFantasia}`;
    if (q.type === 'cnpj') { const l = lojaById(q.id); return `CNPJ · ${l ? l.NomeFantasia : ''} · ${cnpjFmt(q.cnpj)}`; }
    if (q.type === 'solic') return `Solicitação de ${q.solic.Tipo === 'Exclusão' ? 'exclusão' : 'alteração'}`;
    return 'Exclusão de lançamento';
  };
  const html = `
  ${topbar({ title: 'Conta' })}
  <main><div class="wrap">
    <div class="gutter section">
      <div class="card" style="padding:16px;display:flex;gap:14px;align-items:center">
        <span id="minhaFotoPrev">${audAvatar(S.user.id, 52)}</span>
        <div style="min-width:0;flex:1"><div style="font-weight:800;font-size:17px">${esc(S.user.nome)}</div><div class="muted" style="font-size:13px">${isMaster() ? 'Master — pode alterar todas as informações' : isConsulta() ? 'Consulta — vê painéis, análises e o mapa' : 'Auditor(a) — lança vendas e solicita alterações'}</div></div>
        <button class="btn" data-act="logout">Sair</button>
      </div>
      ${S.confirmLogout && (S.queue.length || (!DEMO && !navigator.onLine)) ? `<div class="alert warn" style="margin-top:10px"><div>${S.queue.length ? `<b>Você tem ${contaVendas(S.queue)} sem enviar.</b> Conecte à internet antes de sair. Se sair assim mesmo, nada se perde: fica guardado neste aparelho até você entrar de novo aqui.` : ''}${!DEMO && !navigator.onLine ? `${S.queue.length ? '<br>' : ''}<b>Sem internet ninguém consegue entrar.</b> Se sair agora, o app só volta a funcionar neste aparelho quando houver sinal.` : ''}</div>
        <div style="display:flex;gap:14px;flex-wrap:wrap">${S.queue.length ? '<button data-act="syncNow">Enviar agora</button>' : ''}<button data-act="logoutJa">Sair assim mesmo</button><button data-act="logoutNao">Ficar</button></div></div>` : ''}
      ${S.filaOutros.length ? `<div style="margin-top:10px;display:grid;gap:8px">${avisoFilaOutros()}</div>` : ''}
      <div style="display:grid;grid-template-columns:${minhaFoto() ? '1fr 1fr' : '1fr'};gap:10px;margin-top:10px">
        <label class="btn" style="position:relative;overflow:hidden">${ICON.user}${minhaFoto() ? 'Trocar minha foto' : 'Adicionar minha foto'}<input type="file" id="minhaFoto" accept="image/*" style="position:absolute;inset:0;opacity:0"></label>
        ${minhaFoto() ? `<button class="btn" data-act="minhaFotoRemover">${ICON.x}Remover foto</button>` : ''}
      </div>
      <div class="hint muted" style="font-size:12.5px;margin-top:6px">A foto aparece na tela de entrada e no topo do app. No celular dá para tirar na hora ou escolher da galeria.</div>
    </div>
    <div class="gutter section">
      <h3 class="h2">Sincronização</h3>
      <div class="card" style="padding:16px;display:grid;gap:12px">
        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <div><div style="font-weight:700">${S.syncing ? 'Sincronizando…' : S.queue.length ? S.queue.length + ' alteração(ões) aguardando envio' : 'Tudo enviado para a planilha'}</div>
          <div class="muted" style="font-size:13px">${S.lastSync ? 'Última atualização: ' + new Date(S.lastSync).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Ainda não sincronizado'}${S.syncErr ? ' · ' + esc(S.syncErr) : ''}</div></div>
          <button class="btn primary" data-act="syncNow" ${S.syncing ? 'disabled' : ''}>${ICON.sync}Sincronizar</button>
        </div>
        ${S.queue.length ? `<div class="list" style="border-radius:10px;border:1px solid var(--line)">${S.queue.map(q => `<div class="row" style="grid-template-columns:1fr auto"><div><div class="t" style="white-space:normal;font-size:14px">${esc(qdesc(q))}</div>${q.error ? `<div class="s" style="color:var(--bad);white-space:normal">${esc(q.error)}</div>` : '<div class="s">Na fila</div>'}</div>${q.error ? `<div style="display:grid;gap:6px"><button class="quick" data-act="retry" data-qid="${q.qid}">Tentar</button><button class="quick" style="color:var(--bad)" data-act="descartar" data-qid="${q.qid}">Descartar</button></div>` : ''}</div>`).join('')}</div>` : ''}
        ${errs.length ? '<div class="alert bad">Alguns itens foram recusados pela planilha. Corrija ou descarte.</div>' : ''}
      </div>
    </div>
    ${isMaster() ? `<div class="gutter section" style="display:grid;gap:10px">
      <h3 class="h2" style="margin:0">Cadastros</h3>
      <button class="btn" style="width:100%" data-act="auditores">${ICON.user}Auditores: nome, senha, foto e perfil</button>
      <button class="btn" style="width:100%" data-act="novaLoja">${ICON.plus}Cadastrar nova loja</button>
      <button class="btn" style="width:100%" data-act="mesclar">${ICON.store}Mesclar lojas repetidas</button>
      <button class="btn" style="width:100%" data-act="numerar">${ICON.edit}Contrato sequencial das eventuais</button>
      <button class="btn" style="width:100%" data-act="recarregarLogos">${ICON.sync}Recarregar logos das lojas</button>
      <button class="btn" style="width:100%" data-act="rotaConfig">${ICON.route}Lojas da rota diária</button>
      <button class="btn" style="width:100%" data-act="regras">${ICON.chart}Regras e pontuação da equipe</button>
      <h3 class="h2" style="margin:8px 0 0">Lojista e mapa</h3>
      <button class="btn" style="width:100%" data-act="importar">${ICON.sync}Importar Com21, fluxo e faturamento</button>
      <button class="btn" style="width:100%" data-act="abrasce">${ICON.chart}Indicadores da Abrasce</button>
      <button class="btn" style="width:100%" data-act="faixas">${ICON.chart}Faixas de cor do mapa e limites</button>
      ${cinemaSeparado().length ? `<button class="btn" style="width:100%" data-act="cinema">${ICON.store}Juntar as ${cinemaSeparado().length} lojas do cinema</button>` : ''}
    </div>` : ''}
    ${S.installEvt ? `<div class="gutter section"><h3 class="h2">Aplicativo</h3><button class="btn primary" style="width:100%" data-act="install">Instalar na tela inicial</button></div>` : ''}
    <div class="gutter section">
      <h3 class="h2">Aparência</h3>
      <div class="seg" role="group" aria-label="Tema">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([k, l]) => `<button data-tema="${k}" aria-pressed="${temaAtual() === k}">${l}</button>`).join('')}</div>
      <div class="hint muted" style="font-size:12.5px;margin-top:8px">Automático segue o tema do celular.</div>
    </div>
    ${!isMaster() ? `<div class="gutter muted" style="font-size:12.5px;padding-block:8px 20px">Versão ${APP_VERSION}</div>` : `<div class="gutter section">
      <h3 class="h2">Servidor</h3>
      <div class="card" style="padding:16px;display:grid;gap:10px">
        ${DEMO ? '<div class="muted">Modo demonstração: os dados ficam só nesta página.</div>' : `
        <div class="field"><label for="cfgUrl">Endereço do App da Web (Apps Script)</label>
        <input class="input" id="cfgUrl" value="${esc(S.apiUrl)}" style="font-size:13px" ${CFG.apiUrl ? 'readonly' : ''}></div>
        ${CFG.apiUrl ? '<div class="hint muted" style="font-size:12.5px">Definido no arquivo config.js.</div>' : '<button class="btn" data-act="saveUrl">Salvar endereço</button>'}`}
        <div class="muted" style="font-size:12.5px">Versão ${APP_VERSION}${S.data && S.data.version ? ' · servidor ' + esc(S.data.version) : ''}</div>
      </div>
    </div>`}
  </div></main>
  ${navbar('mais')}`;
  return { html, mount() { const i = $('#minhaFoto'); if (i) i.addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { salvarMinhaFoto(await resizeImage(f, 320)); } catch (err) { toast('Não foi possível ler a imagem.'); } }); } };
};
function minhaFoto() { const a = audInfo(S.user && S.user.id); return a && a.foto ? a.foto : ''; }
/* foto da própria pessoa: dataUrl para trocar, null para remover */
async function salvarMinhaFoto(dataUrl) {
  if (!DEMO && !navigator.onLine) { toast('Trocar a foto precisa de internet.'); return; }
  $$('#minhaFoto, [data-act="minhaFotoRemover"]').forEach(b => { b.disabled = true; });
  try {
    const r = await api('minhaFoto', dataUrl ? { foto: dataUrl } : { remover: true });
    if (r.foto) { S.fotos[r.foto] = dataUrl; KV.set('fotos', S.fotos); }
    [((S.data && S.data.auditores) || []), S.auditoresLogin || []].forEach(l => l.forEach(a => { if (a.id === S.user.id) a.foto = r.foto; }));
    if (S.data && !S.data.auditores.some(a => a.id === S.user.id)) S.data.auditores.push({ id: S.user.id, nome: S.user.nome, foto: r.foto, perfil: S.user.perfil });

    await persist();
    toast(dataUrl ? 'Foto atualizada.' : 'Foto removida.');
  } catch (e) { toast(e.message); }
  refresh();
}

/* ---------- Login e configuração ---------- */
VIEWS.setup = () => ({
  html: `<main><div class="login gutter">
    <div class="brand-mark"><span class="logo">${SELO('#fff', 4)}</span><h1>Auditoria de Vendas</h1><img class="shop-logo" src="${SHOP_LOGO}" alt="Teresópolis Shopping"><div class="muted">Primeiro acesso neste aparelho</div></div>
    <div class="field"><label for="setUrl">Endereço do App da Web</label>
      <input class="input" id="setUrl" placeholder="https://script.google.com/macros/s/…/exec" style="font-size:14px" value="${esc(S.apiUrl)}">
      <div class="hint">Copie o endereço que o Apps Script mostrou ao publicar (termina em /exec).</div></div>
    <div id="setErr"></div>
    <button class="btn primary" data-act="setupGo" style="min-height:52px">Conectar</button>
  </div></main>`
});

VIEWS.login = () => {
  // só os auditores; master e sócios digitam o nome, em qualquer aparelho
  const auds = S.auditoresLogin;
  const semNet = !DEMO && !navigator.onLine;
  const digitar = !!S.ui.loginDigitar;
  const sel = S.ui.loginSel || '';
  return {
    html: `<main>${DEMO ? '<div class="demo-banner gutter">Demonstração com dados de exemplo — senha de todos: 1234 · Renato é o master</div>' : ''}<div class="login gutter">
      <div class="brand-mark"><span class="logo">${SELO('#fff', 4)}</span><h1>Auditoria de Vendas</h1><img class="shop-logo" src="${SHOP_LOGO}" alt="${esc(CFG.nomeShopping || 'Teresópolis Shopping')}"></div>
      ${digitar ? `<div class="field" id="fdNome"><label for="loginNome">Seu nome</label>
        <input class="input" id="loginNome" autocomplete="username" autocapitalize="words" placeholder="Como está no cadastro" value="${esc(S.ui.loginNomeTxt || '')}"></div>`
      : `<div class="field"><span class="label">Quem está usando?</span>
        <div class="who">${auds.length ? auds.map(a => `<button data-who="${esc(a.nome)}" aria-pressed="${sel === a.nome}">${audAvatar(a.nome, 42)}${esc(a.nome)}</button>`).join('') : '<div class="loading">Carregando auditores…</div>'}</div></div>`}
      <div class="field" id="fdSenha"><label for="senha">Senha</label>
        <input class="input" id="senha" type="password" inputmode="numeric" autocomplete="current-password" placeholder="Sua senha"></div>
      ${S.avisoTroca ? '<div class="alert warn"><div>O app foi conectado a outra planilha. Entre de novo com a sua senha.</div></div>' : ''}
      ${semNet ? '<div class="alert warn"><div><b>Sem internet.</b> Entrar precisa de internet. Depois de entrar, o app funciona sem sinal.</div></div>' : ''}
      ${avisoFilaOutros()}
      <div id="loginErr"></div>
      <button class="btn primary" data-act="loginGo" style="min-height:52px">Entrar</button>
      ${`<button class="btn" data-act="loginDigitar" style="border:0;background:none;color:var(--brand);font-weight:700">${digitar ? 'Voltar para a lista de auditores' : 'Sou master ou sócio'}</button>`}
      ${!DEMO && !CFG.apiUrl ? '<button class="btn" data-act="resetUrl" style="border:0;background:none;color:var(--muted)">Trocar endereço do servidor</button>' : ''}
    </div></main>`,
    form: true
  };
};

async function loadAuditores() {
  try {
    const r = await api('auditores', {}, { auth: false });
    if (JSON.stringify(r.auditores) === JSON.stringify(S.auditoresLogin)) return;
    S.auditoresLogin = r.auditores;
    await KV.set('auditores', r.auditores);
  } catch (e) {
    const c = await KV.get('auditores');
    if (c) S.auditoresLogin = c;
    else { const b = $('#loginErr'); if (b) b.innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; return; }
  }
  if (cur().v === 'login') {
    const senha = $('#senha') ? $('#senha').value : '';
    render();
    if (senha && $('#senha')) $('#senha').value = senha;
  }
  loadFotos();
}

/* ---------- Cadastro de auditores (master) ---------- */
async function carregarAuditores() {
  try { const r = await api('listarAuditores'); S.audList = r.auditores; S.audErr = ''; loadFotos(); }
  catch (e) { S.audErr = e.message; }
  if (cur().v === 'auditores') render();
}
VIEWS.auditores = () => {
  if (!S.audList && !S.audErr) carregarAuditores();
  const l = (S.audList || []).slice().sort((a, b) => (a.situacao === 'Inativo') - (b.situacao === 'Inativo') || a.nome.localeCompare(b.nome, 'pt-BR'));
  const html = `
  ${topbar({ title: 'Auditores', backBtn: true })}
  <main><div class="wrap">
    <div class="gutter section"><button class="btn primary" style="width:100%" data-act="novoAud">${ICON.plus}Cadastrar auditor</button></div>
    ${S.audErr ? `<div class="gutter"><div class="alert bad">${esc(S.audErr)}</div></div>` : ''}
    ${!S.audList && !S.audErr ? '<div class="loading">Carregando…</div>' : ''}
    <div class="list">${l.map(a => `<button class="row" style="grid-template-columns:auto 1fr auto" data-aud="${esc(a.id)}">
      ${audAvatar(a.id, 44)}
      <div><div class="t">${esc(a.nome)}</div><div class="s">${a.perfil || 'Auditor'} · ${a.aparelhos ? a.aparelhos + ' aparelho' + (a.aparelhos > 1 ? 's' : '') + ' conectado' + (a.aparelhos > 1 ? 's' : '') : 'nenhum aparelho conectado'}${a.senhaCurta && a.situacao !== 'Inativo' ? ' · <b style="color:var(--warn)">senha curta</b>' : ''}</div></div>
      <div class="v">${a.situacao === 'Inativo' ? '<span class="status st-no">Inativo</span>' : '<span class="status st-ok">Ativo</span>'}</div></button>`).join('')}</div>
  </div></main>`;
  return { html };
};
VIEWS.audForm = (p) => {
  const a = p.id ? (S.audList || []).find(x => x.id === p.id) : { perfil: 'Auditor', situacao: 'Ativo' };
  if (!a) return { html: topbar({ title: 'Auditor', backBtn: true }) + '<div class="empty">Não encontrado.</div>' };
  const self = S.user && a.id === S.user.id;
  const seg = (name, opts, val) => `<div class="seg" data-segname="${name}">${opts.map(o => `<button type="button" data-segval="${o}" aria-pressed="${val === o}" ${self ? 'disabled' : ''}>${o}</button>`).join('')}</div>`;
  const html = `
  ${topbar({ title: p.id ? 'Editar auditor' : 'Novo auditor', backBtn: true })}
  <main class="form-main"><div class="wrap gutter">
    <div class="fields">
      <div class="field"><span class="label">Foto</span>
        <div style="display:flex;gap:16px;align-items:center"><span id="audPrev">${p.id ? audAvatar(a.id, 72) : `<span class="avatar" style="width:72px;height:72px;border-radius:50%;background:var(--soft);color:var(--muted)">${ICON.user.replace('<svg', '<svg width="34" height="34"')}</span>`}</span>
        <div style="display:grid;gap:8px"><label class="btn" style="position:relative;overflow:hidden">${p.id && a.foto ? 'Trocar foto' : 'Escolher foto'}<input type="file" id="audFoto" accept="image/*" style="position:absolute;inset:0;opacity:0"></label>
        ${p.id && a.foto ? `<button type="button" class="btn" data-act="audFotoRemover">${ICON.x}Remover foto</button>` : ''}</div></div>
        <div class="hint">No celular dá para tirar a foto na hora ou escolher da galeria.</div></div>
      <div class="field" id="fdAudNome"><label for="audNome">Nome<span class="req">*</span></label>
        <input class="input" id="audNome" value="${esc(a.nome || '')}" autocapitalize="words" autocomplete="off">
        ${p.id ? '<div class="hint">Os lançamentos antigos continuam com o nome anterior.</div>' : ''}</div>
      <div class="field" id="fdAudSenha"><label for="audSenha">${p.id ? 'Nova senha' : 'Senha'}${p.id ? '' : '<span class="req">*</span>'}</label>
        <input class="input" id="audSenha" inputmode="numeric" autocomplete="new-password" placeholder="${p.id ? 'Deixe em branco para manter a atual' : 'Mínimo 6 caracteres'}">
        <div class="hint">Mínimo 6 caracteres. A senha fica guardada embaralhada na planilha: ninguém consegue vê-la, nem o master. Se a pessoa esquecer, defina uma nova aqui. Trocar a senha desconecta os aparelhos dessa pessoa.</div>
        ${p.id && a.senhaCurta ? '<div class="alert warn" style="margin-top:6px"><div>A senha atual tem menos de 6 caracteres. Defina uma nova.</div></div>' : ''}</div>
      <div class="field"><span class="label">Perfil</span>${seg('perfil', ['Auditor', 'Consulta', 'Master'], a.perfil)}
        <div class="hint">Master altera tudo e aprova correções. Auditor lança vendas e pede correções. Consulta só vê painéis, análises, mapa e os totais das lojas (sem assinaturas).</div></div>
      <div class="field"><span class="label">Situação</span>${seg('situacao', ['Ativo', 'Inativo'], a.situacao)}
        <div class="hint">${self ? 'Você não pode mudar o seu próprio perfil nem se desativar.' : 'Inativo não consegue entrar no app, mas o histórico dele é mantido.'}</div></div>
      ${p.id ? `<div class="field"><span class="label">Aparelhos conectados</span>
        <div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span class="muted">${a.aparelhos ? a.aparelhos + ' aparelho' + (a.aparelhos > 1 ? 's' : '') + ' com acesso' : 'Nenhum'}</span>
        ${a.aparelhos ? `<button class="btn" data-act="desconectar" data-id="${esc(a.id)}">${ICON.x}Desconectar ${self ? 'os outros' : 'todos'}</button>` : ''}</div>
        <div class="hint">Use se um celular foi perdido ou se a pessoa saiu da equipe. Ela precisará digitar a senha de novo.${self ? ' Este aparelho continua conectado.' : ''}</div></div>` : ''}
      <div id="audErr"></div>
    </div>
  </div></main>
  <div class="formbar"><button class="btn" data-act="back">Cancelar</button><button class="btn primary" data-act="saveAud" data-id="${esc(a.id || '')}">${ICON.check}Salvar</button></div>`;
  return {
    html, form: true,
    mount() {
      S.audFoto = ''; S.audFotoRemover = false;
      $('#audFoto').addEventListener('change', async e => {
        const f = e.target.files[0]; if (!f) return;
        try { S.audFoto = await resizeImage(f, 320); S.audFotoRemover = false; $('#audPrev').innerHTML = `<span class="avatar" style="width:72px;height:72px;border-radius:50%"><img src="${S.audFoto}" alt="" style="object-fit:cover"></span>`; }
        catch (err) { toast('Não foi possível ler a imagem.'); }
      });
    }
  };
};
async function saveAud(id) {
  if (!DEMO && !navigator.onLine) { $('#audErr').innerHTML = '<div class="alert bad">Cadastrar auditores precisa de internet.</div>'; return; }
  const nome = $('#audNome').value.trim(), senha = $('#audSenha').value.trim();
  const segv = n => { const b = $(`[data-segname="${n}"] [aria-pressed="true"]`); return b ? b.dataset.segval : ''; };
  if (!nome) return fieldErr('fdAudNome', 'Informe o nome.');
  if (!id && !senha) return fieldErr('fdAudSenha', 'Defina uma senha.');
  if (senha && senha.length < 6) return fieldErr('fdAudSenha', 'A senha precisa ter pelo menos 6 caracteres.');
  const btn = $('[data-act="saveAud"]'); btn.disabled = true;
  try {
    const r = await api('salvarAuditor', { auditor: { id: id || undefined, nome, senha, perfil: segv('perfil'), situacao: segv('situacao'), removerFoto: !!(S.audFotoRemover && !S.audFoto) }, foto: S.audFoto || undefined });
    const novo = r.auditor;
    if (S.audFoto && novo.foto) { S.fotos[novo.foto] = S.audFoto; KV.set('fotos', S.fotos); }
    const i = (S.audList || []).findIndex(x => x.id === novo.id);
    if (i >= 0) S.audList[i] = novo; else (S.audList = S.audList || []).push(novo);

    if (S.data) { const j = S.data.auditores.findIndex(x => x.id === novo.id); const pub = { id: novo.id, nome: novo.nome, foto: novo.foto, perfil: novo.perfil, ativo: novo.situacao !== 'Inativo' }; if (j >= 0) S.data.auditores[j] = pub; else S.data.auditores.push(pub); }
    if (S.user && novo.id === S.user.id) { S.user.nome = novo.nome; }
    await persist();
    toast(id ? 'Auditor atualizado.' : 'Auditor cadastrado.');
    back();
    sync({ full: true });
  } catch (e) {
    $('#audErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`;
    btn.disabled = false;
  }
}

/* Versões até a 1.5 guardavam a senha no celular: troca por uma chave de acesso na primeira conexão. */
async function garantirChave() {
  if (!S.user || S.user.token || !S.user.senha) return;
  const r = await api('login', { auth: { id: S.user.id, nome: S.user.nome, senha: S.user.senha }, aparelho: nomeAparelho() }, { auth: false });
  S.user = { id: r.user.id, nome: r.user.nome, perfil: r.user.perfil || 'Auditor', token: r.user.token };
  await persist();
}
function nomeAparelho() {
  const ua = navigator.userAgent || '';
  const so = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'Outro';
  const nav = /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : 'navegador';
  return so + ' · ' + nav + (window.matchMedia && matchMedia('(display-mode: standalone)').matches ? ' · app instalado' : '');
}

async function desconectarAparelhos(id) {
  if (!DEMO && !navigator.onLine) { $('#audErr').innerHTML = '<div class="alert bad">Precisa de internet.</div>'; return; }
  const btn = $('[data-act="desconectar"]');
  if (!S.confirmDesc) { S.confirmDesc = true; btn.lastChild.textContent = 'Toque de novo para confirmar'; setTimeout(() => { S.confirmDesc = false; }, 5000); return; }
  S.confirmDesc = false; btn.disabled = true;
  try {
    const r = await api('desconectarAparelhos', { id });
    const a = (S.audList || []).find(x => x.id === id);
    if (a) a.aparelhos = id === S.user.id ? 1 : 0;
    toast(r.desconectados ? r.desconectados + ' aparelho(s) desconectado(s).' : 'Nenhum aparelho estava conectado.');
    btn.lastChild.textContent = 'Desconectado' + (id === S.user.id ? 's os outros' : 's');
    const info = btn.parentElement.querySelector('.muted'); if (info) info.textContent = id === S.user.id ? 'Só este aparelho' : 'Nenhum';
  } catch (e) { $('#audErr').innerHTML = `<div class="alert bad">${esc(e.message)}</div>`; btn.disabled = false; }
}

async function doLogin() {
  const digitar = !!S.ui.loginDigitar;
  const nome = digitar ? (($('#loginNome') || {}).value || '').trim() : S.ui.loginSel, senha = ($('#senha').value || '').trim();
  const err = $('#loginErr');
  if (!nome) { err.innerHTML = `<div class="alert bad">${digitar ? 'Digite seu nome.' : 'Escolha seu nome.'}</div>`; return; }
  if (!senha) { err.innerHTML = '<div class="alert bad">Digite a senha.</div>'; return; }
  if (!DEMO && !navigator.onLine) { err.innerHTML = '<div class="alert bad">Entrar precisa de internet. Conecte-se e tente de novo.</div>'; return; }
  const btn = $('[data-act="loginGo"]'); btn.disabled = true; btn.textContent = 'Entrando…';
  try {
    const r = await api('login', { auth: { nome, senha }, aparelho: nomeAparelho() }, { auth: false });
    limparDados();
    S.user = { id: r.user.id, nome: r.user.nome, perfil: r.user.perfil || 'Auditor', token: r.user.token };
    separarFila(S.queue.concat(S.filaOutros));   // o que esta pessoa tinha deixado sem enviar volta para a fila dela
    S.avisoTroca = false; S.ui.loginDigitar = false; S.ui.loginNomeTxt = '';
    await persist();
    S.stack = [{ v: inicioPerfil(), p: {} }];
    render();
    toast('Olá, ' + S.user.nome.split(' ')[0] + '! Carregando lojas…');
    await sync({ full: true, quiet: false });
  } catch (e) {
    err.innerHTML = `<div class="alert bad">${esc(e.bloq ? e.message : e.auth ? (/incorretos/.test(e.message) ? (digitar ? 'Nome ou senha incorretos.' : 'Senha incorreta.') + (e.message.match(/\(.*\)/) ? ' ' + e.message.match(/\(.*\)/)[0] : '') : e.message) : e.message)}</div>`;
    btn.disabled = false; btn.textContent = 'Entrar';
  }
}

/* Tira da memória tudo o que era de quem estava usando. Ficam só os logos das lojas e a fila de envio. */
function limparDados() {
  S.data = null; S.lastSync = 0; S.syncErr = ''; S.serverOld = false;
  S.anal = null; S.analAt = 0; S.lojCache = {}; S.audList = null; S.resolvendo = {}; S.selSolic = new Set();
  S.mjPrev = null; S.numPrev = null; S.imp = null;
  S.vmap = new Map(); S.lojaFetched = new Set(); S.mesFetched = new Set(); S.loadingMes = '';
  S.ui = uiPadrao();
  S.ver++;
}
async function logout(silent) {
  if (!silent && !S.confirmLogout && (S.queue.length || (!DEMO && !navigator.onLine))) { S.confirmLogout = true; return render(); }
  if (!silent) api('logout').catch(() => { /* sem internet: segue */ });   // não espera a resposta para sair
  S.user = null; S.confirmLogout = false;
  limparDados();
  separarFila(S.queue.concat(S.filaOutros));
  const fotosLogin = new Set((S.auditoresLogin || []).map(a => a.foto));
  Object.keys(S.fotos).forEach(p => { if (!fotosLogin.has(p)) delete S.fotos[p]; });
  await Promise.all([KV.del('anal'), KV.set('fotos', S.fotos), persist()]);
  S.stack = [{ v: 'login', p: {} }];
  render(); loadAuditores();
}

/* Quando o app passa a usar outra planilha: limpa os dados guardados e pede login de novo.
   O que estava na fila não é enviado automaticamente para a planilha nova. */
async function trocouServidor() {
  S.user = null; S.auditoresLogin = [];
  limparDados();
  await KV.del('anal');
  separarFila(S.queue.concat(S.filaOutros));
  S.filaOutros.forEach(q => { q.error = 'Feito antes da troca de planilha. Envie para a planilha nova só se for um lançamento real; senão, descarte.'; });
  await Promise.all(S.filaOutros.map(guardarItem));
  S.avisoTroca = true;
  try { await KV.set('auditores', null); } catch (e) { /* ok */ }
  await persist();
}

/* ============================ Render ============================ */
let current = null;
function render() {
  const c = cur();
  const fn = VIEWS[c.v] || VIEWS.rota;
  current = fn(c.p) || {};
  const app = $('#app');
  // preserva o campo focado ao redesenhar
  const focusId = document.activeElement && document.activeElement.id;
  const selStart = document.activeElement && document.activeElement.selectionStart;
  app.innerHTML = current.html;
  if (focusId && (focusId === 'busca' || focusId === 'hBusca' || focusId === 'cnpjIn')) {
    const el = $('#' + focusId); if (el) { el.focus(); try { el.setSelectionRange(selStart, selStart); } catch (e) { /* */ } }
  }
  if (current.mount) current.mount();
}
/* Redesenha só se não houver formulário aberto (para não perder o que está sendo digitado) */
function refresh(soft) {
  if (current && current.form) { updateChrome(); return; }
  clearTimeout(refreshT);
  refreshT = setTimeout(() => {
    if (current && current.form) return updateChrome();   // um formulário abriu nesse meio-tempo
    const y = window.scrollY; render(); window.scrollTo(0, y);
  }, soft ? 250 : 0);
}
function updateChrome(full) {
  if (full && !(current && current.form)) return refresh(true);
  const b = $('#syncBtn'); if (!b) return;
  const offline = !DEMO && !navigator.onLine;
  b.classList.toggle('spin', S.syncing);
  b.innerHTML = (offline ? ICON.cloudOff : ICON.sync) + (S.queue.length ? `<span class="sync-dot">${S.queue.length}</span>` : '');
}

/* ============================ Eventos ============================ */
document.addEventListener('click', e => {
  if (S.ui.mapaEdit && S.ui.mapaTool && isMaster() && e.target.closest('svg.planta')) return;
  const t = e.target.closest('[data-esp],[data-anrank],[data-mpiso],[data-mmet],[data-mfonte],[data-act],[data-hordem],[data-tema],[data-jog],[data-paba],[data-rotatoggle],[data-gmes],[data-aud],[data-segval],[data-solic],[data-ptipo],[data-tab],[data-loja],[data-registrar],[data-venda],[data-filtro],[data-htab],[data-rank],[data-resp],[data-mot],[data-step],[data-who],[data-sit]');
  if (!t || t.disabled) return;
  const d = t.dataset;
  if (d.tab) return tab(d.tab);
  if (d.esp) { if (S.ui.mapaTool && S.ui.mapaEdit) return; if (S.ui.mapaEdit && isMaster()) return go('mapaEspaco', { id: d.esp }); S.ui.mapaSel = S.ui.mapaSel === d.esp ? '' : d.esp; return refresh(); }
  if (d.anrank) { S.ui.anRank = d.anrank; return refresh(); }
  if (d.mpiso) { S.ui.mapaPiso = d.mpiso; S.ui.mapaSel = ''; return refresh(); }
  if (d.mmet) { S.ui.mapaMet = d.mmet; return refresh(); }
  if (d.mfonte) { S.ui.mapaFonte = d.mfonte; return refresh(); }
  if (d.hordem) { S.ui.histOrdem = d.hordem; S.ui.histLim = 12; return render(); }
  if (d.tema) { setTema(d.tema); $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', b === t)); return; }
  if (d.paba) { go('painel', { aba: d.paba }); return window.scrollTo(0, 0); }
  if (d.gmes) { S.ui.gameMes = d.gmes; return refresh(); }
  if (d.jog) return go('jogador', { nome: d.jog, mes: S.ui.gameMes || today().slice(0, 7) });
  if (d.solic) return go('solic', { id: d.solic });
  if (d.aud) return go('audForm', { id: d.aud });
  if (d.segval) { $$('[data-segval]', t.parentNode).forEach(b => b.setAttribute('aria-pressed', b === t)); return; }
  if (d.ptipo) { $$('[data-ptipo]').forEach(b => b.setAttribute('aria-pressed', b === t)); $('#pCampos').hidden = d.ptipo === 'Exclusão'; return; }
  if (d.registrar !== undefined) {
    e.stopPropagation();
    if (isConsulta()) return;
    const par = { loja: d.registrar, data: d.data || ontem(), modo: d.modo || 'dia' };
    return cur().v === 'proxima' ? replace('registrar', par) : go('registrar', par);
  }
  if (d.venda) return go('venda', { id: d.venda });
  if (d.loja) return go('loja', { id: d.loja, mes: d.lojames || '' });
  if (d.filtro) { S.ui.filtro = d.filtro; persist(); return render(); }
  if (d.htab) { S.ui.histTab = d.htab; return render(); }
  if (d.rank) { S.ui.rankBy = d.rank; return refresh(); }
  if (d.resp) { const r = $('#vResp'); r.value = d.resp; r.dataset.auto = ''; $('#respHint').textContent = ''; fieldErr('fdResp', ''); return; }
  if (d.mot) { const ta = $('#mTxt'); ta.value = ta.value ? ta.value + '. ' + d.mot : d.mot; return; }
  if (d.step) { const i = $('#vTicket'); i.value = Math.max(0, (+i.value || 0) + +d.step); i.dispatchEvent(new Event('input')); return; }
  if (d.who) { S.ui.loginSel = d.who; $$('[data-who]').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === d.who)); $('#senha').focus(); return; }
  if (d.sit) { $$('[data-sit]').forEach(b => b.setAttribute('aria-pressed', b === t)); return; }
  const c = cur();
  switch (d.act) {
    case 'back': return back();
    case 'sync': case 'syncNow': return sync({ full: true, quiet: false, forcar: true });
    case 'toggleBusca': S.ui.buscaAberta = !S.ui.buscaAberta; if (!S.ui.buscaAberta) S.ui.busca = ''; render(); { const b = $('#busca'); if (b) b.focus(); } return;
    case 'toggleInativas': S.ui.inativas = !S.ui.inativas; persist(); return render();
    case 'lojaMes': c.p.mes = d.mes; return refresh();
    case 'lojaMais': c.p.lim = (c.p.lim || 15) + 30; return refresh();
    case 'histMes': S.ui.histMes = d.mes; S.ui.histLim = 12; render(); return window.scrollTo(0, 0);
    case 'histMais': S.ui.histLim = (S.ui.histLim || 12) + 12; return refresh();
    case 'painelMes': S.ui.painelMes = d.mes; return refresh();
    case 'rankAll': S.ui.rankAll = !S.ui.rankAll; return refresh();
    case 'motivo': return go('motivo', { loja: d.id });
    case 'verSolic': S.ui.histTab = 'solic'; return tab('historico');
    case 'outlierOk': S.outlierOk = true; return saveVenda();
    case 'outlierFix': $('#outBox').innerHTML = ''; { const f = $('#vVendas'); f.focus(); f.scrollIntoView({ block: 'center' }); } return;
    case 'doUpdate': return doUpdate();
    case 'relatorio': return baixarRelatorio(d.mes);
    case 'auditores': S.audList = null; S.audErr = ''; return go('auditores');
    case 'novoAud': return go('audForm', {});
    case 'saveAud': return saveAud(d.id);
    case 'rotaConfig': S.rotaEdit = {}; return go('rotaConfig');
    case 'verEventuais': S.ui.filtro = 'eventuais'; return tab('lojas');
    case 'naoAbriu': return naoAbriu();
    case 'perAdd': { const E = perEstado(lojaById(d.id)); E.rows.push(['', '']); return render(); }
    case 'perDel': { const E = perEstado(lojaById(d.id)); E.rows.splice(+d.i, 1); if (!E.rows.length) E.rows.push(['', '']); return render(); }
    case 'perDia': { const E = perEstado(lojaById(d.id)); const k = +d.d; const i = E.dias.indexOf(k); if (i >= 0) E.dias.splice(i, 1); else E.dias.push(k); return render(); }
    case 'perDesfazer': S.ui.perEd = null; return render();
    case 'setOperacao': case 'salvarPeriodo': {
      const l = lojaById(d.id); if (!l) return;
      const loja = Object.assign({}, l); delete loja._pending;
      if (d.act === 'setOperacao') { if ((ehEventual(l) ? 'Eventual' : 'Fixa') === d.op) return; loja.Operacao = d.op; }
      else {
        const E = perEstado(l);
        const rows = E.rows.filter(r => r[0] || r[1]);
        if (!rows.length) return toast('Informe pelo menos o início de um período.');
        if (rows.some(r => !r[0])) return toast('Cada período precisa da data de início.');
        if (rows.some(r => r[1] && r[1] < r[0])) return toast('Em algum período o fim está antes do início.');
        const ord = rows.slice().sort((a, b) => a[0].localeCompare(b[0]));
        if (ord.slice(0, -1).some(r => !r[1])) return toast('Só o último período pode ficar sem data de fim.');
        loja.Periodos = ord.map(r => r[0] + '..' + r[1]).join(';');
        loja.DiasSemana = E.dias.length === 7 ? '' : E.dias.slice().sort().join(',');
        loja.Inicio = ord[0][0]; loja.Fim = ord[ord.length - 1][1];
        S.ui.perEd = null;
      }
      enqueue({ type: 'loja', loja, logo: '' });
      if (d.act === 'salvarPeriodo') { const i = S.data.lojas.findIndex(x => x.IdLoja === loja.IdLoja); if (i >= 0) S.data.lojas[i] = Object.assign({}, S.data.lojas[i], { Periodos: loja.Periodos, DiasSemana: loja.DiasSemana, Inicio: loja.Inicio, Fim: loja.Fim }); S.ver++; }
      toast(d.act === 'setOperacao' ? `Loja marcada como ${d.op.toLowerCase()}.` : 'Datas salvas.');
      return refresh();
    }
    case 'recarregarLogos': S.logos = {}; persistLogos(); toast('Buscando os logos de novo…'); return loadLogos();
    case 'saveRota': return saveRota();
    case 'regras': return go('regras');
    case 'saveRegras': return saveRegras();
    case 'proxRota': return go('registrar', { loja: d.pl, data: d.pd, modo: 'rota' });
    case 'pedirAlteracao': return go('pedir', { id: d.id });
    case 'enviarPedido': return enviarPedido(d.id);
    case 'resolver': return resolver(d.id, d.ok === '1');
    case 'solTodas': { const ab = solicAll().filter(podeSelecionar).map(s => s.id_solicitacao); const todas = ab.every(id => S.selSolic.has(id)); S.selSolic = new Set(todas ? [] : ab); return refresh(); }
    case 'solLote': return resolverVarias(solicAll().filter(s => podeSelecionar(s) && S.selSolic.has(s.id_solicitacao)).map(s => s.id_solicitacao), d.ok === '1');
    case 'editLoja': return go('lojaForm', { id: d.id });
    case 'novaLoja': return go('lojaForm', {});
    case 'editVenda': return go('registrar', { edit: d.id });
    case 'askDel': $('#delBox').hidden = false; return $('#delBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    case 'cancelDel': $('#delBox').hidden = true; return;
    case 'delVenda': {
      const q = S.queue.find(x => x.type === 'venda' && x.venda.VendaId === d.id);
      const known = S.vmap.has(d.id);
      if (q) tirarDaFila(q);
      if (isMaster()) { if (known || (q && q.tentado)) enqueue({ type: 'excluirVenda', id: d.id }); }
      else if (q && q.tentado) {
        // o envio começou e a resposta não chegou: a venda pode já estar na planilha, e lá só o master muda
        enqueue({ type: 'solic', auto: true, solic: { id_solicitacao: uid(), VendaId: d.id, Loja: q.venda.Loja, Tipo: 'Exclusão', DataPedido: new Date().toISOString(), Motivo: 'Excluído pelo auditor antes da confirmação do envio.', DataAtual: q.venda.Data, VendasAtual: q.venda.Vendas, TicketAtual: q.venda.Ticket, ResponsavelAtual: q.venda.Responsavel } });
        toast('Excluído do aparelho. Se já chegou à planilha, a exclusão foi pedida ao master.');
        return back();
      }
      toast('Lançamento excluído.');
      return back();
    }
    case 'sigClear': return S.sigPad && S.sigPad.clear();
    case 'saveVenda': return saveVenda();
    case 'saveMotivo': {
      const txt = $('#mTxt').value.trim(), dia = $('#mData').value, loja = $('#mLoja').value;
      if (!dia || dia > today()) { fieldErr('fdMotData', 'Informe uma data até hoje.'); return; }
      if (!txt) { fieldErr('fdMot', 'Descreva o motivo.'); return; }
      if (merged().byLojaData.get(loja + '|' + dia)) { fieldErr('fdMotData', 'Já existe venda lançada para esta loja neste dia.'); return; }
      enqueue({ type: 'motivo', motivo: { id: uid(), loja, motivo: txt, data: dia + ' 12:00:00' } });
      toast('Motivo registrado.');
      return back();
    }
    case 'saveLoja': {
      const val = k => ($('#l' + k).value || '').trim();
      if (!val('NomeFantasia')) { fieldErr('fdNomeFantasia', 'Informe o nome fantasia.'); return; }
      const base = c.p.id ? Object.assign({}, lojaById(c.p.id)) : { IdLoja: uid(), Logo: '' };
      ['NomeFantasia', 'Luc', 'Tipo', 'Categoria', 'Segmento', 'Piso', 'Contrato'].forEach(k => { base[k] = val(k); });
      // "45,5" e "45.5" são 45,5; ponto só é milhar em "1.234" ou "1.234,5"
      const at = val('ABL'), abl = at.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(at) ? at.replace(/\./g, '').replace(',', '.') : at;
      if (abl !== '' && !(+abl >= 0)) { fieldErr('fdABL', 'Use só números. Ex.: 45,5'); return; }
      base.ABL = abl === '' ? '' : +abl;
      { const rb = $('[data-rotaval][aria-pressed="true"]'); base.Rota = rb ? rb.dataset.segval : 'Sim'; }
      { const ob = $('[data-opform][aria-pressed="true"]'); base.Operacao = ob ? ob.dataset.segval : 'Fixa'; if ($('#lInicio')) { base.Inicio = $('#lInicio').value; base.Fim = $('#lFim').value; }
        if (base.Inicio && base.Fim && base.Fim < base.Inicio) { toast('O fim não pode ser antes do início.'); return; } }
      base['Situação'] = ($('[data-sit][aria-pressed="true"]') || {}).dataset ? $('[data-sit][aria-pressed="true"]').dataset.sit : 'Ativo';
      delete base._pending;
      const item = { type: 'loja', loja: base, logo: S.newLogo || '' };
      if (S.newLogo) { S.logos[base.IdLoja] = { path: 'local', data: S.newLogo }; }
      enqueue(item);
      toast('Loja salva.');
      return back();
    }
    case 'descartar': { const q = S.queue.find(x => x.qid === d.qid); if (q) tirarDaFila(q); } toast('Item descartado.'); return cur().v === 'venda' ? back() : render();
    case 'retry': { const q = S.queue.find(x => x.qid === d.qid); if (q) { q.falhas = 0; q.error = ''; S.ver++; guardarItem(q); } return sync({ full: false, quiet: false }); }
    case 'assumirFila': { const de = { id: S.user.id, nome: S.user.nome }; const semDono = S.filaOutros.filter(q => !q.de); semDono.forEach(q => { q.de = de; guardarItem(q); }); separarFila(S.queue.concat(S.filaOutros)); render(); return sync({ full: false, quiet: false }); }
    case 'logout': S.confirmLogout = false; return logout(false);
    case 'logoutJa': S.confirmLogout = true; return logout(false);
    case 'logoutNao': S.confirmLogout = false; return render();
    case 'install': if (S.installEvt) { S.installEvt.prompt(); S.installEvt = null; } return;
    case 'saveUrl': {
      const novo = $('#cfgUrl').value.trim();
      if (novo === S.apiUrl) return toast('Endereço sem mudança.');
      S.apiUrl = novo;
      return trocouServidor().then(() => { S.stack = [{ v: 'login', p: {} }]; render(); loadAuditores(); });
    }
    case 'setupGo': {
      const u = $('#setUrl').value.trim();
      if (!/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(u)) { $('#setErr').innerHTML = '<div class="alert bad">O endereço deve começar com https://script.google.com/</div>'; return; }
      const mudou = S.apiUrl && S.apiUrl !== u;
      S.apiUrl = u;
      return (mudou ? trocouServidor() : persist()).then(() => { S.stack = [{ v: 'login', p: {} }]; render(); loadAuditores(); });
    }
    case 'resetUrl': S.stack = [{ v: 'setup', p: {} }]; return render();
    case 'loginGo': return doLogin();
    case 'cnpjConferir': return cnpjConferir(d.id);
    case 'cnpjSalvar': return cnpjSalvar(d.id, d.cnpj);
    case 'cnpjCorrigir': { S.ui.cnpjRes = null; const b = $('#cnpjRes'); if (b) b.innerHTML = ''; const i = $('#cnpjIn'); if (i) { i.disabled = false; i.focus(); i.select(); } return; }
    case 'cnpjEditar': S.ui.cnpjEdit = d.id; S.ui.cnpjTxt = null; S.ui.cnpjRes = null; render(); { const i = $('#cnpjIn'); if (i) i.focus(); } return;
    case 'cnpjCancelar': S.ui.cnpjEdit = ''; S.ui.cnpjTxt = null; S.ui.cnpjRes = null; return render();
    case 'mesclar': return go('mesclar');
    case 'mesclarPar': S.mjPrev = null; S.mjConfirma = ''; S.ui.mjFica = ''; return go('mesclarPar', { a: d.a, b: d.b });
    case 'mesclarEscolha': { const x = $('#mjA').value, y = $('#mjB').value; if (!x || !y || x === y) return toast('Escolha duas lojas diferentes.'); S.mjPrev = null; S.mjConfirma = ''; S.ui.mjFica = ''; return go('mesclarPar', { a: x, b: y }); }
    case 'mjFica': S.ui.mjFica = d.id; S.mjConfirma = ''; return render();
    case 'mesclarGo': return mesclarGo(d.fica, d.sai);
    case 'mesclarIgnorar': S.mesclarIgnorar = (S.mesclarIgnorar || []).concat([[d.a, d.b].sort().join('|')]); KV.set('mesclarIgnorar', S.mesclarIgnorar); toast('Tirado das sugestões.'); return back();
    case 'numerar': S.numPrev = null; S.numConfirma = false; return go('numerar');
    case 'numerarGo': return numerarGo();
    case 'loginDigitar': S.ui.loginDigitar = !S.ui.loginDigitar; S.ui.loginSel = ''; { const sv = $('#senha') ? $('#senha').value : ''; render(); if ($('#senha')) $('#senha').value = sv; } if ($('#loginNome')) $('#loginNome').focus(); return;
    case 'minhaFotoRemover': return salvarMinhaFoto(null);
    case 'audFotoRemover': S.audFoto = ''; S.audFotoRemover = true; $('#audPrev').innerHTML = `<span class="avatar" style="width:72px;height:72px;border-radius:50%;background:var(--soft);color:var(--muted)">${ICON.user.replace('<svg', '<svg width="34" height="34"')}</span>`; t.hidden = true; return;
    case 'importar': S.imp = null; return go('importar');
    case 'desconectar': return desconectarAparelhos(d.id);
    case 'rMes': S.ui.rMes = S.ui.anMes = S.ui.painelMes = d.mes; return refresh();
    case 'pAbre': go('painel', { aba: d.aba }); return window.scrollTo(0, 0);
    case 'projAno': S.ui.projAno = +d.ano; return refresh();
    case 'premissas': return go('premissas', {});
    case 'premissaLoja': return go('premissas', { c: d.c });
    case 'savePremissas': return savePremissas();
    case 'projExcel': return projExcel(+d.ano);
    case 'rLimpar': S.ui.rTipo = S.ui.rSeg = S.ui.rLoja = ''; return refresh();
    case 'resumoAtualizar': return atualizarResumo();
    case 'abrasce': return go('abrasce');
    case 'saveAbrasce': return saveAbrasce();
    case 'impColadoTipo': return importarColadoTipo(d.tipo);
    case 'mapaPick': return go('mapaPick', { id: d.id });
    case 'pickEspaco': { const lj = cur().p.id; return salvarEspaco(d.id, { IdLoja: lj }, today().slice(0, 7)).then(ok => { if (ok) { toast('Loja colocada no espaço ' + d.id + '.'); back(); } }); }
    case 'liberarEspaco': return salvarEspaco(d.id, { Rotulo: 'Disponível' }, today().slice(0, 7)).then(ok => { if (ok) { toast('Espaço ' + d.id + ' vago a partir deste mês.'); refresh(); } });
    case 'mapaRemover': return salvarEspaco(d.id, { remover: true }, d.desde).then(ok => { if (ok) { toast('Troca removida.'); refresh(); } });
    case 'faixas': return go('faixas');
    case 'cinema': return go('cinema');
    case 'cinemaGo': return unificarCinema();
    case 'impEnviar': return enviarImportacao();
    case 'impColado': return importarColado();
    case 'analRecarregar': return loadAnal(true);
    case 'anMes': S.ui.anMes = d.mes; return refresh();
    case 'mapaZoom': S.ui.mapaZoom = +d.z; return refresh();
    case 'mapaEdit': S.ui.mapaEdit = !S.ui.mapaEdit; S.ui.mapaSel = ''; S.ui.mapaTool = ''; return refresh();
    case 'mapaAdd': S.ui.mapaTool = S.ui.mapaTool === 'draw' ? '' : 'draw'; return refresh();
    case 'mapaTool': S.ui.mapaTool = d.t || ''; S.ui.mapaSel = ''; return refresh();
    case 'mapaOcultar': if (S.ui.ocultarConf !== d.id) { S.ui.ocultarConf = d.id; render(); setTimeout(() => { if (S.ui.ocultarConf === d.id) { S.ui.ocultarConf = ''; if (cur().v === 'mapaEspaco') render(); } }, 5000); return; } S.ui.ocultarConf = ''; return ocultarEspaco(d.id, true);
    case 'mapaDevolver': return ocultarEspaco(d.id, false);
    case 'mapaExtraDel': if (S.ui.apagarConf !== d.id) { S.ui.apagarConf = d.id; render(); setTimeout(() => { if (S.ui.apagarConf === d.id) { S.ui.apagarConf = ''; if (cur().v === 'mapaEspaco') render(); } }, 5000); return; } S.ui.apagarConf = ''; return removerQuiosque(d.id);
    case 'percEditar': return go('percentuais', { c: d.c });
    case 'percTodos': return go('percentuais', {});
    case 'savePerc': return savePercentuais();
    case 'alOrd': S.ui.alOrd = d.k; return refresh();
    case 'encTog': { const a = encSel().slice(); const i = a.indexOf(d.n); if (i >= 0) a.splice(i, 1); else a.push(d.n); S.ui.encSel = a; S.ui.encAberto = true; if (a.length && !S.ui.alOrd) S.ui.alOrd = 'alug'; return refresh(); }
    case 'encLimpar': S.ui.encSel = []; return refresh();
    case 'encAbrir': S.ui.encAberto = !e.target.closest('details').open; return;
    case 'alugExcel': return alugExcel(d.mes);
    case 'percSug': $$('[data-pc][data-sug]').forEach(i => { if (!i.value.trim()) i.value = String(i.dataset.sug).replace('.', ','); }); return;
    case 'imprimir': return window.print();
    case 'mapaTrocar': return go('mapaEspaco', { id: d.id });
    case 'mapaFechar': S.ui.mapaSel = ''; return refresh();
    case 'mapaAvisos': S.ui.mapaAvisos = !S.ui.mapaAvisos; return refresh();
    case 'escolher': return escolherEspaco(cur().p.id, d.val);
    case 'saveFaixas': return saveFaixas();
    case 'comparar': return go('comparar', { id: d.id, mes: d.mes });
    case 'anMais': S.ui.anMais = Object.assign({}, S.ui.anMais, { [d.k]: !(S.ui.anMais || {})[d.k] }); return refresh();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'senha') doLogin();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('store')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => {
  const id = e.target.id;
  const fd = e.target.closest && e.target.closest('.field.invalid'); if (fd) fieldErr(fd.id, '');
  if (id === 'vTicket' || id === 'pTicket') { const c = e.target.value.replace(/\D/g, '').slice(0, 6); if (c !== e.target.value) e.target.value = c; }
  if (id === 'vResp') e.target.dataset.auto = '';
  if (e.target.dataset && e.target.dataset.per != null) { const l = lojaById(e.target.dataset.id); if (l) { const E = perEstado(l); E.rows[+e.target.dataset.per][+e.target.dataset.k] = e.target.value; const b = $('[data-act="salvarPeriodo"]'); if (b) { b.disabled = false; b.classList.add('primary'); b.innerHTML = ICON.check + 'Salvar datas'; } } }
  if (id === 'cnpjIn') {   // máscara 00.000.000/0000-00; limpa o resultado anterior ao mudar
    const f = cnpjFmt(e.target.value); if (f !== e.target.value) e.target.value = f;
    S.ui.cnpjTxt = { id: e.target.dataset.cnpj, v: cnpjLimpo(f) };
    const b = $('#cnpjRes'); if (b && b.innerHTML) b.innerHTML = ''; S.ui.cnpjRes = null;
  }
  if (id === 'busca') { S.ui.busca = e.target.value; debounceRender(); }
  if (id === 'hBusca') { S.ui.histBusca = e.target.value; debounceRender(); }
  if (id === 'espBusca') { S.ui.espBusca = e.target.value; filtrarEscolhas(); }
});
document.addEventListener('change', e => {
  const id = e.target.id;
  const fd = e.target.closest && e.target.closest('.field.invalid'); if (fd) fieldErr(fd.id, '');
  if (id === 'refDate') { S.ui.ref = e.target.value && e.target.value !== ontem() ? e.target.value : ''; render(); }
  if (id === 'fPiso') { S.ui.piso = e.target.value; persist(); render(); }
  if (id === 'fOrdem') { S.ui.ordem = e.target.value; persist(); render(); }
  if (id === 'fAtraso') { S.ui.atrasoDias = +e.target.value; render(); }
  if (e.target.dataset && e.target.dataset.lojaflag) {
    const l = lojaById(e.target.dataset.id); if (!l) return;
    const campo = e.target.dataset.lojaflag;
    const loja = Object.assign({}, l); delete loja._pending;
    loja[campo] = campo === 'Situação' ? (e.target.checked ? 'Ativo' : 'Inativo') : (e.target.checked ? 'Sim' : 'Não');
    enqueue({ type: 'loja', loja, logo: '' });
    toast(campo === 'Situação' ? (e.target.checked ? 'Loja ativada.' : 'Loja desativada.') : (e.target.checked ? 'Loja voltou para a rota.' : 'Loja retirada da rota.'));
    return refresh();
  }
  if (e.target.dataset && e.target.dataset.solchk) { const id = e.target.dataset.solchk; if (e.target.checked) S.selSolic.add(id); else S.selSolic.delete(id); return refresh(); }
  if (e.target.dataset && e.target.dataset.rotachk) { S.rotaEdit[e.target.dataset.rotachk] = e.target.checked ? 'Sim' : 'Não'; const n = $('#rotaCount'); if (n) n.textContent = rotaConfigResumo(); }
  if (id === 'hAud') { S.ui.histAud = e.target.value; render(); }
  if (id === 'impArq') lerArquivoCom21(e.target.files[0]);
  if (id === 'impFluxo') lerArquivoGeral(e.target.files[0], 'fluxo');
  if (id === 'impFat') lerArquivoGeral(e.target.files[0], 'faturamento');
  if (id === 'rTipo' || id === 'rSeg' || id === 'rLoja') { S.ui[id] = e.target.value; if (id !== 'rLoja') S.ui.rLoja = ''; refresh(); }
  if (id === 'abMes') { S.ui.abMes = e.target.value; render(); }
  if (id === 'espDesde') { S.ui.espDesde = e.target.value; }
});
let drT = null;
function debounceRender() { clearTimeout(drT); drT = setTimeout(render, 180); }

const redeMudou = () => { updateChrome(); if (cur().v === 'login') { const n = $('#loginNome') ? $('#loginNome').value : '', s = $('#senha') ? $('#senha').value : ''; render(); if ($('#loginNome')) $('#loginNome').value = n; if ($('#senha')) $('#senha').value = s; } };
window.addEventListener('online', () => { redeMudou(); if (!S.user && !S.auditoresLogin.length) loadAuditores(); sync({ full: true }); });
window.addEventListener('offline', redeMudou);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  checkUpdate();
  if (S.user && S.queue.some(q => !q.error) && Date.now() - S.lastSync <= 5 * 60e3) sync({ full: false });
  if (S.user && Date.now() - S.lastSync > 5 * 60e3) sync({ full: true });
});
setInterval(() => { if (S.user && S.queue.some(q => !q.error) && document.visibilityState === 'visible') sync({ full: false }); }, 20e3);

/* ============================ Início ============================ */
(async function start() {
  aplicarTema(temaAtual());
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => aplicarTema(temaAtual())); } catch (e) { /* navegador antigo */ }
  setTimeout(() => { const sp = document.getElementById('splash'); if (sp) { sp.classList.add('out'); setTimeout(() => sp.remove(), 450); } }, 350);
  if (!DEMO && 'serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('sw.js'); } catch (e) { /* sem modo offline */ }
  }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* o navegador decide */ }
  let st = null;
  try { st = await KV.get('state'); } catch (e) { /* vazio */ }
  try { S.logos = (await KV.get('logos')) || {}; } catch (e) { /* vazio */ }
  try { S.fotos = (await KV.get('fotos')) || {}; } catch (e) { /* vazio */ }
  KV.del('loginTodos');   // até a 1.8.7 guardava todos os usuários depois que um master entrava
  try { S.mesclarIgnorar = (await KV.get('mesclarIgnorar')) || []; } catch (e) { /* vazio */ }
  checkUpdate();
  if (st) {
    S.apiUrl = st.apiUrl || '';
    S.user = st.user || null;
    S.data = st.data || null;
    S.lastSync = st.lastSync || 0;
    Object.assign(S.ui, st.ui || {});
  }
  // fila: um registro por item. A de versões até a 1.8.7 vinha dentro do 'state': passa para os registros antes de sair de lá
  const guardados = (await KV.todos('q:')) || [];
  guardados.forEach(q => filaGuardada.add(q.qid));
  const antigos = ((st && st.queue) || []).filter(q => !filaGuardada.has(q.qid));
  antigos.forEach(q => { if (!q.de && S.user) q.de = { id: S.user.id, nome: S.user.nome }; if (q.retry) q.error = ''; delete q.retry; });
  const passou = (await Promise.all(antigos.map(guardarItem))).every(Boolean);
  separarFila(guardados.concat(antigos));
  if (!passou) S.filaVelha = antigos;
  else if (antigos.length) await persist();
  const urlAntes = S.apiUrl;
  if (CFG.apiUrl) S.apiUrl = CFG.apiUrl;
  if (urlAntes && S.apiUrl && urlAntes !== S.apiUrl) await trocouServidor();
  rebuildFromData();
  if (!DEMO && !S.apiUrl) { S.stack = [{ v: 'setup', p: {} }]; return render(); }
  if (!S.user) { S.stack = [{ v: 'login', p: {} }]; render(); return loadAuditores(); }
  S.stack = [{ v: inicioPerfil(), p: {} }];
  try { const an = await KV.get('anal'); if (an && an.r) { S.anal = an.r; S.analAt = an.at || 0; } } catch (e) { /* sem cache */ }
  render();
  sync({ full: true });
})();
