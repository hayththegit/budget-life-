export function sumAmounts(items, predicate = () => true) {
  return items.filter(predicate).reduce((total, item) => total + Number(item.amount || 0), 0);
}

function parseCalendarDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.getTime();
}

function isWithinCycle(value, periodStart, payday) {
  const date = parseCalendarDate(value);
  const start = parseCalendarDate(periodStart);
  const end = parseCalendarDate(payday);
  return date !== null && start !== null && end !== null && start <= end && date >= start && date <= end;
}

export function daysUntilPayday(today, payday) {
  const start = parseCalendarDate(today);
  const end = parseCalendarDate(payday);
  if (start === null || end === null || end < start) return 0;
  return Math.round((end - start) / 86400000) + 1;
}

export function calculateBudget(data, today = localDateString(new Date())) {
  const { periodStart, payday } = data.settings;
  const isTransactionInCycle = item => isWithinCycle(item.date, periodStart, payday);
  const receivedIncome = sumAmounts(data.transactions, item =>
    item.type === "income" && item.status !== "planned" && item.received !== false && isTransactionInCycle(item)
  );
  const paidExpenses = sumAmounts(data.transactions, item =>
    item.type === "expense" && isTransactionInCycle(item)
  );
  // Overdue reservations remain commitments; reservations due after payday belong to a later cycle.
  const unpaidReservations = sumAmounts(data.reservations, item =>
    item.status === "unpaid" && parseCalendarDate(item.dueDate) !== null && parseCalendarDate(item.dueDate) <= parseCalendarDate(payday)
  );
  const spendable = Number(data.settings.openingBalance || 0) + receivedIncome - paidExpenses - unpaidReservations;
  const daysRemaining = daysUntilPayday(today, payday);
  const dailyCap = daysRemaining > 0 ? Math.max(0, spendable / daysRemaining) : 0;
  return {
    receivedIncome,
    paidExpenses,
    unpaidReservations,
    spendable,
    daysRemaining,
    dailyCap,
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
