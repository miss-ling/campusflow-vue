const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export function toISODate(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(value) {
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatMonthDay(value) {
  const date = parseLocalDate(value);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatLongDate(value = new Date()) {
  const date = value instanceof Date ? value : parseLocalDate(value);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${WEEKDAYS[date.getDay()]}`;
}

export function daysFromToday(value, today = new Date()) {
  const target = parseLocalDate(value).setHours(0, 0, 0, 0);
  const base = parseLocalDate(toISODate(today)).setHours(0, 0, 0, 0);
  return Math.round((target - base) / 86400000);
}

export function describeDue(value, status, today = new Date()) {
  if (status === "done") return { tone: "muted", label: `${formatMonthDay(value)} 已完成` };
  const diff = daysFromToday(value, today);
  if (diff < 0) return { tone: "danger", label: `已逾期 ${Math.abs(diff)} 天` };
  if (diff === 0) return { tone: "warning", label: "今天截止" };
  if (diff === 1) return { tone: "warning", label: "明天截止" };
  return { tone: "normal", label: `${formatMonthDay(value)} 截止` };
}

export function greetingByHour(hour = new Date().getHours()) {
  if (hour < 6) return "夜深了";
  if (hour < 11) return "早上好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
}
