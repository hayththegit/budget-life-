export const STORAGE_KEY = "budget-life-data";
export const SCHEMA_VERSION = 1;

function isValidCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function createDefaultData() {
  const today = new Date();
  const payday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
  const toDate = date => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };
  return {
    schemaVersion: SCHEMA_VERSION,
    settings: { openingBalance: 0, periodStart: toDate(today), payday: toDate(payday), dailyTarget: 0 },
    transactions: [],
    reservations: []
  };
}

export function validateData(data) {
  if (!data || typeof data !== "object" || data.schemaVersion !== SCHEMA_VERSION) {
    throw new Error("Format de sauvegarde non reconnu.");
  }
  if (!data.settings || !Array.isArray(data.transactions) || !Array.isArray(data.reservations)) {
    throw new Error("Structure de données invalide.");
  }
  const numeric = Number(data.settings.openingBalance);
  if (!Number.isFinite(numeric) || numeric < 0) throw new Error("Solde de départ invalide.");
  if (!isValidCalendarDate(data.settings.periodStart)) throw new Error("Date de début du cycle invalide.");
  if (!isValidCalendarDate(data.settings.payday)) throw new Error("Date de rentrée invalide.");
  if (data.settings.periodStart > data.settings.payday) throw new Error("Le début du cycle doit précéder la date de rentrée.");
  const dailyTarget = Number(data.settings.dailyTarget);
  if (!Number.isFinite(dailyTarget) || dailyTarget < 0) throw new Error("Objectif quotidien invalide.");
  const ids = new Set();
  for (const item of [...data.transactions, ...data.reservations]) {
    if (!item || typeof item.id !== "string" || ids.has(item.id)) throw new Error("Identifiant manquant ou dupliqué.");
    ids.add(item.id);
    if (!Number.isFinite(Number(item.amount)) || Number(item.amount) <= 0) throw new Error("Montant invalide.");
  }
  for (const transaction of data.transactions) {
    if (!["income", "expense"].includes(transaction.type)) throw new Error("Type d’opération invalide.");
    if (!isValidCalendarDate(transaction.date)) throw new Error("Date d’opération invalide.");
  }
  for (const reservation of data.reservations) {
    if (!["unpaid", "paid"].includes(reservation.status)) throw new Error("Statut de réservation invalide.");
    if (!isValidCalendarDate(reservation.dueDate)) throw new Error("Date d’échéance invalide.");
  }
  return data;
}

export class StorageLoadError extends Error {
  constructor(message, cause) {
    super(message, { cause });
    this.name = "StorageLoadError";
  }
}

export function loadData() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    throw new StorageLoadError(
      "Impossible d’accéder à la sauvegarde locale. Aucune donnée n’a été modifiée. Rétablis l’accès au stockage puis recharge la page.",
      error
    );
  }
  if (raw === null) return createDefaultData();
  try {
    return validateData(JSON.parse(raw));
  } catch (error) {
    throw new StorageLoadError(
      "La sauvegarde locale est illisible ou invalide. Aucune donnée n’a été modifiée. Ne réinitialise pas le stockage ; restaure l’accès ou récupère une sauvegarde valide.",
      error
    );
  }
}

export function saveData(data) {
  validateData(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportData(data) {
  return JSON.stringify(data, null, 2);
}

export function importData(text) {
  return validateData(JSON.parse(text));
}
