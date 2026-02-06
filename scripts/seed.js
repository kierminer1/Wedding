import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';

const dbPath = path.join(process.cwd(), 'data', 'wedding.db');
const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    due_date TEXT NOT NULL,
    owner TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT
  );

  CREATE TABLE task_dependencies (
    task_id INTEGER NOT NULL,
    depends_on_id INTEGER NOT NULL,
    FOREIGN KEY(task_id) REFERENCES tasks(id),
    FOREIGN KEY(depends_on_id) REFERENCES tasks(id)
  );

  CREATE TABLE budget_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    item TEXT NOT NULL,
    estimated REAL NOT NULL,
    actual REAL NOT NULL,
    paid INTEGER NOT NULL,
    payer TEXT NOT NULL
  );

  CREATE TABLE logistics_modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_name TEXT NOT NULL,
    notes TEXT
  );

  CREATE TABLE logistics_checklist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id INTEGER NOT NULL,
    item TEXT NOT NULL,
    done INTEGER NOT NULL,
    FOREIGN KEY(module_id) REFERENCES logistics_modules(id)
  );

  CREATE TABLE risks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    probability INTEGER NOT NULL,
    impact INTEGER NOT NULL,
    mitigation TEXT NOT NULL,
    owner TEXT NOT NULL
  );
`);

const tasks = db.prepare(
  'INSERT INTO tasks (title, due_date, owner, status, notes) VALUES (?, ?, ?, ?, ?)'
);

const taskRows = [
  [
    'Confirm ceremony meadow layout',
    '2024-06-01',
    'Alex',
    'In Progress',
    'Map 800m walking route, add signposts for 75 guests.'
  ],
  [
    'Book shuttle golf carts',
    '2024-06-05',
    'Sam',
    'Not Started',
    'Need 2 carts with drivers for ceremony to reception.'
  ],
  [
    'Finalize rain plan timeline',
    '2024-06-07',
    'Jamie',
    'Not Started',
    'Move ceremony to barn + add aisle runners.'
  ],
  [
    'Confirm power load with band',
    '2024-06-10',
    'Alex',
    'In Progress',
    'Farm has 30A near barn; check generator rental.'
  ],
  [
    'Restroom vendor final count',
    '2024-06-12',
    'Riley',
    'Not Started',
    'Two luxury trailers for <75 guests.'
  ],
  [
    'Finalize seating chart',
    '2024-06-15',
    'Sam',
    'Not Started',
    'Include transport timing for elderly guests.'
  ],
  [
    'Confirm tent lighting install',
    '2024-06-16',
    'Jamie',
    'Not Started',
    'Edison strings + dance floor uplights.'
  ],
  [
    'Vendor load-in schedule',
    '2024-06-18',
    'Alex',
    'Not Started',
    'Stagger trucks to avoid single-lane driveway.'
  ]
];

const taskIds = taskRows.map((row) => tasks.run(...row).lastInsertRowid);

const dependencies = db.prepare(
  'INSERT INTO task_dependencies (task_id, depends_on_id) VALUES (?, ?)'
);

dependencies.run(taskIds[1], taskIds[0]);
dependencies.run(taskIds[6], taskIds[3]);
dependencies.run(taskIds[7], taskIds[1]);

db.prepare(
  'INSERT INTO budget_items (category, item, estimated, actual, paid, payer) VALUES (?, ?, ?, ?, ?, ?)'
).run('Venue', 'Farm rental', 3200, 3200, 1, 'Alex');

db.prepare(
  'INSERT INTO budget_items (category, item, estimated, actual, paid, payer) VALUES (?, ?, ?, ?, ?, ?)'
).run('Power', 'Generator rental', 450, 0, 0, 'Sam');

db.prepare(
  'INSERT INTO budget_items (category, item, estimated, actual, paid, payer) VALUES (?, ?, ?, ?, ?, ?)'
).run('Restrooms', 'Luxury trailer', 900, 0, 0, 'Riley');

db.prepare(
  'INSERT INTO budget_items (category, item, estimated, actual, paid, payer) VALUES (?, ?, ?, ?, ?, ?)'
).run('Transportation', 'Golf carts', 350, 0, 0, 'Sam');

db.prepare(
  'INSERT INTO budget_items (category, item, estimated, actual, paid, payer) VALUES (?, ?, ?, ?, ?, ?)'
).run('Tent', 'Sailcloth tent', 2400, 2100, 1, 'Jamie');

db.prepare(
  'INSERT INTO budget_items (category, item, estimated, actual, paid, payer) VALUES (?, ?, ?, ?, ?, ?)'
).run('Catering', 'Farm-to-table dinner', 5200, 0, 0, 'Alex');

const logisticsModules = db.prepare(
  'INSERT INTO logistics_modules (module_name, notes) VALUES (?, ?)'
);

const powerId = logisticsModules.run(
  'Power',
  'Barn outlets + 30A panel by reception tent. Need cable ramps for 800m path.'
).lastInsertRowid;
const restroomsId = logisticsModules.run(
  'Restrooms',
  'Trailers parked near barn; signage from meadow.'
).lastInsertRowid;
const transportationId = logisticsModules.run(
  'Transportation',
  'Two golf carts + one accessible shuttle for elderly guests.'
).lastInsertRowid;
const rainPlanId = logisticsModules.run(
  'Rain Plan',
  'Ceremony moves to barn with draped backdrop + heaters.'
).lastInsertRowid;
const tentId = logisticsModules.run(
  'Tent',
  'Sailcloth tent with sidewalls for wind; dance floor centered.'
).lastInsertRowid;

const checklist = db.prepare(
  'INSERT INTO logistics_checklist (module_id, item, done) VALUES (?, ?, ?)'
);

[
  [powerId, 'Confirm generator fuel delivery', 0],
  [powerId, 'Map cable runs from barn to tent', 1],
  [restroomsId, 'Verify water hook-up at barn', 0],
  [restroomsId, 'Add handwashing station near meadow', 1],
  [transportationId, 'Assign drivers for golf carts', 0],
  [transportationId, 'Print walking route map (800m)', 1],
  [rainPlanId, 'Reserve heaters for barn', 0],
  [rainPlanId, 'Store aisle runners onsite', 1],
  [tentId, 'Confirm sidewalls on standby', 0],
  [tentId, 'Finalize lighting layout with vendor', 0]
].forEach((row) => checklist.run(...row));

const risks = db.prepare(
  'INSERT INTO risks (title, probability, impact, mitigation, owner) VALUES (?, ?, ?, ?, ?)'
);

risks.run(
  'Heavy rain during ceremony',
  4,
  5,
  'Activate barn ceremony plan, pre-stage chairs and sound check indoors.',
  'Jamie'
);

risks.run(
  'Power overload during reception',
  3,
  4,
  'Rent backup generator + split circuits for band and lighting.',
  'Alex'
);

risks.run(
  'Guest mobility issues over 800m walk',
  2,
  4,
  'Deploy golf carts, add seating rest stop halfway, clear signage.',
  'Sam'
);

console.log('Seeded database at', dbPath);
