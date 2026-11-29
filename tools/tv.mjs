#!/usr/bin/env node
// Wi-Fi remote for the Samsung TV ("Hall TV"), using the TV's own remote-control socket (wss :8002).
// No dependencies: a minimal WebSocket client over Node's tls module.
//
//   node tools/tv.mjs pair                 connect once; the TV asks to allow "Baithak Mac" (press OK)
//   node tools/tv.mjs key KEY_1 KEY_2 ...  press remote keys (KEY_HOME, KEY_RETURN, KEY_UP, KEY_ENTER, KEY_1 ...)
//   node tools/tv.mjs hold KEY_ENTER 1500  long-press a key (the Flipper's TV Remote app turns a held OK into Home)
//   node tools/tv.mjs text 192.168.1.8     type into the focused text field on the TV
//   node tools/tv.mjs apps                 list installed apps (id + name)
//   node tools/tv.mjs launch <appId>       open an app
//
// The token the TV hands back is saved in tools/.tv-token (git-ignored) so it only asks once.
// To revoke: TV Settings > General > External Device Manager > Device Connection Manager > Device List.
import tls from 'node:tls';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = process.env.TV_HOST || '192.168.1.6';
const NAME = Buffer.from('Baithak Mac').toString('base64');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const TOKEN_FILE = path.join(DIR, '.tv-token');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function connect() {
  const token = fs.existsSync(TOKEN_FILE) ? fs.readFileSync(TOKEN_FILE, 'utf8').trim() : '';
  const url = `/api/v2/channels/samsung.remote.control?name=${NAME}` + (token ? `&token=${token}` : '');
  return new Promise((resolve, reject) => {
    const sock = tls.connect({ host: HOST, port: 8002, rejectUnauthorized: false }, () => {
      const key = crypto.randomBytes(16).toString('base64');
      sock.write(`GET ${url} HTTP/1.1\r\nHost: ${HOST}:8002\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`);
    });
    let buf = Buffer.alloc(0), open = false;
    const listeners = [];
    const ws = {
      on: (fn) => listeners.push(fn),
      send(obj) {
        const data = Buffer.from(JSON.stringify(obj));
        const mask = crypto.randomBytes(4);
        let head;
        if (data.length < 126) head = Buffer.from([0x81, 0x80 | data.length]);
        else { head = Buffer.alloc(4); head[0] = 0x81; head[1] = 0x80 | 126; head.writeUInt16BE(data.length, 2); }
        const body = Buffer.from(data.map((b, i) => b ^ mask[i % 4]));
        sock.write(Buffer.concat([head, mask, body]));
      },
      close() { sock.end(); },
    };
    sock.on('data', (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      if (!open) {
        const end = buf.indexOf('\r\n\r\n');
        if (end < 0) return;
        const head = buf.slice(0, end).toString();
        if (!/ 101 /.test(head.split('\r\n')[0])) return reject(new Error('handshake failed: ' + head.split('\r\n')[0]));
        open = true; buf = buf.slice(end + 4); resolve(ws);
      }
      while (buf.length >= 2) { // server frames are unmasked
        let len = buf[1] & 0x7f, off = 2;
        if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); off = 4; }
        else if (len === 127) { if (buf.length < 10) return; len = Number(buf.readBigUInt64BE(2)); off = 10; }
        if (buf.length < off + len) return;
        const op = buf[0] & 0x0f, payload = buf.slice(off, off + len);
        buf = buf.slice(off + len);
        if (op === 1) { let msg; try { msg = JSON.parse(payload.toString()); } catch { msg = payload.toString(); } listeners.forEach((f) => f(msg)); }
        if (op === 8) sock.end();
      }
    });
    sock.on('error', reject);
    sock.setTimeout(45000, () => { sock.destroy(); reject(new Error('timed out (was the prompt on the TV accepted?)')); });
  });
}

// Wait for the TV to accept us; it sends ms.channel.connect (with a token the first time).
async function ready() {
  const ws = await connect();
  await new Promise((resolve, reject) => {
    ws.on((m) => {
      if (m && m.event === 'ms.channel.connect') {
        if (m.data && m.data.token) fs.writeFileSync(TOKEN_FILE, String(m.data.token));
        resolve();
      } else if (m && m.event === 'ms.channel.unauthorized') reject(new Error('the TV said no (denied on screen)'));
    });
  });
  return ws;
}

const press = (ws, key) => ws.send({ method: 'ms.remote.control',
  params: { Cmd: 'Click', DataOfCmd: key, Option: 'false', TypeOfRemote: 'SendRemoteKey' } });

const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === 'pair') {
    console.log('Connecting. If the TV asks to allow "Baithak Mac", press OK on the remote.');
    const ws = await ready();
    console.log('Paired. Token saved:', fs.existsSync(TOKEN_FILE));
    ws.close();
  } else if (cmd === 'key') {
    const ws = await ready();
    for (const k of args) { press(ws, k); console.log('pressed', k); await sleep(Number(process.env.GAP || 600)); }
    await sleep(300); ws.close();
  } else if (cmd === 'hold') { // long-press: hold KEY [ms], e.g. hold KEY_ENTER 1500
    const ws = await ready();
    const key = args[0], ms = Number(args[1] || 1500);
    const send = (c) => ws.send({ method: 'ms.remote.control', params: { Cmd: c, DataOfCmd: key, Option: 'false', TypeOfRemote: 'SendRemoteKey' } });
    send('Press'); await sleep(ms); send('Release');
    console.log('held', key, ms + 'ms');
    await sleep(300); ws.close();
  } else if (cmd === 'text') {
    const ws = await ready();
    ws.send({ method: 'ms.remote.control', params: { Cmd: Buffer.from(args.join(' ')).toString('base64'),
      DataOfCmd: 'base64', TypeOfRemote: 'SendInputString' } });
    await sleep(500);
    ws.send({ method: 'ms.remote.control', params: { TypeOfRemote: 'SendInputEnd' } });
    console.log('typed', args.join(' '));
    await sleep(300); ws.close();
  } else if (cmd === 'apps') {
    const ws = await ready();
    ws.on((m) => {
      if (process.env.DEBUG) console.log(JSON.stringify(m).slice(0, 600));
      if (m && m.event === 'ed.installedApp.get') {
        (m.data.data || []).forEach((a) => console.log(a.appId.padEnd(28), a.name));
        ws.close();
      }
    });
    ws.send({ method: 'ms.channel.emit', params: { event: 'ed.installedApp.get', to: 'host' } });
    await sleep(6000); ws.close();
  } else if (cmd === 'launch') {
    const ws = await ready();
    ws.send({ method: 'ms.channel.emit', params: { event: 'ed.apps.launch', to: 'host',
      data: { appId: args[0], action_type: args[1] || 'DEEP_LINK' } } });
    console.log('asked to open', args[0]);
    await sleep(800); ws.close();
  } else {
    console.log('usage: pair | key KEY_... | text <string> | apps | launch <appId>');
  }
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}
