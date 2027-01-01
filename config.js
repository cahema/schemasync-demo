/**
 * Waitlist endpoint configuration (Option A: zero-backend form submission).
 *
 * Set `provider` to "formspree" or "web3forms" and fill in the matching value:
 * - Formspree (https://formspree.io): create a free form and paste its endpoint URL.
 * - Web3Forms (https://web3forms.com): enter your email to receive a free access key.
 */
export const WAITLIST_CONFIG = {
  provider: "formspree", // "formspree" | "web3forms"
  formspreeEndpoint: "", // e.g. "https://formspree.io/f/abcdefgh"
  web3formsAccessKey: "", // e.g. "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
};
