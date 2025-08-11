import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

export const pool = new Pool({ connectionString });

export async function insertChat(row: import('./types').ChatInsert) {
  const q = `
    INSERT INTO chat_messages (
      platform, channel, room_id, channel_id, message_id, user_id,
      username, display_name, text, sent_unix_ms,
      is_mod, is_sub, is_vip, color, badges, emotes, raw_tags
    ) VALUES (
      $1,$2,$3,$4,$5,$6,
      $7,$8,$9,$10,
      $11,$12,$13,$14,$15,$16,$17
    )
    ON CONFLICT (message_id) DO NOTHING
    RETURNING id
  `;

  const values = [
    row.platform,
    row.channel,
    row.room_id ?? null,
    row.channel_id ?? null,
    row.message_id ?? null,
    row.user_id ?? null,
    row.username ?? null,
    row.display_name ?? null,
    row.text,
    row.sent_unix_ms,
    row.is_mod ?? null,
    row.is_sub ?? null,
    row.is_vip ?? null,
    row.color ?? null,
    row.badges ?? null,
    row.emotes ?? null,
    row.raw_tags ?? null
  ];

  const res = await pool.query(q, values);
  return res.rows[0]?.id as number | undefined;
}