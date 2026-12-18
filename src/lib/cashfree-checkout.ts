type CashfreeInstance = {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget?: string;
  }) => Promise<unknown>;
};

declare global {
  interface Window {
    Cashfree?: (options: { mode: "sandbox" | "production" }) => CashfreeInstance;
  }
}

function loadCashfreeSdk(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Cashfree checkout runs only in the browser."));
  }
  if (window.Cashfree) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>("script[data-cashfree-sdk]");
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Could not load the Cashfree checkout script.")),
        { once: true },
      );
      return;
    }
    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.dataset["cashfreeSdk"] = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load the Cashfree checkout script."));
    document.head.appendChild(script);
  });
}

/** Opens the Cashfree checkout page for the given payment session. */
export async function openCashfreeCheckout(
  paymentSessionId: string,
  mode: "sandbox" | "production" = "sandbox",
): Promise<void> {
  await loadCashfreeSdk();
  const factory = window.Cashfree;
  if (!factory) throw new Error("Cashfree checkout is unavailable.");
  const cashfree = factory({ mode });
  await cashfree.checkout({ paymentSessionId, redirectTarget: "_self" });
}
