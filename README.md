# TempMail

Free temporary email website — instant disposable address, live inbox,
OTP detection, custom names, up to 1,300 mails kept in the inbox view.
Random addresses are 8 characters from a 36-character alphabet:
36^8 = 2,821,109,907,456 possible @nexabattle.com combinations,
far more than 10 million.

- Static front-end: `index.html` (phone-first, no build step)
- Mail delivery: [mail.tm](https://mail.tm) API, proxied same-origin
  through `api/[...path].js` (the API sends no CORS headers)
- Accounts are stored only in each visitor's own browser (localStorage)
- Receive-only: addresses cannot send mail

Deploy: Vercel (static + serverless function), zero configuration.
