export function logSafeEvent(event: string, detail: string): void {
  console.error(JSON.stringify({ event, detail }));
}
