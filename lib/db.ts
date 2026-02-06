import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data', 'wedding.db');

function ensureDbFile() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function getDb() {
  ensureDbFile();
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      due_date TEXT NOT NULL,
      owner TEXT NOT NULL,
      status TEXT NOT NULL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS task_dependencies (
      task_id INTEGER NOT NULL,
      depends_on_id INTEGER NOT NULL,
      FOREIGN KEY(task_id) REFERENCES tasks(id),
      FOREIGN KEY(depends_on_id) REFERENCES tasks(id)
    );

    CREATE TABLE IF NOT EXISTS budget_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      item TEXT NOT NULL,
      estimated REAL NOT NULL,
      actual REAL NOT NULL,
      paid INTEGER NOT NULL,
      payer TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS logistics_modules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module_name TEXT NOT NULL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS logistics_checklist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      module_id INTEGER NOT NULL,
      item TEXT NOT NULL,
      done INTEGER NOT NULL,
      FOREIGN KEY(module_id) REFERENCES logistics_modules(id)
    );

    CREATE TABLE IF NOT EXISTS risks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      probability INTEGER NOT NULL,
      impact INTEGER NOT NULL,
      mitigation TEXT NOT NULL,
      owner TEXT NOT NULL
    );
  `);
  return db;
}

export type Task = {
  id: number;
  title: string;
  due_date: string;
  owner: string;
  status: string;
  notes: string | null;
  dependencies: string[];
};

export function fetchTasks(db: Database.Database): Task[] {
  const tasks = db.prepare('SELECT * FROM tasks ORDER BY due_date').all();
  const deps = db.prepare(`
    SELECT t.title as task, d.title as dependency
    FROM task_dependencies td
    JOIN tasks t ON td.task_id = t.id
    JOIN tasks d ON td.depends_on_id = d.id
  `).all();
  return tasks.map((task: any) => {
    const dependencies = deps
      .filter((dep: any) => dep.task === task.title)
      .map((dep: any) => dep.dependency);
    return { ...task, dependencies } as Task;
  });
}

export function fetchBudget(db: Database.Database) {
  return db.prepare('SELECT * FROM budget_items ORDER BY category, item').all();
}

export function fetchLogistics(db: Database.Database) {
  const modules = db.prepare('SELECT * FROM logistics_modules').all();
  const checklist = db.prepare('SELECT * FROM logistics_checklist').all();
  return modules.map((module: any) => ({
    ...module,
    checklist: checklist.filter((item: any) => item.module_id === module.id)
  }));
}

export function fetchRisks(db: Database.Database) {
  return db.prepare('SELECT * FROM risks ORDER BY impact DESC, probability DESC').all();
}
