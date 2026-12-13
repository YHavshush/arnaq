<div align="center">

# arnaq

**See what is left this month, and plan ahead.**

A personal budget tracker. Upload your bank files, and arnaq shows what you spent against your budget, keeps track of your fixed costs and income, and forecasts the months ahead.

English and Dutch.

</div>

## What it does

- **Today:** how the month is going. Spending against your budget, the pace of the month, income still to come and your savings goal.
- **Ahead:** a forecast of your net worth for the months to come, based on your fixed costs, income and everyday spending. It marks the lowest point so you see a tight month early.
- **Plan:** a grid of the months ahead. Every number is a suggestion you can type over, for one month or for the months after.
- **Fixed:** rent, insurance, subscriptions and income that comes back every month, found from your payments and checked off when they arrive.
- **Categories that learn:** correct a category once and arnaq remembers it for that shop.
- **BTW:** if you are self-employed, it sets the BTW aside so it never looks like money you can spend.
- **Savings goal:** a tank that fills as you save.

## Your bank files

Download an export from your bank and drop it on the add page. Uploading the same file twice never counts anything double.

| Bank     | File                                          |
| -------- | --------------------------------------------- |
| Rabobank | PDF statement (Rekeningafschrift), or CSV     |
| Revolut  | CSV                                           |
| ABN AMRO | TXT (tab separated), or CSV with a header row |
| ING      | CSV ("Alle afschriften")                      |
| Knab     | CSV                                           |

Good to know:

- A Rabobank PDF is only accepted when its transactions add up to the totals and balances printed on the statement. Otherwise nothing is imported.
- A month counts as "actual" in the forecast only when your files cover all of it.
- The ABN AMRO, ING and Knab readers follow the banks' documented layouts and have not been checked against many real files yet. If one of your files is not read, please [open an issue](../../issues) with the first line of the file (the column names only, no transactions).

## Your data

- Your bank files are read by the app itself and are not sent to any other service.
- Every account only sees its own data, and the database enforces it, not only the app.
- In Settings you can make a full backup, restore one, and delete all your data.
- The app never needs your bank login. You bring the files, or link your own accounts through Enable Banking (see "Linking banks with Enable Banking" in `docs/deploy.md`); arnaq then only reads, and never moves money.

## Run your own

arnaq is meant to be self-hosted: you run your own copy, with your own database and, if you want bank linking, your own free Enable Banking application that can only read the accounts you link to it yourself. Nobody else holds your financial data. The step-by-step guide is [docs/self-hosting.md](docs/self-hosting.md).

The BTW and income tax cards are estimates based on rates you type in yourself. They are not tax advice; check the numbers with your adviser or accountant.

## Licence

arnaq is open source under the [GNU Affero General Public License v3.0 or later](LICENSE) (AGPL-3.0-or-later). You may use, change and share it, including running it for yourself or others. If you change it and let other people use your changed version over a network, you must offer them the source code of your version under the same licence.

Copyright (c) 2026 Yonathan Havshush.

Ideas, bug reports and bank-file problems are welcome as [issues](../../issues). Notes on how the code is organised are in [docs/development.md](docs/development.md); the look of the app is described in [DESIGN.md](DESIGN.md).
