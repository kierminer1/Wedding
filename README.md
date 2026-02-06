# Wedding Logistics Brain

Local Next.js + SQLite app for managing a farm wedding with ceremony and reception locations 800m apart and fewer than 75 guests.

## Features
- Tasks with due dates, owners, status, dependencies, and notes
- Budget tracking with estimated vs actual and paid flags
- Logistics modules for Power, Restrooms, Transportation, Rain Plan, and Tent checklists
- Risk register with probability/impact and mitigation
- Dashboard summary for deadlines, budget, and top risks

## Run locally

```bash
npm install
npm run seed
npm run dev
```

Open http://localhost:3000 in your browser.

## Notes
- The SQLite database lives at `data/wedding.db`.
- Run `npm run seed` any time you want to reset the seed data.
