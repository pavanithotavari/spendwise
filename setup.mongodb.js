/* global use, db */
// MongoDB Playground: create the SpendWise collections and model indexes.
use('spendwise');

const collections = db.getCollectionNames();

if (!collections.includes('users')) {
  db.createCollection('users');
}

if (!collections.includes('transactions')) {
  db.createCollection('transactions');
}

db.users.createIndex({ email: 1 }, { unique: true, name: 'email_1' });

db.transactions.createIndex(
  { owner: 1 },
  { name: 'owner_1' }
);

db.transactions.createIndex(
  { owner: 1, date: -1, createdAt: -1 },
  { name: 'owner_1_date_-1_createdAt_-1' }
);

console.log('SpendWise collections and indexes are ready.');
console.log('Users indexes:', db.users.getIndexes());
console.log('Transactions indexes:', db.transactions.getIndexes());
