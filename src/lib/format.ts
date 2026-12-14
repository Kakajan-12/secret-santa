export function formatDate(d: string | null) {
  if (!d) return null;
  return new Date(`${d}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

export function formatPrice(p: number | null) {
  return p == null ? null : `${p.toLocaleString("ru-RU")} ₽`;
}
