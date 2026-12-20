# TempMail

Free temporary email website — instant disposable address, live inbox,
OTP detection, custom names, up to 1,300 mails kept in the inbox view.

- Static front-end: `index.html` (phone-first, no build step)
- Mail delivery: [mail.tm](https://mail.tm) API, proxied same-origin
  through `api/[...path].js` (the API sends no CORS headers)
- Accounts are stored only in each visitor's own browser (localStorage)
- Receive-only: addresses cannot send mail

Deploy: Vercel (static + serverless function), zero configuration.
