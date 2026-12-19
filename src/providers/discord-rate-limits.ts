export function discordRoute(method: string, path: string) {
  const resource = /^\/(?:channels|guilds)\/\d+/.exec(path)?.[0] ?? '';
  const template = path.replace(/\?.*$/, '').replace(/\/\d+/g, '/:id');
  return { resource, key: `${resource}:${method} ${template}` };
}

type Route = ReturnType<typeof discordRoute>;
const STORAGE_KEY = 'discord-route-limits';

export class DiscordRateLimits {
  private readonly storage: SyncKvStorage;
  private readonly buckets = new Map<string, string>();
  private readonly blocked: Map<string, number>;

  constructor(storage: SyncKvStorage) {
    this.storage = storage;
    this.blocked =
      storage.get<Map<string, number>>(STORAGE_KEY) ??
      new Map<string, number>();
  }

  remaining(route: Route): number {
    const until = this.blocked.get(route.key);
    return until === undefined ? 0 : Math.max(0, until - Date.now());
  }

  observe(route: Route, bucket: string | null, retryAfterMs?: number): void {
    if (bucket) this.buckets.set(route.key, `${route.resource}:${bucket}`);
    if (retryAfterMs === undefined) return;

    const now = Date.now();
    for (const [key, until] of this.blocked) {
      if (until <= now) this.blocked.delete(key);
    }
    const until = Math.max(
      now + retryAfterMs,
      this.blocked.get(route.key) ?? 0,
    );
    const group = this.buckets.get(route.key);
    if (group === undefined) {
      this.blocked.set(route.key, until);
    } else {
      for (const [key, known] of this.buckets) {
        if (group === known)
          this.blocked.set(key, Math.max(until, this.blocked.get(key) ?? 0));
      }
    }
    this.storage.put(STORAGE_KEY, this.blocked);
  }
}
