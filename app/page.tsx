import { fetchBudget, fetchLogistics, fetchRisks, fetchTasks, getDb } from '../lib/db';

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

function daysUntil(dateString: string) {
  const today = new Date();
  const target = new Date(dateString);
  const diff = target.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export default function HomePage() {
  const db = getDb();
  const tasks = fetchTasks(db);
  const budgetItems = fetchBudget(db);
  const logistics = fetchLogistics(db);
  const risks = fetchRisks(db);

  const totalEstimated = budgetItems.reduce((sum, item) => sum + item.estimated, 0);
  const totalActual = budgetItems.reduce((sum, item) => sum + item.actual, 0);
  const dueIn14 = tasks.filter((task) => daysUntil(task.due_date) <= 14);
  const dueIn30 = tasks.filter((task) => daysUntil(task.due_date) <= 30);
  const topRisks = risks.slice(0, 3);

  return (
    <main>
      <header>
        <h1>Wedding Logistics Brain</h1>
        <p>
          Outdoor farm wedding planning hub for ceremony + reception sites 800m apart and fewer than 75 guests.
        </p>
      </header>

      <section className="dashboard-grid">
        <div className="card">
          <h2>Upcoming Deadlines</h2>
          <p>
            {dueIn14.length} tasks due in 14 days<br />
            {dueIn30.length} tasks due in 30 days
          </p>
        </div>
        <div className="card">
          <h2>Budget Snapshot</h2>
          <p>Estimated: {formatCurrency(totalEstimated)}</p>
          <p>Actual: {formatCurrency(totalActual)}</p>
        </div>
        <div className="card">
          <h2>Top Risks</h2>
          <ul>
            {topRisks.map((risk) => (
              <li key={risk.id}>{risk.title}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <h2>Tasks</h2>
        <div className="list">
          {tasks.map((task) => (
            <div className="list-item" key={task.id}>
              <span className="badge">{task.status}</span>
              <strong>{task.title}</strong>
              <small>
                Due {task.due_date} · Owner: {task.owner}
              </small>
              {task.dependencies.length > 0 && (
                <small>Depends on: {task.dependencies.join(', ')}</small>
              )}
              {task.notes && <p>{task.notes}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Budget</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Item</th>
              <th>Estimated</th>
              <th>Actual</th>
              <th>Paid</th>
              <th>Payer</th>
            </tr>
          </thead>
          <tbody>
            {budgetItems.map((item) => (
              <tr key={item.id}>
                <td>{item.category}</td>
                <td>{item.item}</td>
                <td>{formatCurrency(item.estimated)}</td>
                <td>{formatCurrency(item.actual)}</td>
                <td>{item.paid ? 'Yes' : 'No'}</td>
                <td>{item.payer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section">
        <h2>Logistics Modules</h2>
        <div className="grid-two">
          {logistics.map((module) => (
            <div className="card" key={module.id}>
              <h2>{module.module_name}</h2>
              <p>{module.notes}</p>
              <div className="list">
                {module.checklist.map((item: any) => (
                  <div className="list-item" key={item.id}>
                    <span className={`badge ${item.done ? 'success' : 'warning'}`}>
                      {item.done ? 'Done' : 'Pending'}
                    </span>
                    <strong>{item.item}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Risk Register</h2>
        <div className="list">
          {risks.map((risk) => (
            <div className="list-item" key={risk.id}>
              <span className="badge warning">
                Probability {risk.probability} · Impact {risk.impact}
              </span>
              <strong>{risk.title}</strong>
              <small>Owner: {risk.owner}</small>
              <p>{risk.mitigation}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
