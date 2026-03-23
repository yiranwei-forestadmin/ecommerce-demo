require('dotenv').config();
const { Sequelize } = require('sequelize');

const db = new Sequelize(process.env.DATABASE_URI || process.env.DATABASE_URL, {
  dialectOptions: { ssl: process.env.DATABASE_SSL_MODE === 'required' ? { require: true, rejectUnauthorized: false } : false },
  logging: false,
});

// Assigns risk_flag based on order history:
// - "Delinquent buyer"  : customers with cancelled orders > 2
// - "Frequent returns"  : customers with 3+ orders and cancellation rate > 40%
// - "Plaintive"         : customers with 2+ support tickets
// - "Good"              : everyone else (default)
const SQL = `
WITH
  order_stats AS (
    SELECT
      customer_id,
      COUNT(*)                                                        AS total_orders,
      COUNT(*) FILTER (WHERE status = 'cancelled')                    AS cancelled_orders,
      ROUND(
        COUNT(*) FILTER (WHERE status = 'cancelled')::numeric
        / NULLIF(COUNT(*), 0) * 100
      )                                                               AS cancel_rate
    FROM ecommerce_orders
    GROUP BY customer_id
  ),
  ticket_stats AS (
    SELECT customer_id, COUNT(*) AS ticket_count
    FROM ecommerce_support_tickets
    GROUP BY customer_id
  ),
  risk AS (
    SELECT
      c.id,
      CASE
        WHEN COALESCE(os.cancelled_orders, 0) > 2               THEN 'Delinquent buyer'
        WHEN COALESCE(os.total_orders, 0) >= 3
          AND COALESCE(os.cancel_rate, 0) > 40                  THEN 'Frequent returns'
        WHEN COALESCE(ts.ticket_count, 0) >= 2                  THEN 'Plaintive'
        ELSE                                                          'Good'
      END AS risk_flag
    FROM ecommerce_customers c
    LEFT JOIN order_stats  os ON os.customer_id = c.id
    LEFT JOIN ticket_stats ts ON ts.customer_id = c.id
  )
UPDATE ecommerce_customers c
SET risk_flag = r.risk_flag::enum_customers_risk_flag
FROM risk r
WHERE c.id = r.id;
`;

async function seed() {
  await db.authenticate();
  console.log('Connected to database.\n');

  const t = await db.transaction();
  try {
    const [, meta] = await db.query(SQL, { transaction: t });
    await t.commit();
    console.log(`risk_flag seeded — ${meta.rowCount} customers updated.`);
  } catch (err) {
    await t.rollback();
    console.error('ERROR — transaction rolled back.');
    throw err;
  } finally {
    await db.close();
  }
}

seed().catch(err => {
  console.error(err.message);
  process.exit(1);
});
