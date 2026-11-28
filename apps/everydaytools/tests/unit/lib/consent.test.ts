import { describe, it, expect, beforeEach, vi } from "vitest";
import { getConsent, setConsent, hasConsent, resetConsent } from "@/lib/consent";

describe("Consent Library Suite (Zero Ads / Privacy-First)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("returns null when no consent has been given", () => {
    expect(hasConsent()).toBe(false);
    expect(getConsent()).toBeNull();
  });

  it("saves and retrieves consent correctly without ads baggage", () => {
    setConsent(true);
    expect(hasConsent()).toBe(true);

    const consent = getConsent();
    expect(consent).not.toBeNull();
    expect(consent?.analytics).toBe(true);
    expect(typeof consent?.ts).toBe("number");
    // Verify zero ads property
    expect((consent as any).ads).toBeUndefined();
  });

  it("dispatches et:consent CustomEvent on window when setConsent is called", () => {
    const listener = vi.fn();
    window.addEventListener("et:consent", listener);

    setConsent(false);

    expect(listener).toHaveBeenCalledTimes(1);
    const event = listener.mock.calls[0][0] as CustomEvent;
    expect(event.detail.analytics).toBe(false);
    expect((event.detail as any).ads).toBeUndefined();

    window.removeEventListener("et:consent", listener);
  });

  it("expires consent when older than 1 year (365 days)", () => {
    const expiredTs = Date.now() - (366 * 24 * 60 * 60 * 1000);
    localStorage.setItem("et_consent", JSON.stringify({ analytics: true, ts: expiredTs }));

    expect(hasConsent()).toBe(false);
    expect(getConsent()).toBeNull();
    expect(localStorage.getItem("et_consent")).toBeNull();
  });

  it("resets consent properly on resetConsent()", () => {
    setConsent(true);
    expect(hasConsent()).toBe(true);

    resetConsent();
    expect(hasConsent()).toBe(false);
    expect(getConsent()).toBeNull();
  });
});
