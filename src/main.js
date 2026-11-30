import { calculateBudget, formatMoney, localDateString } from "./budget.js";
import { createDefaultData, loadData, saveData, exportData, importData } from "./storage.js";

let data;
let storageLoadError = null;
try {
  data = loadData();
} catch (error) {
  storageLoadError = error;
}
const $ = selector => document.querySelector(selector);

if (storageLoadError) {
  const panel = document.createElement("main");
  panel.setAttribute("role", "alert");
  panel.style.cssText = "max-width:42rem;margin:12vh auto;padding:2rem;font:16px/1.5 system-ui,sans-serif;color:#202124";
  const heading = document.createElement("h1");
  heading.textContent = "Sauvegarde locale inaccessible";
  const message = document.createElement("p");
  message.textContent = storageLoadError.message;
  const reload = document.createElement("button");
  reload.type = "button";
  reload.textContent = "Réessayer";
  reload.addEventListener("click", () => window.location.reload());
  panel.append(heading, message, reload);
  document.body.replaceChildren(panel);
} else {
const money = formatMoney;
const today = localDateString();

function uid() {
  return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(notify.timer);
  notify.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}
function persist() {
  try { saveData(data); }
  catch (error) { notify(error.message || "Enregistrement impossible."); return false; }
  render();
  return true;
}
function render() {
  const totals = calculateBudget(data, today);
  $("#spendable-value").textContent = money(totals.spendable);
  $("#spendable-value").classList.toggle("negative", totals.isOverdrawn);
  $("#balance-note").textContent = totals.isOverdrawn ? "Attention : les obligations dépassent le disponible." : "Après dépenses payées et réservations impayées";
  $("#income-value").textContent = money(totals.receivedIncome);
  $("#spent-value").textContent = money(totals.paidExpenses);
  $("#reserved-value").textContent = money(totals.unpaidReservations);
  $("#days-left").textContent = totals.daysRemaining ? `${totals.daysRemaining} jours jusqu’à la rentrée` : "Échéance atteinte ou passée";
  $("#daily-cap").textContent = `${money(totals.dailyCap)} / jour`;
  $("#target-label").textContent = `Objectif : ${money(totals.plannedDailyTarget)} / jour`;
  $("#period-label").textContent = `${data.settings.periodStart} → ${data.settings.payday}`;
  const plannedBase = Number(data.settings.openingBalance) + totals.receivedIncome;
  const committed = totals.paidExpenses + totals.unpaidReservations;
  const percent = plannedBase > 0 ? Math.min(100, Math.max(0, committed / plannedBase * 100)) : 0;
  $("#usage-percent").textContent = `${Math.round(percent)} %`;
  $("#usage-bar").style.width = `${percent}%`;
  $("#daily-insight").textContent = totals.isOverdrawn
    ? `Déficit de ${money(Math.abs(totals.spendable))}. Réduis les dépenses ou ajuste les réservations.`
    : totals.daysRemaining === 0
      ? "Date de rentrée atteinte ou dépassée. Mets à jour la prochaine date pour calculer un plafond quotidien."
      : totals.dailyCap < totals.plannedDailyTarget && totals.plannedDailyTarget > 0
        ? `Ton plafond prudent est inférieur à ton objectif de ${money(totals.plannedDailyTarget - totals.dailyCap)} par jour.`
        : `Tu peux viser jusqu’à ${money(totals.dailyCap)} par jour selon les données saisies.`;
  renderTransactions();
  renderReservations();
  fillSettings();
}
function renderTransactions() {
  const list = [...data.transactions].sort((a,b) => b.date.localeCompare(a.date));
  $("#transactions-list").innerHTML = list.length ? list.map(item => `
    <div class="list-row">
      <span class="list-icon ${item.type}">${item.type === "income" ? "↗" : "↘"}</span>
      <div class="list-main"><strong>${escapeHtml(item.description)}</strong><small>${escapeHtml(item.category)} · ${escapeHtml(item.date)}</small></div>
      <strong class="list-amount ${item.type}">${item.type === "income" ? "+" : "−"}${money(item.amount)}</strong>
      <button class="mini-delete" data-delete-transaction="${escapeHtml(item.id)}" aria-label="Supprimer cette opération">×</button>
    </div>`).join("") : '<p class="empty-state">Aucune opération pour le moment.</p>';
}
function renderReservations() {
  const list = [...data.reservations].sort((a,b) => a.dueDate.localeCompare(b.dueDate));
  $("#reservations-list").innerHTML = list.length ? list.map(item => `
    <div class="reservation-row ${item.status === "paid" ? "is-paid" : ""}">
      <div class="reservation-main"><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.dueDate)} · ${item.status === "paid" ? "Payé" : "À payer"}</small></div>
      <strong>${money(item.amount)}</strong>
      <div class="reservation-actions">
        ${item.status === "unpaid" ? `<button class="mini-action" data-pay-reservation="${escapeHtml(item.id)}">Marquer payé</button>` : ""}
        <button class="mini-delete" data-delete-reservation="${escapeHtml(item.id)}" aria-label="Supprimer cette réservation">×</button>
      </div>
    </div>`).join("") : '<p class="empty-state">Aucune réservation.</p>';
}
function fillSettings() {
  const form = $("#settings-form");
  for (const key of ["openingBalance","periodStart","payday","dailyTarget"]) form.elements[key].value = data.settings[key] ?? "";
}
$("#settings-toggle").addEventListener("click", () => $("#settings-panel").classList.toggle("hidden"));
$("#settings-close").addEventListener("click", () => $("#settings-panel").classList.add("hidden"));
$("#settings-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const openingBalance = Number(form.get("openingBalance"));
  const dailyTarget = Number(form.get("dailyTarget"));
  const periodStart = String(form.get("periodStart"));
  const payday = String(form.get("payday"));
  if (openingBalance < 0 || dailyTarget < 0 || !periodStart || !payday || periodStart > payday) return notify("Vérifie les paramètres.");
  const previousSettings = data.settings;
  data.settings = { openingBalance, dailyTarget, periodStart, payday };
  if (!persist()) {
    data.settings = previousSettings;
    const status = $("#settings-save-status");
    status.textContent = "Modifications non enregistrées. Rétablis l’accès au stockage puis réessaie.";
    status.hidden = false;
    return;
  }
  const status = $("#settings-save-status");
  status.textContent = "";
  status.hidden = true;
  $("#settings-panel").classList.add("hidden");
  notify("Paramètres enregistrés.");
});
$("#transaction-form").elements.date.value = today;
$("#transaction-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const amount = Number(form.get("amount"));
  if (!Number.isFinite(amount) || amount <= 0) return notify("Saisis un montant valide.");
  data.transactions.push({ id:uid(), type:String(form.get("type")), amount, category:String(form.get("category")), description:String(form.get("description")).trim(), date:String(form.get("date")) });
  if (!persist()) { data.transactions.pop(); return; }
  event.currentTarget.reset();
  event.currentTarget.elements.date.value = today;
  notify("Opération ajoutée.");
});
$("#reservation-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const amount = Number(form.get("amount"));
  if (!Number.isFinite(amount) || amount <= 0) return notify("Saisis un montant valide.");
  data.reservations.push({ id:uid(), label:String(form.get("label")).trim(), amount, dueDate:String(form.get("dueDate")), status:"unpaid", paidTransactionId:null });
  if (!persist()) { data.reservations.pop(); return; }
  event.currentTarget.reset();
  notify("Somme réservée.");
});
document.addEventListener("click", event => {
  const payId = event.target.closest("[data-pay-reservation]")?.dataset.payReservation;
  const deleteTransactionId = event.target.closest("[data-delete-transaction]")?.dataset.deleteTransaction;
  const deleteReservationId = event.target.closest("[data-delete-reservation]")?.dataset.deleteReservation;
  if (payId) {
    const reservation = data.reservations.find(item => item.id === payId);
    if (reservation && reservation.status === "unpaid") {
      const transaction = { id:uid(), type:"expense", amount:reservation.amount, category:"Autres", description:reservation.label, date:today, reservationId:reservation.id };
      data.transactions.push(transaction);
      reservation.status = "paid";
      reservation.paidTransactionId = transaction.id;
      if (!persist()) {
        data.transactions.pop();
        reservation.status = "unpaid";
        reservation.paidTransactionId = null;
        return;
      }
      notify("Réservation marquée comme payée.");
    }
  } else if (deleteTransactionId) {
    const previousTransactions = data.transactions;
    const previousReservations = data.reservations.map(item => ({ ...item }));
    const transaction = data.transactions.find(item => item.id === deleteTransactionId);
    if (transaction?.reservationId) {
      const reservation = data.reservations.find(item => item.id === transaction.reservationId);
      if (reservation) { reservation.status = "unpaid"; reservation.paidTransactionId = null; }
    }
    data.transactions = data.transactions.filter(item => item.id !== deleteTransactionId);
    if (!persist()) {
      data.transactions = previousTransactions;
      data.reservations = previousReservations;
      return;
    }
  } else if (deleteReservationId) {
    if (!confirm("Supprimer cette réservation ?")) return;
    const previousTransactions = data.transactions;
    const previousReservations = data.reservations;
    const reservation = data.reservations.find(item => item.id === deleteReservationId);
    if (reservation?.paidTransactionId) data.transactions = data.transactions.filter(item => item.id !== reservation.paidTransactionId);
    data.reservations = data.reservations.filter(item => item.id !== deleteReservationId);
    if (!persist()) {
      data.transactions = previousTransactions;
      data.reservations = previousReservations;
      return;
    }
  }
});
$("#export-button").addEventListener("click", () => {
  const blob = new Blob([exportData(data)], { type:"application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `budget-life-${today}.json`;
  link.click();
  URL.revokeObjectURL(url);
  notify("Sauvegarde exportée.");
});
$("#import-input").addEventListener("change", async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const parsed = importData(await file.text());
    if (!confirm("Remplacer toutes les données actuelles par cette sauvegarde ?")) return;
    const previousData = data;
    data = parsed;
    if (!persist()) { data = previousData; return; }
    notify("Sauvegarde importée.");
  } catch (error) { notify(error.message || "Fichier invalide."); }
  finally { event.target.value = ""; }
});
$("#reset-button").addEventListener("click", () => {
  if (!confirm("Effacer toutes les données Budget Life enregistrées sur cet appareil ? Cette action est irréversible sans sauvegarde.")) return;
  const previousData = data;
  data = createDefaultData();
  if (!persist()) { data = previousData; return; }
  notify("Données locales réinitialisées.");
});
render();
}
