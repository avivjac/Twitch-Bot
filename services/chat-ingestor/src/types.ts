export type ChatInsert = {
  platform: 'twitch';
  channel: string;
  room_id?: string | null;
  channel_id?: string | null;
  message_id?: string | null;
  user_id?: string | null;
  username?: string | null;
  display_name?: string | null;
  text: string;
  sent_unix_ms: number; // Unix ms
  is_mod?: boolean | null;
  is_sub?: boolean | null;
  is_vip?: boolean | null;
  color?: string | null;
  badges?: any;
  emotes?: any;
  raw_tags?: any;
};