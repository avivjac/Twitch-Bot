import 'dotenv/config';
import tmi from 'tmi.js';
import { insertChat } from './db.js';
import type { ChatInsert } from './types.js';

const username = process.env.TWITCH_USERNAME;
const password = process.env.TWITCH_OAUTH_TOKEN; // מתחיל ב-"oauth:"
const channelsEnv = process.env.TWITCH_CHANNELS;

if (!username || !password || !channelsEnv) {
  throw new Error('Missing TWITCH_USERNAME / TWITCH_OAUTH_TOKEN / TWITCH_CHANNELS in env');
}

const channels = channelsEnv
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)
  .map(name => (name.startsWith('#') ? name : `#${name}`));

const client = new tmi.Client({
  options: { debug: false },
  connection: { reconnect: true, secure: true },
  identity: { username, password },
  channels
});

client.on('connected', (addr, port) => {
  console.log(`[tmi] connected to ${addr}:${port}, channels: ${channels.join(', ')}`);
});

client.on('disconnected', (reason) => {
  console.warn(`[tmi] disconnected: ${reason}`);
});

client.on('message', async (channel, tags, message, self) => {
  if (self) return; // ignore messages from the bot itself

  try {
    const sentTsMs = Number(tags['tmi-sent-ts'] ?? Date.now());
    const row: ChatInsert = {
      platform: 'twitch',
      channel: channel.replace(/^#/, ''),
      room_id: (tags as any)['room-id'] ?? null,
      channel_id: null, // אפשר למלא מאוחר יותר דרך Helix API אם צריך
      message_id: (tags as any)['id'] ?? null,
      user_id: (tags as any)['user-id'] ?? null,
      username: tags.username ?? null,
      display_name: (tags as any)['display-name'] ?? null,
      text: message,
      sent_unix_ms: sentTsMs,
      is_mod: Boolean((tags as any).mod),
      is_sub: Boolean((tags as any).subscriber),
      is_vip: Array.isArray((tags as any).badges)
        ? ((tags as any).badges as any[]).some((b: any) => b?.vip)
        : typeof (tags as any).badges === 'object'
          ? Object.prototype.hasOwnProperty.call((tags as any).badges, 'vip')
          : false,
      color: (tags as any).color ?? null,
      badges: (tags as any).badges ?? null,
      emotes: (tags as any).emotes ?? null,
      raw_tags: tags
    };

    const id = await insertChat(row);
    if (id) {
      // הודעה נשמרה
    }
  } catch (err) {
    console.error('[ingest] failed to insert chat message', err);
  }
});

client.connect().catch(err => {
  console.error('[tmi] connect error', err);
  process.exit(1);
});