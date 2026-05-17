import { emailJsConfig } from "./js/firebase-config.js";

/**
 * EmailJS browser send. Configure template variables in EmailJS dashboard.
 * For production volume, prefer Firebase Extensions → Trigger Email or Cloud Functions.
 */
export async function sendLuxuryEmail(templateKey, templateParams) {
  const sid = emailJsConfig.serviceId;
  const tid = emailJsConfig[templateKey] || emailJsConfig.templateRegistration;
  const pk = emailJsConfig.publicKey;
  if (!sid || sid.includes("REPLACE") || !pk || pk.includes("REPLACE")) {
    console.info("[HAVEN] EmailJS not configured — would send:", templateKey, templateParams);
    return { skipped: true };
  }
  const body = {
    service_id: sid,
    template_id: tid,
    user_id: pk,
    template_params: templateParams,
  };
  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Email delivery failed");
  return { ok: true };
}
