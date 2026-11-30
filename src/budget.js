export function sumAmounts(items, predicate = () => true) {
  return items.filter(predicate).reduce((total, item) => total + Number(item.amount || 0), 0);
}

export function daysUntilPayday(today, payday) {
  const start = parseLocalDate(today);
  const end = parseLocalDate(payday);
  if (!start || !end || end < start) return 0;
  return Math.floor((end - start) / 86400000) + 1;
}

function parseLocalDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? new Date(year, month - 1, day).getTime()
    : null;
}

export function calculateBudget(data, today = localDateString(new Date())) {
  const receivedIncome = sumAmounts(data.transactions, item => item.type === "income");
  const paidExpenses = sumAmounts(data.transactions, item => item.type === "expense");
  const unpaidReservations = sumAmounts(data.reservations, item => item.status === "unpaid");
  const reservedPaid = sumAmounts(data.reservations, item => item.status === "paid");
  const spendable = Number(data.settings.openingBalance || 0) + receivedIncome - paidExpenses - unpaidReservations;
  const daysRemaining = daysUntilPayday(today, data.settings.payday);
  const dailyCap = daysRemaining > 0 ? Math.max(0, spendable / daysRemaining) : Math.max(0, spendable);
  const availableBeforeReservations = Number(data.settings.openingBalance || 0) + receivedIncome - paidExpenses;
  return {
    receivedIncome,
    paidExpenses,
    unpaidReservations,
    reservedPaid,
    spendable,
    daysRemaining,
    dailyCap,
    availableBeforeReservations,
    isOverdrawn: spendable < 0,
    plannedDailyTarget: Number(data.settings.dailyTarget || 0)
  };
}

export function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatMoney(value) {
  return new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 2 }).format(value) + " DH";
}
