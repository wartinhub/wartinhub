// Bot !j — lê em voz alta as mensagens do chat da live do TikTok que começam com o comando.
//
// Como funciona:
//   1. Conecta no chat da sua live (tiktok-live-connector, API não oficial).
//   2. Filtra: só mensagens que começam com "!j", sem link, sem palavra bloqueada,
//      com cooldown por pessoa e fila com limite.
//   3. Manda para as páginas abertas no navegador via WebSocket:
//        http://localhost:3333/voz.html     -> FALA a mensagem (abra no Edge ou Chrome)
//        http://localhost:3333/overlay.html -> MOSTRA a mensagem na tela (fonte de navegador no OBS)
//        http://localhost:3333/meta.html    -> barra da meta da cadeira (fonte de navegador no OBS)
//
// Uso:  npm install  &&  npm start          (com a live já aberta no TikTok)
//       npm run teste                        (sem live: digita "!j oi" no terminal para simular)

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

const pasta = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(pasta, 'config.json'), 'utf8'));
const modoTeste = process.argv.includes('--teste');

const comando = config.comando.toLowerCase();
const ultimoUso = new Map(); // usuário -> timestamp
let fila = 0; // mensagens aguardando na página de voz (aproximação do servidor)

// ---------- Filtro ----------
const reLink = /(https?:\/\/|www\.|\.com\b|\.gg\b|\.net\b|\.br\b)/i;
const bloqueadas = (config.palavrasBloqueadas || []).map((p) => p.toLowerCase());

function normalizar(txt) {
  return txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Devolve o texto a ser lido, ou null se a mensagem deve ser ignorada (com o motivo no log). */
export function filtrar({ usuario, nome, texto, moderador = false, seguidor = true }) {
  const bruto = (texto || '').trim();
  const cabeca = bruto.slice(0, comando.length).toLowerCase();
  if (cabeca !== comando) return null;
  // "!jogo" não é "!j": exige espaço depois do comando
  const resto = bruto.slice(comando.length);
  if (resto && !/^\s/.test(resto)) return null;

  let msg = resto.trim();
  if (!msg) return log('vazia', usuario);
  if ((config.usuariosBloqueados || []).includes(usuario)) return log('usuário bloqueado', usuario);
  if (config.soSeguidores && !seguidor && !moderador) return log('não segue', usuario);
  if (reLink.test(msg)) return log('link', usuario);
  const n = normalizar(msg);
  if (bloqueadas.some((p) => p && n.includes(normalizar(p)))) return log('palavra bloqueada', usuario);

  const vip = moderador || (config.usuariosVip || []).includes(usuario);
  const agora = Date.now();
  if (!vip) {
    const ultimo = ultimoUso.get(usuario) || 0;
    if (agora - ultimo < config.cooldownSegundos * 1000) return log('cooldown', usuario);
    if (fila >= config.filaMaxima) return log('fila cheia', usuario);
  }
  ultimoUso.set(usuario, agora);

  // Corta repetição tipo "kkkkkkkkkk" / "aaaaaaa" (o TTS fica insuportável)
  msg = msg.replace(/(.)\1{4,}/g, '$1$1$1');
  if (msg.length > config.maxCaracteres) msg = msg.slice(0, config.maxCaracteres) + '...';

  return { usuario, nome: nome || usuario, msg, fala: config.lerNome ? `${nome || usuario} disse: ${msg}` : msg };
}

function log(motivo, usuario) {
  console.log(`  ✗ ignorada (${motivo}) — @${usuario}`);
  return null;
}

// ---------- Servidor HTTP + WebSocket ----------
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const servidor = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/meta.json') {
    res.writeHead(200, { 'Content-Type': tipos['.json'], 'Cache-Control': 'no-store' });
    return res.end(fs.readFileSync(path.join(pasta, 'meta.json')));
  }
  const nomeArq = url.pathname === '/' ? 'voz.html' : path.basename(url.pathname);
  const arq = path.join(pasta, 'public', nomeArq);
  if (!fs.existsSync(arq)) { res.writeHead(404); return res.end('não encontrado'); }
  res.writeHead(200, { 'Content-Type': tipos[path.extname(arq)] || 'text/plain' });
  fs.createReadStream(arq).pipe(res);
});

const wss = new WebSocketServer({ server: servidor });
wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    try {
      const m = JSON.parse(raw);
      if (m.tipo === 'fila') fila = m.tamanho; // a página de voz informa quantas faltam
      if (m.tipo === 'pular' || m.tipo === 'limpar') enviar(m); // repassa pro overlay
    } catch { /* ignora */ }
  });
});

function enviar(obj) {
  const s = JSON.stringify(obj);
  for (const c of wss.clients) if (c.readyState === 1) c.send(s);
}

function receber(dados) {
  const r = filtrar(dados);
  if (!r) return;
  fila++;
  console.log(`  🔊 @${r.usuario}: ${r.msg}`);
  enviar({ tipo: 'mensagem', ...r });
}

// Recarrega a meta quando você edita meta.json (a página também se atualiza sozinha)
fs.watchFile(path.join(pasta, 'meta.json'), { interval: 2000 }, () => enviar({ tipo: 'meta' }));

servidor.listen(config.porta, () => {
  const base = `http://localhost:${config.porta}`;
  console.log(`\nBot ${config.comando} no ar`);
  console.log(`  Voz (abra no Edge/Chrome): ${base}/voz.html`);
  console.log(`  Overlay no OBS:            ${base}/overlay.html`);
  console.log(`  Meta no OBS:               ${base}/meta.html\n`);
  if (modoTeste) iniciarTeste(); else conectarTikTok();
});

// ---------- TikTok ----------
async function conectarTikTok(tentativa = 1) {
  const { TikTokLiveConnection, WebcastEvent, ControlEvent } = await import('tiktok-live-connector');
  const conexao = new TikTokLiveConnection(config.usuarioTikTok);

  conexao.on(WebcastEvent.CHAT, (d) => {
    receber({
      usuario: d.user?.uniqueId,
      nome: d.user?.nickname,
      texto: d.comment,
      moderador: !!d.userIdentity?.isModeratorOfAnchor,
      seguidor: !!d.userIdentity?.isFollowerOfAnchor,
    });
  });
  conexao.on(WebcastEvent.STREAM_END, () => console.log('Live encerrada.'));
  conexao.on(ControlEvent.DISCONNECTED, () => {
    console.log('Desconectado do TikTok. Tentando de novo em 10s...');
    setTimeout(() => conectarTikTok(1), 10_000);
  });

  try {
    const estado = await conexao.connect();
    console.log(`✅ Conectado na live de @${config.usuarioTikTok} (sala ${estado.roomId})`);
  } catch (e) {
    const espera = Math.min(60, 10 * tentativa);
    console.log(`Não conectou (${e?.constructor?.name || 'erro'}: ${e?.message || e}).`);
    console.log(`  A live precisa estar ABERTA. Tentando de novo em ${espera}s...`);
    setTimeout(() => conectarTikTok(tentativa + 1), espera * 1000);
  }
}

// ---------- Modo teste ----------
function iniciarTeste() {
  console.log('MODO TESTE — digite mensagens como se fosse o chat. Ex.:  !j salve wartin');
  console.log('  Prefixo "@nome " para mudar o usuário. Ex.:  @fulano !j bora ranked\n');
  const rl = readline.createInterface({ input: process.stdin });
  rl.on('line', (linha) => {
    let usuario = 'testador';
    const m = linha.match(/^@(\S+)\s+(.*)$/);
    if (m) { usuario = m[1]; linha = m[2]; }
    receber({ usuario, nome: usuario, texto: linha, seguidor: true });
  });
}
