# Aetheris Red — private preview

This is a separate design preview. The existing public Business Forensics website is not modified by this repository.

## Run locally

1. Install dependencies and run `npm run build`.
2. Set `PREVIEW_PIN` to the owner's access code and `PREVIEW_SESSION_SECRET` to a random value of at least 32 bytes. Set these as environment variables; never commit them.
3. Run `PREVIEW_LOCAL_HTTP=1 npm start` for a loopback-only test. Open `http://localhost:3000/private-design`.

## Deploy

Use a private Git repository and a Node.js host that runs `npm start` behind HTTPS. Set the environment variables above plus `PORT` if required by the host. Do not enable `PREVIEW_LOCAL_HTTP` in production. Do not deploy the `dist/` directory directly to a static site: the server is what protects the document, assets and bundles. The existing demo UI can remain unmodified; no request, sign-in or scan is connected to production by this patch.

The gate uses a four-hour signed, HTTP-only secure cookie, rate limits failed unlock attempts, denies unauthenticated asset requests and marks all responses as no-store/noindex. The lock button clears the preview browser's cookie and returns to the original public website.

Test the gate with `npm run test:preview`. The PIN is not an alternative to authenticated hosting for confidential client information; do not store client records here.
