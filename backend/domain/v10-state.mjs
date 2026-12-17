import * as pilot from "./demo-state.mjs";
import { demoDate, quote, verify, purposes } from "./credit-engine-state.mjs";
export * from "./demo-state.mjs";
export const reasons = purposes;
export function createDemoState() {
  const s = pilot.createDemoState();
  return {
    ...s,
    pricingVersion: 10,
    draft: { ...s.draft, reason: reasons[3], zone: "personal" },
  };
}
export function isStoredDemoState(s) {
  if (!pilot.isStoredDemoState(s) || s.pricingVersion !== 10) return false;
  try {
    quote(s.draft, demoDate);
  } catch {
    return false;
  }
  return [s.sent, ...(s.previousVersions ?? [])]
    .filter(Boolean)
    .every((v) => verify(v.application, demoDate));
}
export function updateDraft(s, details) {
  if (s.pricingVersion !== 10 || s.sent) return false;
  try {
    quote(details, demoDate);
  } catch {
    return false;
  }
  s.draft = {
    amount: details.amount,
    weeks: details.weeks,
    reason: details.reason,
    zone: details.zone,
  };
  return true;
}
export function loanDetails(input) {
  return quote(input, demoDate);
}
export function checkCost(input) {
  return { withinLimit: verify(input, demoDate) };
}
