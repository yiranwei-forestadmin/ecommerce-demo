require('dotenv').config();
const { createAgent } = require('@forestadmin/agent');
const { createSqlDataSource } = require('@forestadmin/datasource-sql');

// Create the Forest Admin agent.
/**
 * @type {import('@forestadmin/agent').Agent<import('./typings').Schema>}
 */
const agent = createAgent({
  // Security tokens
  authSecret: process.env.FOREST_AUTH_SECRET,
  envSecret: process.env.FOREST_ENV_SECRET,

  // Make sure to set NODE_ENV to 'production' when you deploy your project
  isProduction: process.env.NODE_ENV === 'production',

  // Autocompletion of collection names and fields
  typingsPath: './typings.ts',
  typingsMaxDepth: 5,
});

// Connect your datasources
// All options are documented at https://docs.forestadmin.com/developer-guide-agents-nodejs/data-sources/connection
agent.addDataSource(
  createSqlDataSource(
    {
      uri: process.env.DATABASE_URI || process.env.DATABASE_URL,
      schema: process.env.DATABASE_SCHEMA,
      sslMode: process.env.DATABASE_SSL_MODE,
    },
    { liveQueryConnections: 'main_database' },
  ),
);

// Add the missing HasMany relationship: Orders → Order Items
agent.customizeCollection('ecommerce_orders', collection => {
  collection.addOneToManyRelation('order_items', 'ecommerce_order_items', {
    originKey: 'order_id',
  });

  collection.addAction('Create support ticket', {
    scope: 'Single',
    form: [
      {
        label: 'Subject',
        type: 'String',
        isRequired: true,
      },
      {
        label: 'Category',
        type: 'Enum',
        enumValues: ['billing', 'customization', 'logistics', 'product_quality', 'sales'],
        isRequired: true,
      },
      {
        label: 'Priority',
        type: 'Enum',
        enumValues: ['low', 'medium', 'high', 'urgent'],
        isRequired: true,
      },
      {
        label: 'Status',
        type: 'Enum',
        enumValues: ['open', 'in_progress', 'pending_customer', 'resolved', 'closed'],
        defaultValue: 'open',
        isRequired: true,
      },
      {
        label: 'Assigned to',
        type: 'String',
      },
    ],
    execute: async (context, resultBuilder) => {
      const order = await context.getRecord(['customer_id']);
      await context.dataSource.getCollection('ecommerce_support_tickets').create(context, [
        {
          customer_id:  order.customer_id,
          subject:      context.formValues['Subject'],
          category:     context.formValues['Category'],
          priority:     context.formValues['Priority'],
          status:       context.formValues['Status'],
          assigned_to:  context.formValues['Assigned to'] || null,
          last_update:  new Date().toISOString(),
        },
      ]);
      return resultBuilder.success('Support ticket created.');
    },
  });

  collection.addAction('Refund full order', {
    scope: 'Single',
    execute: async (context, resultBuilder) => {
      const [id] = await context.getRecordIds();
      await context.collection.update(
        { conditionTree: { field: 'id', operator: 'Equal', value: id } },
        { status: 'cancelled' },
      );
      return resultBuilder.success('Order has been cancelled.');
    },
  });
});

// Add customizations here.
// For instance, you can code custom actions, charts, create new fields or relationships, load plugins.
// As your project grows, you will need to split it into multiple files!
//
// Here is some code to get your started
//
// agent.customizeCollection('products', collection => {
//   // Actions are documented here:
//   // https://docs.forestadmin.com/developer-guide-agents-nodejs/agent-customization/actions
//   collection.addAction('Order new batch from supplier', {
//     scope: 'Single', // This action can be triggered product by product
//     form: [{ label: 'Quantity', type: 'Number', isRequired: true }],
//     execute: async (context, resultBuilder) => {
//       const product = await context.getRecord(['id', 'name'])
//       const quantity = context.formValues['Quantity'];

//       // ... Perform work here ...

//       return resultBuilder.success(`Your order for a batch of ${quantity} '${product.name}' was sent`);
//     }
//   });

//   // Search customization is documented here:
//   // https://docs.forestadmin.com/developer-guide-agents-nodejs/agent-customization/search
//   collection.replaceSearch(searchString => {
//     // user has most likely typed a product id, let's search only that column
//     if (searchString.match(/^prdid[\d]{8}/$))
//       return { field: 'id', operator: 'Equal', value: searchString };

//     // Otherwise assume that user wants to search for a product by name
//     return { field: 'name', operator: 'Contains', value: searchString };
//   });
// });

// Expose an HTTP endpoint.
agent.mountOnStandaloneServer(Number(process.env.PORT || process.env.APPLICATION_PORT));

// Start the agent.
agent.start().catch(error => {
  console.error('\x1b[31merror:\x1b[0m Forest Admin agent failed to start\n');
  console.error('');
  console.error(error.stack);
  process.exit(1);
});
