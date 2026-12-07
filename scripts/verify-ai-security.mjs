import assert from "node:assert/strict";
import { redactPersonalDetails } from "../src/lib/ai-input-sanitizer.ts";
import { runProviderFailover } from "../src/lib/provider-failover.ts";

const sanitized = redactPersonalDetails("Nama saya Rudi Asman, email saya rudi@example.com, telepon +6281234567890, alamat proyek Jalan Melati 10, Padang.");
assert.doesNotMatch(sanitized, /Rudi Asman|rudi@example\.com|6281234567890|Jalan Melati 10/);
assert.match(sanitized, /\[nama disamarkan\]/);
assert.match(sanitized, /\[email disamarkan\]/);
assert.match(sanitized, /\[nomor telepon disamarkan\]/);
assert.match(sanitized, /\[alamat disamarkan\]/);

const tried = [];
const recovered = await runProviderFailover(["primary", "fallback", "ignored"], async (provider) => {
  tried.push(provider);
  if (provider === "primary") throw Object.assign(new Error("temporary"), { statusCode: 503 });
  return "fallback response";
}, (error) => error.statusCode >= 500);
assert.equal(recovered, "fallback response");
assert.deepEqual(tried, ["primary", "primary", "fallback"]);

const bounded = [];
await assert.rejects(() => runProviderFailover(["primary", "fallback", "ignored"], async (provider) => {
  bounded.push(provider);
  throw Object.assign(new Error("unavailable"), { statusCode: 503 });
}, (error) => error.statusCode >= 500));
assert.deepEqual(bounded, ["primary", "primary", "fallback", "fallback"]);
await assert.rejects(() => runProviderFailover([], async () => "unreachable"), /AI_NOT_CONFIGURED/);

console.log("AI security helper checks passed: PII redaction and bounded provider failover.");
