import type { Chapter, Level, SchemaModel } from "./types";

const catalogSchema: SchemaModel = {
  tables: [
    {
      id: "products",
      name: "products",
      columns: [
        { id: "products-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        { id: "products-name", name: "name", type: "TEXT", nullable: false },
        { id: "products-category", name: "category", type: "TEXT", nullable: false },
        { id: "products-price", name: "price", type: "REAL", nullable: false },
        { id: "products-stock", name: "stock", type: "INTEGER", nullable: false },
      ],
    },
  ],
};

const commerceSchema: SchemaModel = {
  tables: [
    {
      id: "customers",
      name: "customers",
      columns: [
        { id: "customers-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        { id: "customers-name", name: "name", type: "TEXT", nullable: false },
        { id: "customers-email", name: "email", type: "TEXT", nullable: false },
      ],
    },
    {
      id: "orders",
      name: "orders",
      columns: [
        { id: "orders-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        {
          id: "orders-customer-id",
          name: "customer_id",
          type: "INTEGER",
          references: { table: "customers", column: "id" },
        },
        { id: "orders-status", name: "status", type: "TEXT" },
        { id: "orders-created-at", name: "created_at", type: "TEXT" },
      ],
    },
    {
      id: "order-items",
      name: "order_items",
      columns: [
        { id: "order-items-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        {
          id: "order-items-order-id",
          name: "order_id",
          type: "INTEGER",
          references: { table: "orders", column: "id" },
        },
        {
          id: "order-items-product-id",
          name: "product_id",
          type: "INTEGER",
          references: { table: "products", column: "id" },
        },
        { id: "order-items-quantity", name: "quantity", type: "INTEGER" },
        { id: "order-items-unit-price", name: "unit_price", type: "REAL" },
      ],
    },
    ...catalogSchema.tables,
  ],
};

const supportSchema: SchemaModel = {
  tables: [
    {
      id: "accounts",
      name: "accounts",
      columns: [
        { id: "accounts-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        { id: "accounts-name", name: "name", type: "TEXT" },
        { id: "accounts-plan", name: "plan", type: "TEXT" },
      ],
    },
    {
      id: "tickets",
      name: "tickets",
      columns: [
        { id: "tickets-id", name: "id", type: "INTEGER", isPrimaryKey: true },
        {
          id: "tickets-account-id",
          name: "account_id",
          type: "INTEGER",
          references: { table: "accounts", column: "id" },
        },
        { id: "tickets-status", name: "status", type: "TEXT" },
        { id: "tickets-priority", name: "priority", type: "TEXT" },
        { id: "tickets-created-at", name: "created_at", type: "TEXT" },
      ],
    },
  ],
};

const catalogSeed = `
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL
);
INSERT INTO products VALUES
  (1, 'Packet Router', 'Hardware', 129.99, 8),
  (2, 'Query Hoodie', 'Apparel', 49.50, 31),
  (3, 'Index Stickers', 'Apparel', 6.00, 220),
  (4, 'Schema Notebook', 'Stationery', 12.75, 58),
  (5, 'Backup Drive', 'Hardware', 89.00, 14),
  (6, 'Latency Mug', 'Kitchen', 16.25, 0),
  (7, 'Null Badge', 'Apparel', 9.99, 96);
`;

const commerceSeed = `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL
);
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL
);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
INSERT INTO customers VALUES
  (1, 'Ada Lovelace', 'ada@example.com'),
  (2, 'Grace Hopper', 'grace@example.com'),
  (3, 'Katherine Johnson', 'katherine@example.com');
INSERT INTO products VALUES
  (1, 'Packet Router', 'Hardware', 129.99, 8),
  (2, 'Query Hoodie', 'Apparel', 49.50, 31),
  (3, 'Index Stickers', 'Apparel', 6.00, 220),
  (4, 'Schema Notebook', 'Stationery', 12.75, 58);
INSERT INTO orders VALUES
  (101, 1, 'paid', '2026-01-04'),
  (102, 2, 'paid', '2026-01-05'),
  (103, 1, 'refunded', '2026-01-07'),
  (104, 3, 'paid', '2026-01-09');
INSERT INTO order_items VALUES
  (1, 101, 1, 1, 129.99),
  (2, 101, 3, 5, 6.00),
  (3, 102, 2, 2, 49.50),
  (4, 103, 4, 1, 12.75),
  (5, 104, 1, 1, 129.99),
  (6, 104, 4, 3, 12.75);
`;

const supportSeed = `
CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  plan TEXT NOT NULL
);
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY,
  account_id INTEGER NOT NULL,
  status TEXT NOT NULL,
  priority TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);
INSERT INTO accounts VALUES
  (1, 'Northwind Ops', 'enterprise'),
  (2, 'Bluebird SaaS', 'growth'),
  (3, 'Pocket Shop', 'starter');
INSERT INTO tickets VALUES
  (201, 1, 'open', 'urgent', '2026-02-01'),
  (202, 1, 'closed', 'normal', '2026-02-02'),
  (203, 2, 'open', 'high', '2026-02-03'),
  (204, 2, 'open', 'normal', '2026-02-04'),
  (205, 3, 'closed', 'normal', '2026-02-05');
`;

const warehouseSeed = `
CREATE TABLE stock_movements (
  id INTEGER PRIMARY KEY,
  sku TEXT NOT NULL,
  location TEXT NOT NULL,
  movement_type TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  moved_at TEXT NOT NULL
);
INSERT INTO stock_movements VALUES
  (1, 'RTR-001', 'A1', 'inbound', 20, '2026-03-01'),
  (2, 'RTR-001', 'A1', 'outbound', 4, '2026-03-02'),
  (3, 'HDD-020', 'B2', 'inbound', 50, '2026-03-01'),
  (4, 'HDD-020', 'B2', 'outbound', 12, '2026-03-04'),
  (5, 'NTB-100', 'A1', 'inbound', 40, '2026-03-03'),
  (6, 'NTB-100', 'C3', 'inbound', 25, '2026-03-05');
`;

const saasSeed = `
CREATE TABLE subscriptions (
  id INTEGER PRIMARY KEY,
  account_name TEXT NOT NULL,
  plan TEXT NOT NULL,
  status TEXT NOT NULL,
  monthly_price REAL NOT NULL,
  seats INTEGER NOT NULL,
  started_at TEXT NOT NULL
);
INSERT INTO subscriptions VALUES
  (1, 'Northwind Ops', 'enterprise', 'active', 49, 25, '2025-11-01'),
  (2, 'Bluebird SaaS', 'growth', 'active', 29, 12, '2025-12-15'),
  (3, 'Pocket Shop', 'starter', 'paused', 12, 5, '2026-01-20'),
  (4, 'Orbit Labs', 'enterprise', 'active', 49, 40, '2026-02-01');
`;

const blankCommerceSchema: SchemaModel = {
  tables: [],
};

export const levels: Level[] = [
  {
    id: "level-001",
    title: "Catalog Scout",
    chapter: "Data Apprentice",
    order: 1,
    difficulty: "intro",
    scenario: "Your shop board needs a clean product list before opening day.",
    objectives: ["Select specific columns", "Read from one table"],
    brief: "Return every product name and category from the catalog.",
    starterSchema: catalogSchema,
    seedSql: catalogSeed,
    starterSql: "SELECT name, category\nFROM products;",
    tasks: [
      {
        id: "task-001",
        kind: "sql",
        prompt: "Show product name and category for every product.",
        successText: "The opening board can scan the catalog clearly.",
        failureFeedback: "Return exactly the name and category columns from products.",
        expectation: {
          columns: ["name", "category"],
          rows: [
            { name: "Packet Router", category: "Hardware" },
            { name: "Query Hoodie", category: "Apparel" },
            { name: "Index Stickers", category: "Apparel" },
            { name: "Schema Notebook", category: "Stationery" },
            { name: "Backup Drive", category: "Hardware" },
            { name: "Latency Mug", category: "Kitchen" },
            { name: "Null Badge", category: "Apparel" },
          ],
        },
      },
    ],
    hints: ["Use SELECT with a comma-separated column list.", "The table name is products."],
    scoring: { targetTrust: 80, targetLatency: 70, maxHintsForGold: 1 },
  },
  {
    id: "level-002",
    title: "Low Stock Sprint",
    chapter: "Data Apprentice",
    order: 2,
    difficulty: "easy",
    scenario: "The stock team wants the riskiest items first.",
    objectives: ["Use WHERE", "Sort rows", "Limit output"],
    brief: "Find the 3 stocked products with the lowest inventory.",
    starterSchema: catalogSchema,
    seedSql: catalogSeed,
    starterSql:
      "SELECT name, stock\nFROM products\nWHERE stock > 0\nORDER BY stock ASC\nLIMIT 3;",
    tasks: [
      {
        id: "task-002",
        kind: "sql",
        prompt: "Return name and stock for the 3 in-stock products with the lowest stock.",
        successText: "The warehouse crew has a tight restock queue.",
        failureFeedback:
          "Filter out zero stock, order by stock ascending, and return only three rows.",
        expectation: {
          columns: ["name", "stock"],
          ordered: true,
          rows: [
            { name: "Packet Router", stock: 8 },
            { name: "Backup Drive", stock: 14 },
            { name: "Query Hoodie", stock: 31 },
          ],
        },
      },
    ],
    hints: ["Use WHERE stock > 0.", "ORDER BY stock ASC keeps the smallest stock first."],
    scoring: { targetTrust: 82, targetLatency: 72, maxHintsForGold: 1 },
  },
  {
    id: "level-003",
    title: "Category Pulse",
    chapter: "Data Apprentice",
    order: 3,
    difficulty: "easy",
    scenario: "Your tycoon board tracks which departments carry the most SKUs.",
    objectives: ["Use COUNT", "Use GROUP BY", "Sort aggregate results"],
    brief: "Count products per category and rank the busiest categories first.",
    starterSchema: catalogSchema,
    seedSql: catalogSeed,
    starterSql:
      "SELECT category, COUNT(*) AS product_count\nFROM products\nGROUP BY category\nORDER BY product_count DESC, category ASC;",
    tasks: [
      {
        id: "task-003",
        kind: "sql",
        prompt: "Return category and product_count, ordered by product_count descending.",
        successText: "The catalog pulse board is live.",
        failureFeedback:
          "Group by category, use COUNT(*) AS product_count, and sort by count descending.",
        expectation: {
          columns: ["category", "product_count"],
          ordered: true,
          rows: [
            { category: "Apparel", product_count: 3 },
            { category: "Hardware", product_count: 2 },
            { category: "Kitchen", product_count: 1 },
            { category: "Stationery", product_count: 1 },
          ],
        },
      },
    ],
    hints: ["Aggregates need GROUP BY.", "Alias COUNT(*) as product_count."],
    scoring: { targetTrust: 84, targetLatency: 75, maxHintsForGold: 1 },
  },
  {
    id: "level-004",
    title: "Entity Kickoff",
    chapter: "Schema Architect",
    order: 4,
    difficulty: "easy",
    scenario: "The shop is growing beyond spreadsheets.",
    objectives: ["Create entities", "Choose primary keys", "Name stable columns"],
    brief: "Model customers and orders as separate entities.",
    starterSchema: blankCommerceSchema,
    seedSql: commerceSeed,
    starterSql: "-- Build the schema in the ERD panel.",
    tasks: [
      {
        id: "task-004",
        kind: "schema",
        prompt: "Create customers and orders tables with integer id primary keys.",
        successText: "Customers and orders now have durable identities.",
        failureFeedback: "Create customers and orders with id primary keys.",
        schemaRequirement: {
          requiredTables: ["customers", "orders"],
          requiredColumns: [
            { table: "customers", column: "id", type: "INTEGER" },
            { table: "customers", column: "name", type: "TEXT" },
            { table: "orders", column: "id", type: "INTEGER" },
            { table: "orders", column: "created_at", type: "TEXT" },
          ],
          requiredPrimaryKeys: [
            { table: "customers", column: "id" },
            { table: "orders", column: "id" },
          ],
        },
      },
    ],
    hints: ["Every table needs a stable primary key.", "Use customers.name and orders.created_at."],
    scoring: { targetTrust: 84, targetLatency: 76, maxHintsForGold: 1 },
  },
  {
    id: "level-005",
    title: "1NF Cleanup",
    chapter: "Schema Architect",
    order: 5,
    difficulty: "medium",
    scenario: "A supplier spreadsheet stores repeated product columns on one row.",
    objectives: ["Avoid repeating groups", "Represent one fact per column"],
    brief: "Design a products table without product_1/product_2 style columns.",
    starterSchema: blankCommerceSchema,
    seedSql: catalogSeed,
    starterSql: "-- Build products(id, name, category, price, stock) in the ERD panel.",
    tasks: [
      {
        id: "task-005",
        kind: "schema",
        prompt: "Create a first-normal-form products table.",
        successText: "The catalog no longer hides repeated groups inside columns.",
        failureFeedback: "Use one products table with atomic columns and no numbered groups.",
        schemaRequirement: {
          requiredTables: ["products"],
          requiredColumns: [
            { table: "products", column: "id", type: "INTEGER" },
            { table: "products", column: "name", type: "TEXT" },
            { table: "products", column: "category", type: "TEXT" },
            { table: "products", column: "price", type: "REAL" },
            { table: "products", column: "stock", type: "INTEGER" },
          ],
          requiredPrimaryKeys: [{ table: "products", column: "id" }],
          disallowRepeatingGroups: true,
        },
      },
    ],
    hints: ["1NF wants atomic values.", "Do not create columns such as product_1 or product_2."],
    scoring: { targetTrust: 86, targetLatency: 78, maxHintsForGold: 1 },
  },
  {
    id: "level-006",
    title: "Order Link",
    chapter: "Schema Architect",
    order: 6,
    difficulty: "medium",
    scenario: "Finance cannot tell which customer owns each order.",
    objectives: ["Add foreign keys", "Model one-to-many relationships"],
    brief: "Connect orders to customers through customer_id.",
    starterSchema: {
      tables: commerceSchema.tables.filter((table) => ["customers", "orders"].includes(table.name)),
    },
    seedSql: commerceSeed,
    starterSql: "-- Ensure orders.customer_id references customers.id.",
    tasks: [
      {
        id: "task-006",
        kind: "schema",
        prompt: "Add a foreign key from orders.customer_id to customers.id.",
        successText: "Every order now has a traceable customer owner.",
        failureFeedback: "orders.customer_id must reference customers.id.",
        schemaRequirement: {
          requiredTables: ["customers", "orders"],
          requiredColumns: [
            { table: "orders", column: "customer_id", type: "INTEGER" },
            { table: "customers", column: "id", type: "INTEGER" },
          ],
          requiredForeignKeys: [
            {
              table: "orders",
              column: "customer_id",
              references: { table: "customers", column: "id" },
            },
          ],
        },
      },
    ],
    hints: ["The child table keeps the parent id.", "orders.customer_id should point at customers.id."],
    scoring: { targetTrust: 88, targetLatency: 80, maxHintsForGold: 1 },
  },
  {
    id: "level-007",
    title: "Line Item Split",
    chapter: "Schema Architect",
    order: 7,
    difficulty: "hard",
    scenario: "Orders can contain many products, and products can appear in many orders.",
    objectives: ["Model many-to-many", "Use junction tables", "Preserve line quantity"],
    brief: "Create order_items to connect orders and products.",
    starterSchema: {
      tables: commerceSchema.tables.filter((table) =>
        ["customers", "orders", "products"].includes(table.name),
      ),
    },
    seedSql: commerceSeed,
    starterSql: "-- Add order_items(order_id, product_id, quantity, unit_price).",
    tasks: [
      {
        id: "task-007",
        kind: "schema",
        prompt: "Create order_items with foreign keys to orders and products.",
        successText: "The board can now track every product inside every order.",
        failureFeedback: "Create order_items with order_id and product_id foreign keys.",
        schemaRequirement: {
          requiredTables: ["order_items"],
          requiredColumns: [
            { table: "order_items", column: "id", type: "INTEGER" },
            { table: "order_items", column: "order_id", type: "INTEGER" },
            { table: "order_items", column: "product_id", type: "INTEGER" },
            { table: "order_items", column: "quantity", type: "INTEGER" },
            { table: "order_items", column: "unit_price", type: "REAL" },
          ],
          requiredPrimaryKeys: [{ table: "order_items", column: "id" }],
          requiredForeignKeys: [
            {
              table: "order_items",
              column: "order_id",
              references: { table: "orders", column: "id" },
            },
            {
              table: "order_items",
              column: "product_id",
              references: { table: "products", column: "id" },
            },
          ],
        },
      },
    ],
    hints: ["Many-to-many needs a table in the middle.", "Quantity belongs on the line item."],
    scoring: { targetTrust: 90, targetLatency: 82, maxHintsForGold: 1 },
  },
  {
    id: "level-008",
    title: "Ticket Normalization",
    chapter: "Schema Architect",
    order: 8,
    difficulty: "hard",
    scenario: "Support tickets repeat account plan data in every ticket row.",
    objectives: ["Separate dependent facts", "Apply 3NF", "Use lookup ownership"],
    brief: "Keep account facts on accounts and ticket facts on tickets.",
    starterSchema: { tables: [] },
    seedSql: supportSeed,
    starterSql: "-- Build accounts and tickets, then connect tickets.account_id.",
    tasks: [
      {
        id: "task-008",
        kind: "schema",
        prompt: "Create accounts and tickets so plan belongs to accounts, not tickets.",
        successText: "Support data is normalized enough to scale.",
        failureFeedback: "Use accounts(plan) and tickets(account_id, status, priority).",
        schemaRequirement: {
          requiredTables: ["accounts", "tickets"],
          requiredColumns: [
            { table: "accounts", column: "id", type: "INTEGER" },
            { table: "accounts", column: "plan", type: "TEXT" },
            { table: "tickets", column: "account_id", type: "INTEGER" },
            { table: "tickets", column: "status", type: "TEXT" },
            { table: "tickets", column: "priority", type: "TEXT" },
          ],
          requiredPrimaryKeys: [
            { table: "accounts", column: "id" },
            { table: "tickets", column: "id" },
          ],
          requiredForeignKeys: [
            {
              table: "tickets",
              column: "account_id",
              references: { table: "accounts", column: "id" },
            },
          ],
        },
      },
    ],
    hints: ["3NF keeps account plan dependent on account, not ticket.", "tickets.account_id links back to accounts.id."],
    scoring: { targetTrust: 90, targetLatency: 82, maxHintsForGold: 2 },
  },
  {
    id: "level-009",
    title: "Customer Orders",
    chapter: "Query Operator",
    order: 9,
    difficulty: "medium",
    scenario: "Operations wants paid orders with human-readable customer names.",
    objectives: ["Use INNER JOIN", "Filter joined rows"],
    brief: "Join orders to customers and list paid order owners.",
    starterSchema: commerceSchema,
    seedSql: commerceSeed,
    starterSql:
      "SELECT orders.id AS order_id, customers.name\nFROM orders\nJOIN customers ON customers.id = orders.customer_id\nWHERE orders.status = 'paid'\nORDER BY orders.id;",
    tasks: [
      {
        id: "task-009",
        kind: "sql",
        prompt: "Return order_id and customer name for paid orders, ordered by order_id.",
        successText: "Paid orders now have a readable operations queue.",
        failureFeedback: "Join customers to orders on customer id and filter paid orders.",
        expectation: {
          columns: ["order_id", "name"],
          ordered: true,
          rows: [
            { order_id: 101, name: "Ada Lovelace" },
            { order_id: 102, name: "Grace Hopper" },
            { order_id: 104, name: "Katherine Johnson" },
          ],
        },
      },
    ],
    hints: ["orders.customer_id matches customers.id.", "Alias orders.id as order_id."],
    scoring: { targetTrust: 88, targetLatency: 80, maxHintsForGold: 1 },
  },
  {
    id: "level-010",
    title: "Open Support Board",
    chapter: "Query Operator",
    order: 10,
    difficulty: "medium",
    scenario: "The support desk wants open tickets with account names and plans.",
    objectives: ["Join support data", "Sort by priority owner"],
    brief: "Join tickets to accounts for open work.",
    starterSchema: supportSchema,
    seedSql: supportSeed,
    starterSql:
      "SELECT tickets.id AS ticket_id, accounts.name, accounts.plan, tickets.priority\nFROM tickets\nJOIN accounts ON accounts.id = tickets.account_id\nWHERE tickets.status = 'open'\nORDER BY tickets.id;",
    tasks: [
      {
        id: "task-010",
        kind: "sql",
        prompt: "Return ticket_id, account name, plan, and priority for open tickets.",
        successText: "Support can triage open work with account context.",
        failureFeedback: "Join tickets to accounts and filter status = 'open'.",
        expectation: {
          columns: ["ticket_id", "name", "plan", "priority"],
          ordered: true,
          rows: [
            { ticket_id: 201, name: "Northwind Ops", plan: "enterprise", priority: "urgent" },
            { ticket_id: 203, name: "Bluebird SaaS", plan: "growth", priority: "high" },
            { ticket_id: 204, name: "Bluebird SaaS", plan: "growth", priority: "normal" },
          ],
        },
      },
    ],
    hints: ["tickets.account_id points to accounts.id.", "Filter open tickets before or after the join."],
    scoring: { targetTrust: 89, targetLatency: 81, maxHintsForGold: 1 },
  },
  {
    id: "level-011",
    title: "Revenue Matrix",
    chapter: "Query Operator",
    order: 11,
    difficulty: "hard",
    scenario: "The CEO wants revenue by paid customer.",
    objectives: ["Join across line items", "Aggregate revenue", "Avoid refunded orders"],
    brief: "Calculate paid revenue for each customer.",
    starterSchema: commerceSchema,
    seedSql: commerceSeed,
    starterSql:
      "SELECT customers.name, ROUND(SUM(order_items.quantity * order_items.unit_price), 2) AS revenue\nFROM customers\nJOIN orders ON orders.customer_id = customers.id\nJOIN order_items ON order_items.order_id = orders.id\nWHERE orders.status = 'paid'\nGROUP BY customers.id, customers.name\nORDER BY revenue DESC;",
    tasks: [
      {
        id: "task-011",
        kind: "sql",
        prompt: "Return customer name and revenue for paid orders, ordered by revenue descending.",
        successText: "The revenue board is correct and refund-safe.",
        failureFeedback:
          "Join customers, orders, and order_items. Exclude refunded orders before summing.",
        expectation: {
          columns: ["name", "revenue"],
          ordered: true,
          rows: [
            { name: "Katherine Johnson", revenue: 168.24 },
            { name: "Ada Lovelace", revenue: 159.99 },
            { name: "Grace Hopper", revenue: 99 },
          ],
        },
      },
    ],
    hints: ["Revenue is quantity * unit_price.", "Filter orders.status = 'paid' before grouping."],
    scoring: { targetTrust: 91, targetLatency: 84, maxHintsForGold: 1 },
  },
  {
    id: "level-012",
    title: "Duplicate Join Debug",
    chapter: "Query Operator",
    order: 12,
    difficulty: "hard",
    scenario: "A careless join doubled the catalog totals.",
    objectives: ["Debug join paths", "Group by stable ids", "Spot duplicate multipliers"],
    brief: "Report units sold by product from paid orders only.",
    starterSchema: commerceSchema,
    seedSql: commerceSeed,
    starterSql:
      "SELECT products.name, SUM(order_items.quantity) AS units_sold\nFROM products\nJOIN order_items ON order_items.product_id = products.id\nJOIN orders ON orders.id = order_items.order_id\nWHERE orders.status = 'paid'\nGROUP BY products.id, products.name\nORDER BY units_sold DESC, products.name ASC;",
    tasks: [
      {
        id: "task-012",
        kind: "sql",
        prompt: "Return product name and units_sold from paid orders only.",
        successText: "The report avoids accidental duplicate multiplication.",
        failureFeedback: "Join each table once on its real key and group by product.",
        expectation: {
          columns: ["name", "units_sold"],
          ordered: true,
          rows: [
            { name: "Index Stickers", units_sold: 5 },
            { name: "Schema Notebook", units_sold: 3 },
            { name: "Query Hoodie", units_sold: 2 },
            { name: "Packet Router", units_sold: 2 },
          ],
        },
      },
    ],
    hints: ["Do not join products directly to orders.", "order_items is the bridge."],
    scoring: { targetTrust: 92, targetLatency: 84, maxHintsForGold: 2 },
  },
  {
    id: "level-013",
    title: "MRR Console",
    chapter: "Query Operator",
    order: 13,
    difficulty: "medium",
    scenario: "The SaaS desk needs active monthly recurring revenue by plan.",
    objectives: ["Use arithmetic expressions", "Aggregate filtered rows"],
    brief: "Calculate active MRR by plan.",
    starterSchema: {
      tables: [
        {
          id: "subscriptions",
          name: "subscriptions",
          columns: [
            { id: "subscriptions-id", name: "id", type: "INTEGER", isPrimaryKey: true },
            { id: "subscriptions-plan", name: "plan", type: "TEXT" },
            { id: "subscriptions-status", name: "status", type: "TEXT" },
            { id: "subscriptions-monthly-price", name: "monthly_price", type: "REAL" },
            { id: "subscriptions-seats", name: "seats", type: "INTEGER" },
          ],
        },
      ],
    },
    seedSql: saasSeed,
    starterSql:
      "SELECT plan, SUM(monthly_price * seats) AS mrr\nFROM subscriptions\nWHERE status = 'active'\nGROUP BY plan\nORDER BY mrr DESC;",
    tasks: [
      {
        id: "task-013",
        kind: "sql",
        prompt: "Return plan and mrr for active subscriptions, ordered by mrr descending.",
        successText: "The SaaS board can forecast active MRR.",
        failureFeedback: "Filter active subscriptions and sum monthly_price * seats.",
        expectation: {
          columns: ["plan", "mrr"],
          ordered: true,
          rows: [
            { plan: "enterprise", mrr: 3185 },
            { plan: "growth", mrr: 348 },
          ],
        },
      },
    ],
    hints: ["Paused subscriptions do not count.", "MRR is monthly_price * seats."],
    scoring: { targetTrust: 90, targetLatency: 84, maxHintsForGold: 1 },
  },
  {
    id: "level-014",
    title: "Email Lookup Index",
    chapter: "Performance Tycoon",
    order: 14,
    difficulty: "medium",
    scenario: "Customer support looks up accounts by email hundreds of times per hour.",
    objectives: ["Create single-column indexes", "Read query plans"],
    brief: "Add an index that helps email lookup.",
    starterSchema: commerceSchema,
    seedSql: commerceSeed,
    starterSql:
      "CREATE INDEX idx_customers_email ON customers(email);\nSELECT id, name\nFROM customers\nWHERE email = 'grace@example.com';",
    tasks: [
      {
        id: "task-014",
        kind: "index",
        prompt: "Create an index on customers.email, then return id and name for Grace.",
        successText: "Support lookup moved from a scan toward an indexed search.",
        failureFeedback: "Create an index on customers(email) and keep the lookup result correct.",
        expectation: {
          columns: ["id", "name"],
          rows: [{ id: 2, name: "Grace Hopper" }],
        },
        indexRequirement: {
          requiredIndexes: [{ table: "customers", columns: ["email"] }],
          maxCreatedIndexes: 1,
          expectedPlanFragments: ["USING INDEX"],
        },
      },
    ],
    hints: ["Use CREATE INDEX idx_customers_email ON customers(email).", "The final SELECT should filter email."],
    scoring: { targetTrust: 91, targetLatency: 90, maxHintsForGold: 1 },
  },
  {
    id: "level-015",
    title: "Support Queue Composite",
    chapter: "Performance Tycoon",
    order: 15,
    difficulty: "hard",
    scenario: "The support queue filters by account and status together.",
    objectives: ["Create composite indexes", "Match predicate order", "Preserve result correctness"],
    brief: "Create a composite index for account open-ticket lookup.",
    starterSchema: supportSchema,
    seedSql: supportSeed,
    starterSql:
      "CREATE INDEX idx_tickets_account_status ON tickets(account_id, status);\nSELECT id, priority\nFROM tickets\nWHERE account_id = 2 AND status = 'open'\nORDER BY id;",
    tasks: [
      {
        id: "task-015",
        kind: "index",
        prompt: "Index tickets(account_id, status), then return open ticket id and priority for account 2.",
        successText: "The support queue now has a clean composite access path.",
        failureFeedback: "Use one composite index on account_id and status, then keep the result correct.",
        expectation: {
          columns: ["id", "priority"],
          ordered: true,
          rows: [
            { id: 203, priority: "high" },
            { id: 204, priority: "normal" },
          ],
        },
        indexRequirement: {
          requiredIndexes: [{ table: "tickets", columns: ["account_id", "status"] }],
          maxCreatedIndexes: 1,
          expectedPlanFragments: ["USING INDEX"],
        },
      },
    ],
    hints: ["Composite indexes should mirror frequent multi-column filters.", "Use one index, not two, for this mission."],
    scoring: { targetTrust: 92, targetLatency: 92, maxHintsForGold: 1 },
  },
  {
    id: "level-016",
    title: "Warehouse Write Cost",
    chapter: "Performance Tycoon",
    order: 16,
    difficulty: "hard",
    scenario: "The warehouse ingest stream slows down when every column gets indexed.",
    objectives: ["Avoid over-indexing", "Choose selective composite keys"],
    brief: "Index the stock lookup path without creating extra write overhead.",
    starterSchema: {
      tables: [
        {
          id: "stock-movements",
          name: "stock_movements",
          columns: [
            { id: "stock-id", name: "id", type: "INTEGER", isPrimaryKey: true },
            { id: "stock-sku", name: "sku", type: "TEXT" },
            { id: "stock-location", name: "location", type: "TEXT" },
            { id: "stock-type", name: "movement_type", type: "TEXT" },
            { id: "stock-quantity", name: "quantity", type: "INTEGER" },
          ],
        },
      ],
    },
    seedSql: warehouseSeed,
    starterSql:
      "CREATE INDEX idx_stock_sku_location ON stock_movements(sku, location);\nSELECT sku, location, SUM(CASE WHEN movement_type = 'inbound' THEN quantity ELSE -quantity END) AS on_hand\nFROM stock_movements\nWHERE sku = 'RTR-001' AND location = 'A1'\nGROUP BY sku, location;",
    tasks: [
      {
        id: "task-016",
        kind: "index",
        prompt: "Use one composite index for sku and location, then calculate on_hand for RTR-001 at A1.",
        successText: "The lookup is fast without taxing every warehouse write.",
        failureFeedback: "Create only one index on stock_movements(sku, location) and keep the stock math correct.",
        expectation: {
          columns: ["sku", "location", "on_hand"],
          rows: [{ sku: "RTR-001", location: "A1", on_hand: 16 }],
        },
        indexRequirement: {
          requiredIndexes: [{ table: "stock_movements", columns: ["sku", "location"] }],
          maxCreatedIndexes: 1,
          expectedPlanFragments: ["USING INDEX"],
        },
      },
    ],
    hints: ["One useful composite index beats many low-value indexes.", "Outbound quantities subtract from on_hand."],
    scoring: { targetTrust: 92, targetLatency: 92, maxHintsForGold: 2 },
  },
  {
    id: "level-017",
    title: "Subscription Fast Lane",
    chapter: "Performance Tycoon",
    order: 17,
    difficulty: "hard",
    scenario: "Revenue dashboards constantly filter active plans before grouping.",
    objectives: ["Index filtered reporting paths", "Balance read speed and write cost"],
    brief: "Create an index that helps active-plan reporting and return MRR.",
    starterSchema: {
      tables: [
        {
          id: "subscriptions",
          name: "subscriptions",
          columns: [
            { id: "subs-id", name: "id", type: "INTEGER", isPrimaryKey: true },
            { id: "subs-plan", name: "plan", type: "TEXT" },
            { id: "subs-status", name: "status", type: "TEXT" },
            { id: "subs-price", name: "monthly_price", type: "REAL" },
            { id: "subs-seats", name: "seats", type: "INTEGER" },
          ],
        },
      ],
    },
    seedSql: saasSeed,
    starterSql:
      "CREATE INDEX idx_subscriptions_status_plan ON subscriptions(status, plan);\nSELECT plan, SUM(monthly_price * seats) AS mrr\nFROM subscriptions\nWHERE status = 'active'\nGROUP BY plan\nORDER BY mrr DESC;",
    tasks: [
      {
        id: "task-017",
        kind: "index",
        prompt: "Index subscriptions(status, plan), then return active MRR by plan.",
        successText: "The revenue console has a reporting-grade access path.",
        failureFeedback: "Use a composite index on status and plan, and keep MRR grouped by plan.",
        expectation: {
          columns: ["plan", "mrr"],
          ordered: true,
          rows: [
            { plan: "enterprise", mrr: 3185 },
            { plan: "growth", mrr: 348 },
          ],
        },
        indexRequirement: {
          requiredIndexes: [{ table: "subscriptions", columns: ["status", "plan"] }],
          maxCreatedIndexes: 1,
          expectedPlanFragments: ["USING INDEX"],
        },
      },
    ],
    hints: ["The WHERE column should lead the composite index.", "The GROUP BY column can come next."],
    scoring: { targetTrust: 93, targetLatency: 93, maxHintsForGold: 2 },
  },
  {
    id: "level-018",
    title: "Launch Day Boss",
    chapter: "Performance Tycoon",
    order: 18,
    difficulty: "boss",
    scenario: "Launch day combines clean schema, accurate revenue, and fast customer lookup.",
    objectives: ["Model order lines", "Calculate revenue", "Add a targeted index"],
    brief: "Prove the data business can ship under pressure.",
    starterSchema: blankCommerceSchema,
    seedSql: commerceSeed,
    starterSql:
      "CREATE INDEX idx_customers_email ON customers(email);\nSELECT customers.name, ROUND(SUM(order_items.quantity * order_items.unit_price), 2) AS revenue\nFROM customers\nJOIN orders ON orders.customer_id = customers.id\nJOIN order_items ON order_items.order_id = orders.id\nWHERE orders.status = 'paid'\nGROUP BY customers.id, customers.name\nORDER BY revenue DESC;",
    tasks: [
      {
        id: "task-018a",
        kind: "schema",
        prompt: "Create customers, orders, products, and order_items with the needed keys.",
        successText: "The launch schema can represent real orders.",
        failureFeedback: "Model customers, orders, products, and order_items with foreign keys.",
        schemaRequirement: {
          requiredTables: ["customers", "orders", "products", "order_items"],
          requiredColumns: [
            { table: "customers", column: "id", type: "INTEGER" },
            { table: "orders", column: "customer_id", type: "INTEGER" },
            { table: "order_items", column: "order_id", type: "INTEGER" },
            { table: "order_items", column: "product_id", type: "INTEGER" },
            { table: "order_items", column: "quantity", type: "INTEGER" },
            { table: "order_items", column: "unit_price", type: "REAL" },
          ],
          requiredForeignKeys: [
            {
              table: "orders",
              column: "customer_id",
              references: { table: "customers", column: "id" },
            },
            {
              table: "order_items",
              column: "order_id",
              references: { table: "orders", column: "id" },
            },
            {
              table: "order_items",
              column: "product_id",
              references: { table: "products", column: "id" },
            },
          ],
        },
      },
      {
        id: "task-018b",
        kind: "index",
        prompt: "Create customers(email), then return paid revenue by customer.",
        successText: "Launch day query and lookup performance are both ready.",
        failureFeedback: "Add the customer email index and keep paid revenue correct.",
        expectation: {
          columns: ["name", "revenue"],
          ordered: true,
          rows: [
            { name: "Katherine Johnson", revenue: 168.24 },
            { name: "Ada Lovelace", revenue: 159.99 },
            { name: "Grace Hopper", revenue: 99 },
          ],
        },
        indexRequirement: {
          requiredIndexes: [{ table: "customers", columns: ["email"] }],
          maxCreatedIndexes: 1,
        },
      },
    ],
    hints: [
      "The schema task mirrors the commerce data model.",
      "Keep refunded orders out of revenue.",
      "Only one index is required for launch day.",
    ],
    scoring: { targetTrust: 95, targetLatency: 94, maxHintsForGold: 2 },
  },
];

export const chapters: Chapter[] = [
  "Data Apprentice",
  "Schema Architect",
  "Query Operator",
  "Performance Tycoon",
];

export function getLevelById(levelId: string) {
  return levels.find((level) => level.id === levelId);
}

export function getNextLevel(levelId: string) {
  const current = getLevelById(levelId);
  if (!current) {
    return undefined;
  }
  return levels.find((level) => level.order === current.order + 1);
}

export function getUnlockedLevelIds(completedLevelIds: string[]) {
  const completed = new Set(completedLevelIds);
  const unlocked = new Set<string>(["level-001"]);

  for (const level of levels) {
    if (completed.has(level.id)) {
      const next = levels.find((candidate) => candidate.order === level.order + 1);
      if (next) {
        unlocked.add(next.id);
      }
    }
  }

  return [...unlocked];
}

export function getRecommendedLevel(completedLevelIds: string[]) {
  const unlocked = new Set(getUnlockedLevelIds(completedLevelIds));
  return levels.find((level) => unlocked.has(level.id) && !completedLevelIds.includes(level.id)) ?? levels[0];
}
