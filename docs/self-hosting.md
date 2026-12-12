# Running your own arnaq

This guide sets up your own copy of arnaq: your own database, your own sign-in, and (optional) your own bank
link through Enable Banking. Nobody else, including the arnaq authors, can see your data. It takes about an hour
the first time.

What you need:

- A free [Supabase](https://supabase.com) project (Postgres database and sign-in).
- A place to run a Next.js app. [Vercel](https://vercel.com)'s free Hobby plan is the least work and is meant for
  personal, non-commercial use. Any server with Node.js 22 also works (`npm ci && npm run build && npm start`
  behind HTTPS).
- Node.js 22 and git on your own computer, to run the database setup once.
- Optional, for bank linking: a free [Enable Banking](https://enablebanking.com) account. Without it you upload
  bank files instead (see the README for the supported banks).

Just want to try it? `npm ci && npm run seed:demo && npm run dev` runs arnaq on your own computer with invented
data and a local database. You do not need any of the steps below for that.

> **Tax cards are estimates.** The BTW and income tax cards use rates you type in yourself and do no tax
> maths of their own. They are not tax advice. Check the numbers with your adviser or accountant.

> **Privacy and terms pages.** The pages at `/privacy` and `/terms` name whoever runs the copy, from the
> `ARNAQ_OPERATOR_*` variables in step 4. They are drafts that no lawyer has reviewed. If you let other people
> use your copy, read them and change what does not fit (`src/i18n/messages/en/legal.ts` and
> `src/i18n/messages/nl/legal.ts`).

## 1. Get the code

Fork the repository on GitHub (or clone it and push it to your own repository). Your host deploys from there.

## 2. Create the database (Supabase)

1. Create a Supabase project. Pick a region close to you (for the Netherlands, Frankfurt `eu-central-1`).
2. Open **Connect** and copy the **Session pooler** URI (user `postgres.<project-ref>`, port 5432). This is the
   owner connection: keep it to yourself and do not save it in the repository.
3. On your own computer, in the repository folder:

   ```sh
   npm ci
   # Creates the tables, row level security and the restricted role the app uses.
   DATABASE_URL='<owner connection>?sslmode=require' npm run db:migrate
   # Gives that role (kasboek_app) a random password and writes the app's connection string to .env.hosted.
   OWNER_URL='<owner connection>' npm run db:app-role
   ```

   Start the line with a space, or clear your shell history afterwards, so the connection string does not stay
   in it. Or run `scripts/db-migrate-hosted.sh` and `scripts/db-app-role.sh` (bash), which do the same and ask
   for the string without showing it.

4. `.env.hosted` now holds `DATABASE_URL` for the app. It connects as `kasboek_app`, which cannot bypass row
   level security, so every person only ever sees their own rows. The app refuses to run as a role that could.

## 3. Set up sign-in (Supabase Auth)

In the Supabase dashboard:

- **Authentication > Sign In / Providers > Email:** email on, **Confirm email** on, minimum password length 10. Keep **anonymous sign-ins off**.
- **Authentication > URL Configuration:** Site URL and Redirect URL = the address your app will have, for
  example `https://budget.example.nl`.
- **Authentication > Emails > Templates:** use the two templates in [auth-setup.md](auth-setup.md#1-auth-settings-dashboard)
  (the links must go to `/auth/confirm`).
- **Project Settings > API:** you need the project URL and the **publishable** key (`sb_publishable_...`).
  Never use the secret or service_role key: the app refuses it.
- **Project Settings > Data API:** the app does not use it. Switch it off, or do not expose the `public` schema.

Supabase's built-in email sender is limited to a few emails per hour and only to your team. For yourself that is
enough; to let others register, set up your own SMTP provider under **Authentication > Emails > SMTP Settings**.
When everyone you want has registered, turn off "Allow new users to sign up".

## 4. Deploy the app

On Vercel: **Add New > Project**, import your repository (Next.js is detected), add the variables below under
**Settings > Environment Variables** for Production, and deploy.

| Variable                   | Value                                                                 |
| -------------------------- | --------------------------------------------------------------------- |
| `SUPABASE_URL`             | `https://<project-ref>.supabase.co`                                   |
| `SUPABASE_PUBLISHABLE_KEY` | the `sb_publishable_...` key                                          |
| `DATABASE_URL`             | the line from `.env.hosted` (the `kasboek_app` connection). A secret. |
| `APP_URL`                  | the address the app is served from, `https://...`, no trailing slash  |
| `ARNAQ_OPERATOR_NAME`      | your name (or your company's), shown on the privacy and terms pages   |
| `ARNAQ_OPERATOR_ADDRESS`   | your postal address, for the same pages                               |
| `ARNAQ_OPERATOR_EMAIL`     | the email address people can write to about their data                |
| `ARNAQ_SOURCE_URL`         | optional: your fork's address, if you changed the code (see Licence)  |

Until all three `ARNAQ_OPERATOR_*` variables are set, the privacy and terms pages say that the contact details
have not been filled in.

`vercel.json` pins the functions to Frankfurt (`fra1`). Change `regions` if your database is elsewhere.
Never set `KASBOEK_DEV_AUTH` on a server.

Check it: open the address, register, confirm the email, upload a bank file. Then register a second account and
check it sees none of the first account's data.

## 5. Link your own bank accounts (optional)

arnaq reads your accounts through Enable Banking, a licensed PSD2 account-information service. It can only read
transactions and balances; it can never move money. On the free plan your application runs in **restricted
mode**: it can only read the accounts you have linked to it yourself in the Enable Banking control panel. That is
exactly what a personal copy needs, and it is why every person registers their own application.

### 5a. Register the application

1. Sign up at [enablebanking.com](https://enablebanking.com) and wait for the confirmation email.
2. In the **Control Panel**, open **API applications** and add a new application:
   - **Environment:** Production (for real bank data). A Sandbox application is fine for a first try with
     invented banks.
   - **Private key:** keep "Generate in the browser". When you submit, a `.pem` file downloads. This is the
     application's private key: keep it in a password manager, never in the repository or a chat.
     (Generating your own with `openssl genrsa -out private.key 2048` and uploading the certificate also works.)
   - **Allowed redirect URL:** `<APP_URL>/api/banking/callback`, for example
     `https://budget.example.nl/api/banking/callback`. It must match `APP_URL` exactly. Production needs https.
   - **Privacy policy and terms URLs:** your app's address is fine; they are not checked in restricted mode.
3. Note the **Application ID** (a UUID) the control panel shows.

### 5b. Link your accounts in the control panel

A new production application starts as **Inactive**. Click **Activate by linking accounts**, pick your bank,
accept Enable Banking's terms and authorise at your bank. Repeat for every bank you want in arnaq. The
application then shows as **Restricted** and **Active**; that is expected.

If you skip this, linking in arnaq says no accounts are linked: restricted mode only returns accounts you linked
here.

### 5c. The three variables

Add these to your host (Production only) and redeploy:

| Variable                        | Value                                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| `ENABLE_BANKING_APPLICATION_ID` | the Application ID from 5a                                                                     |
| `ENABLE_BANKING_PRIVATE_KEY`    | the whole `.pem` file, header and footer included. On one line, write the line breaks as `\n`. |
| `APP_URL`                       | the same address as in step 4 (the bank sends you back to `APP_URL/api/banking/callback`)      |

Never put the key in a `NEXT_PUBLIC_` variable. Optional: `ENABLE_BANKING_ALLOW_SANDBOX=1` lets a sandbox
application run on a production server (leave it unset for real data).

### 5d. Link in arnaq

Make a backup first (**Settings > Backup**). Then **Settings > Bank connections > Link a bank**, agree at your
bank, and you land back in Settings. Linking the account in the control panel (5b) does not by itself give the
app access: this step is the actual consent for arnaq. The first refresh fetches the last 30 days; after that,
pull down on Today or Ahead, or press refresh in Settings.

Good to know:

- Banks you can link: Rabobank, Revolut, ABN AMRO, ING and Knab. Personal accounts only.
- **The consent lasts at most 180 days** (the bank decides the exact length). From 14 days before it ends,
  Settings offers **Reconnect**. After it ends, refreshing stops until you reconnect.
- There is no automatic background refresh; banks limit unattended reads to a few a day.
- Transactions already uploaded from a file are not counted twice.
- Disconnect, Delete my data and restoring a backup end the consent at Enable Banking.

## 6. Keep it running

- Turn on Supabase backups (paid plan), and download a backup from Settings now and then.
- To update: pull the latest code into your repository and let the host redeploy. If the release adds a file in
  `drizzle/`, run `npm run db:migrate` with the owner connection again before or right after deploying.
- More detail on the content security policy, limits and logging is in [deploy.md](deploy.md).

## Licence

arnaq is AGPL-3.0-or-later. Running your own copy, changed or not, is fine. If you change the code and let other
people use your changed copy over the network, you must offer them the source code of your version: publish it
and set `ARNAQ_SOURCE_URL` to its address, so the "Source code" links (sign-in pages and Settings) point there.

## Troubleshooting

| What you see                                      | Check                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Settings says bank linking is not set up          | all three variables in 5c are set for Production, and you redeployed                       |
| The bank says the redirect URL is wrong           | the redirect URL in the control panel is exactly `APP_URL/api/banking/callback`            |
| "No accounts are linked" after agreeing           | link the account in the Enable Banking control panel first (5b)                            |
| Invalid key or credentials                        | the whole PEM including `-----BEGIN` and `-----END` lines, `\n` for line breaks, no spaces |
| The app serves nothing and says the role is wrong | `DATABASE_URL` must be the `kasboek_app` connection from `.env.hosted`, not `postgres`     |
| Confirmation emails do not arrive                 | Supabase's built-in sender only mails your team; set up SMTP (step 3)                      |
