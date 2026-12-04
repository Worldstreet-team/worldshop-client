const DATE = new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', timeZone: 'Africa/Lagos' });
export const when = (iso: string | null) => (iso ? DATE.format(new Date(iso)) : '');
export const count = (n: number) => n.toLocaleString('en-NG');
export const plural = (n: number, one: string, many = `${one}s`) => `${count(n)} ${n === 1 ? one : many}`;
export const replyTime = (mins: number | null) =>
  mins == null ? null : mins < 60 ? `${mins} min` : mins < 1440 ? `${Math.round(mins / 60)} hr` : `${Math.round(mins / 1440)} days`;
