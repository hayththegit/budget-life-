import test from "node:test";
import assert from "node:assert/strict";
import { calculateBudget, daysUntilPayday } from "../src/budget.js";

const base = {
  settings: { openingBalance: 1000, payday: "2026-12-10", dailyTarget: 50 },
  transactions: [],
  reservations: []
};

test("available money subtracts paid expenses and unpaid reservations", () => {
  const result = calculateBudget({ ...base, transactions: [{ type:"expense", amount:200 }], reservations: [{ status:"unpaid", amount:150 }] }, "2026-12-01");
  assert.equal(result.spendable, 650);
  assert.equal(result.paidExpenses, 200);
  assert.equal(result.unpaidReservations, 150);
});

test("received income counts; planned income does not", () => {
  const result = calculateBudget({ ...base, transactions: [{ type:"income", amount:300, status:"received" }, { type:"income", amount:500, status:"planned" }] }, "2026-12-01");
  assert.equal(result.receivedIncome, 300);
  assert.equal(result.spendable, 1300);
});

test("marking a reservation paid moves it from reserved to spent exactly once", () => {
  const unpaid = calculateBudget({ ...base, reservations:[{status:"unpaid",amount:250}] }, "2026-12-01");
  const paid = calculateBudget({ ...base, transactions:[{type:"expense",amount:250}], reservations:[{status:"paid",amount:250}] }, "2026-12-01");
  assert.equal(unpaid.spendable, 750);
  assert.equal(paid.spendable, 750);
});

test("negative available balance is preserved and flagged", () => {
  const result = calculateBudget({ ...base, reservations:[{status:"unpaid",amount:1200}] }, "2026-12-01");
  assert.equal(result.spendable, -200);
  assert.equal(result.isOverdrawn, true);
  assert.equal(result.dailyCap, 0);
});

test("payday is counted inclusively and past payday returns zero days", () => {
  assert.equal(daysUntilPayday("2026-12-01","2026-12-10"), 10);
  assert.equal(daysUntilPayday("2026-12-10","2026-12-10"), 1);
  assert.equal(daysUntilPayday("2026-12-11","2026-12-10"), 0);
});

test("daily cap is zero when payday has passed", () => {
  const result = calculateBudget(base, "2026-12-11");
  assert.equal(result.daysRemaining, 0);
  assert.equal(result.dailyCap, 0);
});

test("invalid calendar dates are rejected", () => {
  assert.equal(daysUntilPayday("2026-02-30","2026-03-10"), 0);
});

test("zero balance with no expenses remains zero", () => {
  const result = calculateBudget({ ...base, settings:{...base.settings,openingBalance:0} }, "2026-12-01");
  assert.equal(result.spendable, 0);
  assert.equal(result.dailyCap, 0);
});
