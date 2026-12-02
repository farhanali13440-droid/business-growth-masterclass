import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAmount, scoreLead, planAnswersComplete } from "./growth-plan-questions.ts";

const base = {
  business_city: "Real estate, Lahore",
  source: "Walk-ins",
  challenge: "Not enough enquiries",
  goal: "",
};

test("parses PKR amounts", () => {
  assert.equal(parseAmount("25,000"), 25000);
  assert.equal(parseAmount("Rs 25k"), 25000);
  assert.equal(parseAmount("1.5 lakh"), 150000);
  assert.ok(Number.isNaN(parseAmount("abc")));
});

test("scores leads from customers × value and budget", () => {
  assert.deepEqual(
    scoreLead({ ...base, customers_30d: "20", avg_value: "30000", budget: "Rs 30,000 – 60,000" }),
    { monthlyRevenue: 600000, tier: "qualified" },
  );
  assert.equal(scoreLead({ ...base, customers_30d: "20", avg_value: "30000", budget: "Less than Rs 30,000" }).tier, "almost");
  assert.equal(scoreLead({ ...base, customers_30d: "5", avg_value: "2000", budget: "Less than Rs 30,000" }).tier, "diy");
});

test("requires numeric answers", () => {
  assert.equal(planAnswersComplete({ ...base, customers_30d: "ten", avg_value: "500", budget: "Less than Rs 30,000" }), false);
  assert.equal(planAnswersComplete({ ...base, customers_30d: "10", avg_value: "500", budget: "Less than Rs 30,000" }), true);
});
