import test from "node:test";
import assert from "node:assert/strict";
import { calculateBudget, daysUntilPayday } from "../src/budget.js";
import { importData } from "../src/storage.js";

const base = {
  settings: { openingBalance: 1000, periodStart: "2026-12-01", payday: "2026-12-10", dailyTarget: 50 },
  transactions: [],
  reservations: []
};

test("available money subtracts cycle expenses and unpaid commitments due by payday", () => {
  const result = calculateBudget({
    ...base,
    transactions: [{ type:"expense", amount:200, date:"2026-12-03" }],
    reservations: [{ status:"unpaid", amount:150, dueDate:"2026-12-08" }]
  }, "2026-12-01");
  assert.equal(result.spendable, 650);
  assert.equal(result.paidExpenses, 200);
  assert.equal(result.unpaidReservations, 150);
});

test("received income counts; planned income does not", () => {
  const result = calculateBudget({
    ...base,
    transactions: [
      { type:"income", amount:300, status:"received", date:"2026-12-04" },
      { type:"income", amount:500, status:"planned", date:"2026-12-05" }
    ]
  }, "2026-12-01");
  assert.equal(result.receivedIncome, 300);
  assert.equal(result.spendable, 1300);
});

test("transactions before and after the current cycle are excluded", () => {
  const result = calculateBudget({
    ...base,
    transactions: [
      { type:"income", amount:400, date:"2026-11-30" },
      { type:"income", amount:100, date:"2026-12-01" },
      { type:"expense", amount:50, date:"2026-12-10" },
      { type:"expense", amount:700, date:"2026-12-11" }
    ]
  }, "2026-12-01");
  assert.equal(result.receivedIncome, 100);
  assert.equal(result.paidExpenses, 50);
  assert.equal(result.spendable, 1050);
});

test("reservations overdue or due by payday count; later reservations do not", () => {
  const result = calculateBudget({
    ...base,
    reservations: [
      { status:"unpaid", amount:100, dueDate:"2026-11-28" },
      { status:"unpaid", amount:200, dueDate:"2026-12-10" },
      { status:"unpaid", amount:300, dueDate:"2026-12-11" },
      { status:"paid", amount:400, dueDate:"2026-12-05" }
    ]
  }, "2026-12-01");
  assert.equal(result.unpaidReservations, 300);
  assert.equal(result.spendable, 700);
});

test("transactions with missing or invalid dates are excluded", () => {
  const result = calculateBudget({
    ...base,
    transactions: [
      { type:"expense", amount:100 },
      { type:"expense", amount:200, date:"2026-02-30" }
    ]
  }, "2026-12-01");
  assert.equal(result.paidExpenses, 0);
  assert.equal(result.spendable, 1000);
});

test("marking a reservation paid moves it from reserved to spent exactly once", () => {
  const unpaid = calculateBudget({ ...base, reservations:[{status:"unpaid",amount:250,dueDate:"2026-12-05"}] }, "2026-12-01");
  const paid = calculateBudget({
    ...base,
    transactions:[{type:"expense",amount:250,date:"2026-12-05"}],
    reservations:[{status:"paid",amount:250,dueDate:"2026-12-05"}]
  }, "2026-12-01");
  assert.equal(unpaid.spendable, 750);
  assert.equal(paid.spendable, 750);
});

test("negative available balance is preserved and flagged", () => {
  const result = calculateBudget({ ...base, reservations:[{status:"unpaid",amount:1200,dueDate:"2026-12-05"}] }, "2026-12-01");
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

test("calendar date parsing accepts leap-year boundaries", () => {
  assert.equal(daysUntilPayday("2024-02-28", "2024-03-01"), 3);
  assert.equal(daysUntilPayday("2025-02-28", "2025-03-01"), 2);
});

const validBackup = {
  schemaVersion: 1,
  settings: { openingBalance: 1000, periodStart: "2026-12-01", payday: "2026-12-10", dailyTarget: 50 },
  transactions: [],
  reservations: []
};

test("backup import rejects invalid cycle dates, reversed cycles, and invalid daily targets", () => {
  const invalidBackups = [
    { ...validBackup, settings: { ...validBackup.settings, periodStart: "2026-02-30" } },
    { ...validBackup, settings: { ...validBackup.settings, payday: "not-a-date" } },
    { ...validBackup, settings: { ...validBackup.settings, periodStart: "2026-12-11", payday: "2026-12-10" } },
    { ...validBackup, settings: { ...validBackup.settings, dailyTarget: -1 } },
    { ...validBackup, settings: { ...validBackup.settings, dailyTarget: "not-a-number" } }
  ];
  for (const backup of invalidBackups) {
    assert.throws(() => importData(JSON.stringify(backup)));
  }
});

test("backup import rejects transactions and reservations with invalid dates", () => {
  const badTransaction = {
    ...validBackup,
    transactions: [{ id: "tx-1", type: "expense", amount: 10, date: "2026-02-30" }]
  };
  const missingReservationDate = {
    ...validBackup,
    reservations: [{ id: "res-1", status: "unpaid", amount: 10 }]
  };
  assert.throws(() => importData(JSON.stringify(badTransaction)));
  assert.throws(() => importData(JSON.stringify(missingReservationDate)));
});

test("backup import accepts valid leap-day dates", () => {
  const backup = {
    ...validBackup,
    settings: { ...validBackup.settings, periodStart: "2024-02-28", payday: "2024-03-01" },
    transactions: [{ id: "tx-1", type: "expense", amount: 10, date: "2024-02-29" }],
    reservations: [{ id: "res-1", status: "unpaid", amount: 5, dueDate: "2024-03-01" }]
  };
  assert.doesNotThrow(() => importData(JSON.stringify(backup)));
});

test("date parsing handles years below 100 without a 1900 offset", () => {
  assert.equal(daysUntilPayday("0099-12-30", "0100-01-02"), 4);
});
