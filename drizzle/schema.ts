// PANDA POS Supabase Schema using Drizzle ORM (PostgreSQL)
import { pgTable, text, uuid, integer, timestamp, numeric } from 'drizzle-orm/pg-core';

// 1. Categories Table
export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description')
});

// 2. Users Table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull(), // 'admin', 'waiter', 'bartender'
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 3. Products Table
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  categoryId: uuid('category_id').references(() => categories.id).notNull(),
  currentStock: integer('current_stock').default(0).notNull(),
  minStock: integer('min_stock').default(0).notNull(),
  retailPrice: numeric('retail_price').notNull(),
  supplierPrice: numeric('supplier_price').notNull(),
  imageUrl: text('image_url'),
  barcode: text('bar_code'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// 4. Stock Updates Table
export const stockUpdates = pgTable('stock_updates', {
  id: uuid('id').primaryKey().defaultRandom(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  quantity: integer('quantity').notNull(), // Positive or negative
  reason: text('reason'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 5. Sales Table
export const sales = pgTable('sales', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  totalAmount: numeric('total_amount', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// 6. Sale Items Table
export const saleItems = pgTable('sale_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  saleId: uuid('sale_id').references(() => sales.id).notNull(),
  productId: uuid('product_id').references(() => products.id).notNull(),
  quantity: integer('quantity').notNull(),
  priceEach: numeric('price_each', { precision: 10, scale: 2 }).notNull(),
  paymentMethod: text('payment_method').notNull().default('Cash')
});

// 7. Tabs Table
export const tabs = pgTable('tabs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  name: text('name'), // Optional label: e.g. “VIP Tab”
  status: text('status').notNull().default('open'), // open | paid | cancelled
  type: text('type').notNull().default('normal'), // 'normal' | 'riders'
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// 8. Tab Items Table
export const tabItems = pgTable('tab_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name'),
  tabId: uuid('tab_id')
    .notNull()
    .references(() => tabs.id, { onDelete: 'cascade' }),
  productId: uuid('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'restrict' }),
  quantity: integer('quantity').notNull().default(1),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});
//7. Shift Table
export const shifts = pgTable('shifts', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').notNull().references(() => users.id),
  start_time: timestamp('start_time', { mode: 'date' }).notNull(),
  end_time: timestamp('end_time', { mode: 'date' }),
  status: text('status').default('active'),
});
