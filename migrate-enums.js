require('dotenv').config();
const { Sequelize } = require('sequelize');

const db = new Sequelize(process.env.DATABASE_URI || process.env.DATABASE_URL, {
  dialectOptions: { ssl: process.env.DATABASE_SSL_MODE === 'required' ? { require: true, rejectUnauthorized: false } : false },
  logging: false,
});

const steps = [
  {
    name: 'customers.segment',
    up: [
      `ALTER TABLE ecommerce_customers DROP CONSTRAINT customers_segment_check`,
      `CREATE TYPE enum_customers_segment AS ENUM ('enterprise', 'key_account', 'smb')`,
      `ALTER TABLE ecommerce_customers ALTER COLUMN segment TYPE enum_customers_segment USING segment::enum_customers_segment`,
    ],
    down: [
      `ALTER TABLE ecommerce_customers ALTER COLUMN segment TYPE VARCHAR USING segment::VARCHAR`,
      `DROP TYPE IF EXISTS enum_customers_segment`,
      `ALTER TABLE ecommerce_customers ADD CONSTRAINT customers_segment_check CHECK (segment = ANY (ARRAY['key_account'::text, 'smb'::text, 'enterprise'::text]))`,
    ],
  },
  {
    name: 'orders.status',
    up: [
      `CREATE TYPE enum_orders_status AS ENUM ('pending', 'approval escalation', 'shipped', 'delivered', 'cancelled')`,
      `ALTER TABLE ecommerce_orders ALTER COLUMN status TYPE enum_orders_status USING status::enum_orders_status`,
    ],
    down: [
      `ALTER TABLE ecommerce_orders ALTER COLUMN status TYPE VARCHAR USING status::VARCHAR`,
      `DROP TYPE IF EXISTS enum_orders_status`,
    ],
  },
  {
    name: 'products.category',
    up: [
      `CREATE TYPE enum_products_category AS ENUM ('gourmet', 'lifestyle', 'office', 'wellness')`,
      `ALTER TABLE ecommerce_products ALTER COLUMN category TYPE enum_products_category USING category::enum_products_category`,
    ],
    down: [
      `ALTER TABLE ecommerce_products ALTER COLUMN category TYPE VARCHAR USING category::VARCHAR`,
      `DROP TYPE IF EXISTS enum_products_category`,
    ],
  },
  {
    name: 'products.season',
    up: [
      `CREATE TYPE enum_products_season AS ENUM ('permanent', 'winter_2025')`,
      `ALTER TABLE ecommerce_products ALTER COLUMN season TYPE enum_products_season USING season::enum_products_season`,
    ],
    down: [
      `ALTER TABLE ecommerce_products ALTER COLUMN season TYPE VARCHAR USING season::VARCHAR`,
      `DROP TYPE IF EXISTS enum_products_season`,
    ],
  },
  {
    name: 'support_tickets.priority',
    up: [
      `ALTER TABLE ecommerce_support_tickets DROP CONSTRAINT support_tickets_priority_check`,
      `CREATE TYPE enum_support_tickets_priority AS ENUM ('low', 'medium', 'high', 'urgent')`,
      `ALTER TABLE ecommerce_support_tickets ALTER COLUMN priority TYPE enum_support_tickets_priority USING priority::enum_support_tickets_priority`,
    ],
    down: [
      `ALTER TABLE ecommerce_support_tickets ALTER COLUMN priority TYPE VARCHAR USING priority::VARCHAR`,
      `DROP TYPE IF EXISTS enum_support_tickets_priority`,
      `ALTER TABLE ecommerce_support_tickets ADD CONSTRAINT support_tickets_priority_check CHECK (priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'urgent'::text]))`,
    ],
  },
  {
    name: 'support_tickets.status',
    up: [
      `ALTER TABLE ecommerce_support_tickets DROP CONSTRAINT support_tickets_status_check`,
      `CREATE TYPE enum_support_tickets_status AS ENUM ('open', 'in_progress', 'pending_customer', 'resolved', 'closed')`,
      `ALTER TABLE ecommerce_support_tickets ALTER COLUMN status TYPE enum_support_tickets_status USING status::enum_support_tickets_status`,
    ],
    down: [
      `ALTER TABLE ecommerce_support_tickets ALTER COLUMN status TYPE VARCHAR USING status::VARCHAR`,
      `DROP TYPE IF EXISTS enum_support_tickets_status`,
      `ALTER TABLE ecommerce_support_tickets ADD CONSTRAINT support_tickets_status_check CHECK (status = ANY (ARRAY['open'::text, 'in_progress'::text, 'pending_customer'::text, 'resolved'::text, 'closed'::text]))`,
    ],
  },
];

const fixes = [
  {
    name: 'products.season: winter_2025 -> winter',
    up: [
      `ALTER TYPE enum_products_season RENAME VALUE 'winter_2025' TO 'winter'`,
    ],
    down: [
      `ALTER TYPE enum_products_season RENAME VALUE 'winter' TO 'winter_2025'`,
    ],
  },
  {
    name: 'support_tickets.category',
    up: [
      `CREATE TYPE enum_support_tickets_category AS ENUM ('billing', 'customization', 'logistics', 'product_quality', 'sales')`,
      `ALTER TABLE ecommerce_support_tickets ALTER COLUMN category TYPE enum_support_tickets_category USING category::enum_support_tickets_category`,
    ],
    down: [
      `ALTER TABLE ecommerce_support_tickets ALTER COLUMN category TYPE VARCHAR USING category::VARCHAR`,
      `DROP TYPE IF EXISTS enum_support_tickets_category`,
    ],
  },
  {
    name: 'customers.risk_flag',
    up: [
      `CREATE TYPE enum_customers_risk_flag AS ENUM ('Good', 'Plaintive', 'Frequent returns', 'Delinquent buyer')`,
      `ALTER TABLE ecommerce_customers ADD COLUMN risk_flag enum_customers_risk_flag NOT NULL DEFAULT 'Good'`,
    ],
    down: [
      `ALTER TABLE ecommerce_customers DROP COLUMN risk_flag`,
      `DROP TYPE IF EXISTS enum_customers_risk_flag`,
    ],
  },
];

async function migrate(direction) {
  await db.authenticate();
  console.log('Connected to database.\n');

  await db.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const [applied] = await db.query(`SELECT name FROM _migrations`);
  const appliedNames = new Set(applied.map(r => r.name));

  const stepsToRun = direction === 'up'
    ? fixes.filter(s => !appliedNames.has(s.name))
    : fixes.filter(s => appliedNames.has(s.name)).reverse();

  if (stepsToRun.length === 0) {
    console.log(`Nothing to ${direction}.`);
    await db.close();
    return;
  }

  const t = await db.transaction();
  try {
    for (const step of stepsToRun) {
      process.stdout.write(`  ${direction === 'up' ? '▲' : '▼'} ${step.name}... `);
      for (const sql of step[direction]) {
        await db.query(sql, { transaction: t });
      }
      if (direction === 'up') {
        await db.query(`INSERT INTO _migrations (name) VALUES (:name)`, { replacements: { name: step.name }, transaction: t });
      } else {
        await db.query(`DELETE FROM _migrations WHERE name = :name`, { replacements: { name: step.name }, transaction: t });
      }
      console.log('done');
    }
    await t.commit();
    console.log(`\nMigration ${direction} completed successfully.`);
  } catch (err) {
    await t.rollback();
    console.error('\nERROR — transaction rolled back.');
    throw err;
  } finally {
    await db.close();
  }
}

async function bootstrap(names) {
  await db.authenticate();
  console.log('Connected to database.\n');
  await db.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  for (const name of names) {
    await db.query(`INSERT INTO _migrations (name) VALUES (:name) ON CONFLICT DO NOTHING`, { replacements: { name } });
    console.log(`  ✓ marked as applied: ${name}`);
  }
  console.log('\nBootstrap completed.');
  await db.close();
}

const command = process.argv[2];

if (command === 'bootstrap') {
  const names = process.argv.slice(3);
  if (names.length === 0) {
    console.error('Usage: node migrate-enums.js bootstrap "step name 1" "step name 2" ...');
    process.exit(1);
  }
  bootstrap(names).catch(err => { console.error(err.message); process.exit(1); });
} else {
  const direction = command === 'down' ? 'down' : 'up';
  console.log(`Running migration: ${direction.toUpperCase()}\n`);
  migrate(direction).catch(err => { console.error(err.message); process.exit(1); });
}
