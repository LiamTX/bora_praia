const TIME_ZONE = "America/Sao_Paulo";

export function localDate(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function isDateString(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  );
}

export function addDays(date: string, amount: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + amount))
    .toISOString()
    .slice(0, 10);
}

export function sanitizeDate(value: string | undefined, today: string): string {
  if (!value || !isDateString(value) || value < today || value > addDays(today, 6)) {
    return today;
  }
  return value;
}

export function weekendDate(today: string): string {
  const day = new Date(`${today}T12:00:00Z`).getUTCDay();
  if (day === 0 || day === 6) return today;
  return addDays(today, 6 - day);
}

export function formatDate(date: string, style: "short" | "long" = "long"): string {
  const value = new Date(`${date}T12:00:00Z`);
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    weekday: style === "long" ? "long" : "short",
    day: "2-digit",
    month: style === "long" ? "long" : "short",
  }).format(value);
}

export function formatDayLabel(date: string, today: string): string {
  if (date === today) return "Hoje";
  if (date === addDays(today, 1)) return "Amanhã";
  return formatDate(date, "short").replaceAll(".", "");
}

export function formatUpdatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Horário não disponível";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
