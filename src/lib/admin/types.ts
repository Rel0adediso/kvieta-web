export interface Statement {
  bind(...values: unknown[]): Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}
export interface Database {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown[]>;
}
export type AdminEnv = {
  INBOX_DB?: Database;
  INBOX_ENCRYPTION_KEY?: string;
  ADMIN_PASSWORD_HASH?: string;
  RESEND_API_KEY?: string;
  AI?: {
    run(model: string, input: Record<string, unknown>): Promise<unknown>;
  };
  ADMIN_RATE_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
  LOCAL_PREVIEW?: string;
};
export type Attachment = { content: string; type: string; filename: string };
export type Participant = { name: string; email: string; subject: string };
export type MessageBody = { text: string; attachments?: Attachment[]; providerId?: string };
export type ThreadRow = {
  id: string;
  participant: string;
  topic: string;
  mailbox: string;
  status: string;
  unread: number;
  starred: number;
  created_at: number;
  updated_at: number;
};
export type MessageRow = {
  id: string;
  thread_id: string;
  direction: string;
  state: string;
  created_at: number;
};
