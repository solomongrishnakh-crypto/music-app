import { getCloudflareContext } from "@opennextjs/cloudflare";

type KvList = {
  keys: Array<{ name: string }>;
  list_complete: boolean;
  cursor?: string;
};

export interface AppKv {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  list(options: { prefix?: string; cursor?: string; limit?: number }): Promise<KvList>;
}

export function appKv(): AppKv {
  const { env } = getCloudflareContext();
  const kv = (env as unknown as { APP_KV?: AppKv }).APP_KV;
  if (!kv) throw new Error("Missing Cloudflare KV binding APP_KV");
  return kv;
}
