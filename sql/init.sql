-- הרחבות שימושיות (אופציונלי)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- טבלת הודעות צ'אט כללית עם מטא-דאטה רלוונטית
CREATE TABLE IF NOT EXISTS chat_messages (
  id           BIGSERIAL PRIMARY KEY,
  platform     TEXT NOT NULL DEFAULT 'twitch',
  channel      TEXT NOT NULL,               -- שם הערוץ (למשל: "xqc")
  room_id      TEXT,                        -- tags["room-id"]
  channel_id   TEXT,                        -- אם נרצה למפות מזהה ערוץ טוויץ'

  message_id   TEXT UNIQUE,                 -- tags["id"] — מזהה ייחודי להודעה
  user_id      TEXT,                        -- tags["user-id"]
  username     TEXT,                        -- tags.username
  display_name TEXT,                        -- tags["display-name"]
  text         TEXT NOT NULL,

  sent_unix_ms BIGINT NOT NULL,             -- tags["tmi-sent-ts"] (מילישניות)
  sent_at      TIMESTAMPTZ GENERATED ALWAYS AS (to_timestamp(sent_unix_ms/1000.0)) STORED,

  is_mod       BOOLEAN,
  is_sub       BOOLEAN,
  is_vip       BOOLEAN,
  color        TEXT,
  badges       JSONB,
  emotes       JSONB,
  raw_tags     JSONB,

  inserted_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- אינדקסים שימושיים
CREATE INDEX IF NOT EXISTS idx_chat_messages_channel_time
  ON chat_messages (channel, sent_at);

CREATE INDEX IF NOT EXISTS idx_chat_messages_sent_unix_ms
  ON chat_messages (sent_unix_ms);