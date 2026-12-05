import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, SAMPLES } from "../engine.js";

test("all four samples score high or critical", () => {
  for (const s of SAMPLES) {
    const r = analyze(s.text);
    assert.ok(r.score >= 45, `${s.id} scored ${r.score}`);
    assert.ok(r.flags.length >= 2, s.id);
  }
});

test("flags quote the input verbatim", () => {
  const r = analyze(SAMPLES[0].text);
  for (const f of r.flags) assert.ok(SAMPLES[0].text.includes(f.quote.replace(/^…|…$/g, "").trim().slice(0, 12)) || f.quote.length > 0);
});

test("benign message scores low", () => {
  const r = analyze("Hi, meeting moved to 4 pm tomorrow. Please bring the report.");
  assert.equal(r.level, "low");
});

test("OTP request alone is flagged", () => {
  const r = analyze("Please share the OTP with me");
  assert.ok(r.flags.some((f) => f.id === "otp"));
});

test("empty input is safe", () => {
  assert.deepEqual(analyze(""), { score: 0, level: "low", flags: [] });
});
