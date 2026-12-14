// test.js — ทดสอบ Rule Engine ที่หน้าเว็บใช้จริง (web/rules.js) รันด้วย: npm test
const assert = require("assert");
const { evaluate } = require("./web/rules.js");

let passed = 0;
function t(name, fn) { fn(); passed++; console.log("✓", name); }
const amount = (r, id) => (r.ok.find((x) => x.id === id) || {}).amount;

t("ผู้สูงอายุ 61 ปี ยังไม่เคยได้ → 600 บาท", () => {
  assert.equal(amount(evaluate({ age: 61, receiving_elderly: false }), "elderly"), 600);
});
t("ผู้สูงอายุ 72 ปี → 700 บาท (ขั้นบันได)", () => {
  assert.equal(amount(evaluate({ age: 72, receiving_elderly: false }), "elderly"), 700);
});
t("ผู้สูงอายุ 85 ปี → 800 บาท", () => {
  assert.equal(amount(evaluate({ age: 85, receiving_elderly: false }), "elderly"), 800);
});
t("ผู้สูงอายุ 90 ปี → 1,000 บาท", () => {
  assert.equal(amount(evaluate({ age: 90, receiving_elderly: false }), "elderly"), 1000);
});
t("ได้เบี้ยผู้สูงอายุอยู่แล้ว → ไม่แสดงซ้ำ", () => {
  assert.equal(amount(evaluate({ age: 70, receiving_elderly: true }), "elderly"), undefined);
});
t("อายุ 59 → เตือนว่าใกล้ครบ 60", () => {
  assert.equal(evaluate({ age: 59 }).soon.length, 1);
});
t("คนพิการอายุ 40 → 800 บาท", () => {
  assert.equal(amount(evaluate({ age: 40, has_disability_card: true }), "disability"), 800);
});
t("คนพิการอายุ 40 + บัตรสวัสดิการแห่งรัฐ → 1,000 บาท", () => {
  assert.equal(amount(evaluate({ age: 40, has_disability_card: true, has_state_welfare_card: true }), "disability"), 1000);
});
t("เด็กพิการอายุ 10 → 1,000 บาท (ไม่บวกเงินเพิ่ม 200)", () => {
  assert.equal(amount(evaluate({ age: 10, has_disability_card: true, has_state_welfare_card: true }), "disability"), 1000);
});
t("เด็ก 2 ขวบ รายได้ไม่เกินเกณฑ์ → 600 บาท", () => {
  assert.equal(amount(evaluate({ age: 2, low_household_income: true }), "newborn"), 600);
});
t("เด็ก 2 ขวบ รายได้เกินเกณฑ์ → ไม่ได้", () => {
  assert.equal(amount(evaluate({ age: 2, low_household_income: false }), "newborn"), undefined);
});
t("เด็ก 2 ขวบ ไม่แน่ใจเรื่องรายได้ → ให้สอบถามเจ้าหน้าที่", () => {
  assert.ok(evaluate({ age: 2 }).need.some((r) => r.id === "newborn"));
});
t("ผู้พิการสูงอายุ 75 ปี → ได้ 2 สิทธิ์ รวม 1,500 บาท", () => {
  const r = evaluate({ age: 75, receiving_elderly: false, has_disability_card: true });
  assert.equal(r.ok.reduce((a, x) => a + x.amount, 0), 1500);
});

console.log(`\nผ่านทั้งหมด ${passed} ข้อ`);
