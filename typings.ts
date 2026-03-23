/* eslint-disable */
import {
  CollectionCustomizer,
  TAggregation,
  TConditionTree,
  TPaginatedFilter,
  TPartialRow,
  TSortClause
} from '@forestadmin/agent';

export type _migrationsCustomizer = CollectionCustomizer<Schema, '_migrations'>;
export type _migrationsRecord = TPartialRow<Schema, '_migrations'>;
export type _migrationsConditionTree = TConditionTree<Schema, '_migrations'>;
export type _migrationsFilter = TPaginatedFilter<Schema, '_migrations'>;
export type _migrationsSortClause = TSortClause<Schema, '_migrations'>;
export type _migrationsAggregation = TAggregation<Schema, '_migrations'>;

export type EcommerceCustomersCustomizer = CollectionCustomizer<Schema, 'ecommerce_customers'>;
export type EcommerceCustomersRecord = TPartialRow<Schema, 'ecommerce_customers'>;
export type EcommerceCustomersConditionTree = TConditionTree<Schema, 'ecommerce_customers'>;
export type EcommerceCustomersFilter = TPaginatedFilter<Schema, 'ecommerce_customers'>;
export type EcommerceCustomersSortClause = TSortClause<Schema, 'ecommerce_customers'>;
export type EcommerceCustomersAggregation = TAggregation<Schema, 'ecommerce_customers'>;

export type EcommerceOrderItemsCustomizer = CollectionCustomizer<Schema, 'ecommerce_order_items'>;
export type EcommerceOrderItemsRecord = TPartialRow<Schema, 'ecommerce_order_items'>;
export type EcommerceOrderItemsConditionTree = TConditionTree<Schema, 'ecommerce_order_items'>;
export type EcommerceOrderItemsFilter = TPaginatedFilter<Schema, 'ecommerce_order_items'>;
export type EcommerceOrderItemsSortClause = TSortClause<Schema, 'ecommerce_order_items'>;
export type EcommerceOrderItemsAggregation = TAggregation<Schema, 'ecommerce_order_items'>;

export type EcommerceOrdersCustomizer = CollectionCustomizer<Schema, 'ecommerce_orders'>;
export type EcommerceOrdersRecord = TPartialRow<Schema, 'ecommerce_orders'>;
export type EcommerceOrdersConditionTree = TConditionTree<Schema, 'ecommerce_orders'>;
export type EcommerceOrdersFilter = TPaginatedFilter<Schema, 'ecommerce_orders'>;
export type EcommerceOrdersSortClause = TSortClause<Schema, 'ecommerce_orders'>;
export type EcommerceOrdersAggregation = TAggregation<Schema, 'ecommerce_orders'>;

export type EcommerceProductsCustomizer = CollectionCustomizer<Schema, 'ecommerce_products'>;
export type EcommerceProductsRecord = TPartialRow<Schema, 'ecommerce_products'>;
export type EcommerceProductsConditionTree = TConditionTree<Schema, 'ecommerce_products'>;
export type EcommerceProductsFilter = TPaginatedFilter<Schema, 'ecommerce_products'>;
export type EcommerceProductsSortClause = TSortClause<Schema, 'ecommerce_products'>;
export type EcommerceProductsAggregation = TAggregation<Schema, 'ecommerce_products'>;

export type EcommerceSupportTicketsCustomizer = CollectionCustomizer<Schema, 'ecommerce_support_tickets'>;
export type EcommerceSupportTicketsRecord = TPartialRow<Schema, 'ecommerce_support_tickets'>;
export type EcommerceSupportTicketsConditionTree = TConditionTree<Schema, 'ecommerce_support_tickets'>;
export type EcommerceSupportTicketsFilter = TPaginatedFilter<Schema, 'ecommerce_support_tickets'>;
export type EcommerceSupportTicketsSortClause = TSortClause<Schema, 'ecommerce_support_tickets'>;
export type EcommerceSupportTicketsAggregation = TAggregation<Schema, 'ecommerce_support_tickets'>;

export type PgStatStatementsCustomizer = CollectionCustomizer<Schema, 'pg_stat_statements'>;
export type PgStatStatementsRecord = TPartialRow<Schema, 'pg_stat_statements'>;
export type PgStatStatementsConditionTree = TConditionTree<Schema, 'pg_stat_statements'>;
export type PgStatStatementsFilter = TPaginatedFilter<Schema, 'pg_stat_statements'>;
export type PgStatStatementsSortClause = TSortClause<Schema, 'pg_stat_statements'>;
export type PgStatStatementsAggregation = TAggregation<Schema, 'pg_stat_statements'>;

export type PgStatStatementsInfoCustomizer = CollectionCustomizer<Schema, 'pg_stat_statements_info'>;
export type PgStatStatementsInfoRecord = TPartialRow<Schema, 'pg_stat_statements_info'>;
export type PgStatStatementsInfoConditionTree = TConditionTree<Schema, 'pg_stat_statements_info'>;
export type PgStatStatementsInfoFilter = TPaginatedFilter<Schema, 'pg_stat_statements_info'>;
export type PgStatStatementsInfoSortClause = TSortClause<Schema, 'pg_stat_statements_info'>;
export type PgStatStatementsInfoAggregation = TAggregation<Schema, 'pg_stat_statements_info'>;


export type Schema = {
  '_migrations': {
    plain: {
      'applied_at': string;
      'name': string;
    };
    nested: {};
    flat: {};
  };
  'ecommerce_customers': {
    plain: {
      'company_name': string;
      'contact_name': string | null;
      'country': string | null;
      'created_at': string | null;
      'email': string | null;
      'hubspot_owner': string | null;
      'id': number;
      'risk_flag': 'Delinquent buyer' | 'Frequent returns' | 'Good' | 'Plaintive';
      'segment': 'enterprise' | 'key_account' | 'smb' | null;
    };
    nested: {};
    flat: {};
  };
  'ecommerce_order_items': {
    plain: {
      'id': number;
      'order_id': number | null;
      'product_id': number | null;
      'quantity': number | null;
      'unit_price': number | null;
    };
    nested: {
      'order': Schema['ecommerce_orders']['plain'] & Schema['ecommerce_orders']['nested'];
      'product': Schema['ecommerce_products']['plain'] & Schema['ecommerce_products']['nested'];
    };
    flat: {
      'order:created_at': string | null;
      'order:customer_id': number | null;
      'order:gift_message': string | null;
      'order:id': number;
      'order:shipping_address': string | null;
      'order:status': 'approval escalation' | 'cancelled' | 'delivered' | 'pending' | 'shipped' | null;
      'order:total_amount': number | null;
      'product:category': 'gourmet' | 'lifestyle' | 'office' | 'wellness' | null;
      'product:id': number;
      'product:image_url': string | null;
      'product:is_active': boolean | null;
      'product:name': string;
      'product:provider_name': string | null;
      'product:retail_price': number | null;
      'product:season': 'permanent' | 'winter' | null;
      'product:sku': string | null;
      'product:stock_level': number | null;
      'product:wholesale_price': number | null;
      'order:customer:company_name': string;
      'order:customer:contact_name': string | null;
      'order:customer:country': string | null;
      'order:customer:created_at': string | null;
      'order:customer:email': string | null;
      'order:customer:hubspot_owner': string | null;
      'order:customer:id': number;
      'order:customer:risk_flag': 'Delinquent buyer' | 'Frequent returns' | 'Good' | 'Plaintive';
      'order:customer:segment': 'enterprise' | 'key_account' | 'smb' | null;
    };
  };
  'ecommerce_orders': {
    plain: {
      'created_at': string | null;
      'customer_id': number | null;
      'gift_message': string | null;
      'id': number;
      'shipping_address': string | null;
      'status': 'approval escalation' | 'cancelled' | 'delivered' | 'pending' | 'shipped' | null;
      'total_amount': number | null;
    };
    nested: {
      'customer': Schema['ecommerce_customers']['plain'] & Schema['ecommerce_customers']['nested'];
    };
    flat: {
      'customer:company_name': string;
      'customer:contact_name': string | null;
      'customer:country': string | null;
      'customer:created_at': string | null;
      'customer:email': string | null;
      'customer:hubspot_owner': string | null;
      'customer:id': number;
      'customer:risk_flag': 'Delinquent buyer' | 'Frequent returns' | 'Good' | 'Plaintive';
      'customer:segment': 'enterprise' | 'key_account' | 'smb' | null;
    };
  };
  'ecommerce_products': {
    plain: {
      'category': 'gourmet' | 'lifestyle' | 'office' | 'wellness' | null;
      'id': number;
      'image_url': string | null;
      'is_active': boolean | null;
      'name': string;
      'provider_name': string | null;
      'retail_price': number | null;
      'season': 'permanent' | 'winter' | null;
      'sku': string | null;
      'stock_level': number | null;
      'wholesale_price': number | null;
    };
    nested: {};
    flat: {};
  };
  'ecommerce_support_tickets': {
    plain: {
      'assigned_to': string | null;
      'category': 'billing' | 'customization' | 'logistics' | 'product_quality' | 'sales' | null;
      'customer_id': number | null;
      'id': number;
      'last_update': string | null;
      'priority': 'high' | 'low' | 'medium' | 'urgent' | null;
      'status': 'closed' | 'in_progress' | 'open' | 'pending_customer' | 'resolved' | null;
      'subject': string | null;
    };
    nested: {
      'customer': Schema['ecommerce_customers']['plain'] & Schema['ecommerce_customers']['nested'];
    };
    flat: {
      'customer:company_name': string;
      'customer:contact_name': string | null;
      'customer:country': string | null;
      'customer:created_at': string | null;
      'customer:email': string | null;
      'customer:hubspot_owner': string | null;
      'customer:id': number;
      'customer:risk_flag': 'Delinquent buyer' | 'Frequent returns' | 'Good' | 'Plaintive';
      'customer:segment': 'enterprise' | 'key_account' | 'smb' | null;
    };
  };
  'pg_stat_statements': {
    plain: {
      'calls': number | null;
      'jit_deform_count': number | null;
      'jit_deform_time': number | null;
      'jit_emission_count': number | null;
      'jit_emission_time': number | null;
      'jit_functions': number | null;
      'jit_generation_time': number | null;
      'jit_inlining_count': number | null;
      'jit_inlining_time': number | null;
      'jit_optimization_count': number | null;
      'jit_optimization_time': number | null;
      'local_blk_read_time': number | null;
      'local_blk_write_time': number | null;
      'local_blks_dirtied': number | null;
      'local_blks_hit': number | null;
      'local_blks_read': number | null;
      'local_blks_written': number | null;
      'max_exec_time': number | null;
      'max_plan_time': number | null;
      'mean_exec_time': number | null;
      'mean_plan_time': number | null;
      'min_exec_time': number | null;
      'min_plan_time': number | null;
      'minmax_stats_since': string | null;
      'plans': number | null;
      'query': string | null;
      'queryid': number | null;
      'rows': number | null;
      'shared_blk_read_time': number | null;
      'shared_blk_write_time': number | null;
      'shared_blks_dirtied': number | null;
      'shared_blks_hit': number | null;
      'shared_blks_read': number | null;
      'shared_blks_written': number | null;
      'stats_since': string | null;
      'stddev_exec_time': number | null;
      'stddev_plan_time': number | null;
      'temp_blk_read_time': number | null;
      'temp_blk_write_time': number | null;
      'temp_blks_read': number | null;
      'temp_blks_written': number | null;
      'toplevel': boolean;
      'total_exec_time': number | null;
      'total_plan_time': number | null;
      'wal_bytes': number | null;
      'wal_fpi': number | null;
      'wal_records': number | null;
    };
    nested: {};
    flat: {};
  };
  'pg_stat_statements_info': {
    plain: {
      'dealloc': number;
      'stats_reset': string | null;
    };
    nested: {};
    flat: {};
  };
};
