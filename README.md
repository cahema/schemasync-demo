# SchemaSync — Interactive Schema Diff Demo (Gate 1)

Interactive static validation demo and Free Beta waitlist for **SchemaSync**, a native `monday code` app bringing Git-style Master-to-Fleet board schema diffing, planned **monday Sidekick** drift queries, and deterministic column/group propagation across **Standard**, **Pro**, and **Enterprise** workspaces.

- **Zero build step:** Pure HTML5, Vanilla CSS, and ES Modules JavaScript.
- **No tracking cookies:** Only explicit opt-in waitlist submissions are sent to the configured form provider.

## Connect the Waitlist Form (60 Seconds, €0)

Open [`config.js`](./config.js) and configure **one** of the free zero-backend form providers below, then commit and push to `main`:

### Option 1: Formspree (default)
1. Sign up free at [formspree.io](https://formspree.io) (free tier: 50 submissions/month).
2. Click **New Form** and copy your endpoint URL (e.g. `https://formspree.io/f/abcdefgh`).
3. Update `config.js`:
   ```js
   export const WAITLIST_CONFIG = {
     provider: "formspree",
     formspreeEndpoint: "https://formspree.io/f/abcdefgh",
     web3formsAccessKey: "",
   };
   ```

### Option 2: Web3Forms
1. Visit [web3forms.com](https://web3forms.com), enter your email, and copy the access key sent to your inbox.
2. Update `config.js`:
   ```js
   export const WAITLIST_CONFIG = {
     provider: "web3forms",
     formspreeEndpoint: "",
     web3formsAccessKey: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
   };
   ```

Until an endpoint is configured, the form validates all fields and displays an honest setup notice instead of simulating a successful submission.

## Local Preview

```bash
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.
