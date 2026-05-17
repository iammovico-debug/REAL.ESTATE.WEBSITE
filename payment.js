import { stripePublishableKey } from "./firebase-config.js";

/**
 * Client-only Stripe hint: full PaymentIntent flow requires a secure backend.
 * This opens Checkout when you provide a session URL from your server/Cloud Function.
 */
export async function startDepositCheckout({ sessionUrl }) {
  if (sessionUrl) {
    window.location.href = sessionUrl;
    return;
  }
  if (!stripePublishableKey || stripePublishableKey.includes("REPLACE")) {
    window.dispatchEvent(
      new CustomEvent("haven:toast", {
        detail: {
          type: "info",
          message:
            "Payments: add your Stripe Checkout session endpoint or publishable key in js/firebase-config.js and wire Cloud Functions.",
        },
      })
    );
    return;
  }
  window.dispatchEvent(
    new CustomEvent("haven:toast", {
      detail: {
        type: "info",
        message: "Connect your server route POST /create-checkout-session to enable live deposits.",
      },
    })
  );
}
