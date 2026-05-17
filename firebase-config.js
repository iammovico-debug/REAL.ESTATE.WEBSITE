/**
 * Replace with your Firebase project configuration.
 * Console: https://console.firebase.google.com → Project settings → Your apps
 */
export const firebaseConfig = {
  apiKey: "REPLACE_WITH_API_KEY",
  authDomain: "REPLACE_WITH_PROJECT.firebaseapp.com",
  projectId: "REPLACE_WITH_PROJECT_ID",
  storageBucket: "REPLACE_WITH_PROJECT.appspot.com",
  messagingSenderId: "REPLACE",
  appId: "REPLACE",
};

/** EmailJS: https://www.emailjs.com — set after creating templates */
export const emailJsConfig = {
  serviceId: "REPLACE_SERVICE_ID",
  templateRegistration: "REPLACE_TEMPLATE_ID",
  templateReservation: "REPLACE_TEMPLATE_ID",
  templatePasswordReset: "REPLACE_TEMPLATE_ID",
  publicKey: "REPLACE_PUBLIC_KEY",
};

/** Stripe publishable key (Payment Element / Checkout needs server for full PCI flow) */
export const stripePublishableKey = "pk_test_REPLACE";
