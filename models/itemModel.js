// ============================================================
// models/itemModel.js — Data Access Layer for "items"
// ============================================================
//
// PURPOSE:
// This module contains ALL the database queries for the "items"
// table. No other file in the project should write raw SQL.
//
// WHY a separate Model layer?
// This follows the MVC (Model-View-Controller) pattern:
//   - Model      → Talks to the database (this file)
//   - View       → Renders HTML (EJS templates, built later)
//   - Controller → Handles HTTP requests and connects M ↔ V
//
// By isolating database logic here, we get:
//   1. Reusability — Both the API controller and the web
//      controller call the same model functions. No duplicated SQL.
//   2. Testability — We can test database queries independently.
//   3. Maintainability — If we switch from SQLite to PostgreSQL
//      someday, we only change this one file.
// ============================================================

// ------------------------------------------------------------
// STEP 1: Import the database connection
// ------------------------------------------------------------

// We import the `db` object from our config file. Remember,
// `require` in Node.js caches modules — so no matter how many
// files import this, they all share the SAME database connection.
const db = require('../config/database');

// ============================================================
// STEP 2: Prepare SQL statements
// ============================================================
//
// `db.prepare(sql)` compiles a SQL string into a reusable
// "prepared statement" object. This is a performance best
// practice because:
//
//   1. The SQL is parsed and optimized ONCE, at startup.
//   2. On each execution, only the parameter values change.
//   3. It also prevents SQL injection attacks, because user
//      input is treated as DATA, never as executable SQL code.
//
// The `?` characters are "parameter placeholders". When we
// run the statement, we pass actual values to replace them.
// SQLite will safely escape/bind these values, so even if a
// user types something malicious like `'; DROP TABLE items;--`,
// it will be treated as a harmless string, not a SQL command.
// ============================================================

// --- GET ALL ---
// "SELECT * FROM items" retrieves every column of every row.
// "ORDER BY created_at DESC" sorts the results so the newest
// items appear first (DESC = descending = latest first).
const getAllStmt = db.prepare('SELECT * FROM items ORDER BY created_at DESC');

// --- GET BY ID ---
// "WHERE id = ?" filters to a single row whose `id` column
// matches the value we'll provide. Since `id` is the primary
// key, this will always return zero or one row.
const getByIdStmt = db.prepare('SELECT * FROM items WHERE id = ?');

// --- INSERT ---
// "INSERT INTO items (name, description, price)" adds a new row.
// "VALUES (?, ?, ?)" are the three placeholder values we'll supply.
// We intentionally omit `id` (auto-generated), `created_at` and
// `updated_at` (both default to CURRENT_TIMESTAMP).
const createStmt = db.prepare(
  'INSERT INTO items (name, description, price) VALUES (?, ?, ?)'
);

// --- UPDATE ---
// "SET name = ?, description = ?, price = ?" overwrites the three
// editable columns with new values.
// "updated_at = CURRENT_TIMESTAMP" refreshes the timestamp so we
// know when this row was last modified.
// "WHERE id = ?" ensures we only update the intended row.
const updateStmt = db.prepare(
  `UPDATE items
   SET name = ?, description = ?, price = ?, updated_at = CURRENT_TIMESTAMP
   WHERE id = ?`
);

// --- DELETE ---
// "DELETE FROM items WHERE id = ?" removes exactly one row.
// If no row with that id exists, it simply does nothing
// (no error is thrown).
const deleteStmt = db.prepare('DELETE FROM items WHERE id = ?');

// ============================================================
// STEP 3: Export model functions
// ============================================================
//
// Each exported function wraps a prepared statement call.
// Controllers will call these functions — they never see raw SQL.
//
// `module.exports = { ... }` exports an object with named
// functions. Other files can then do:
//   const Item = require('../models/itemModel');
//   const allItems = Item.getAll();
// ============================================================

module.exports = {

  // ----------------------------------------------------------
  // getAll() → Array of Objects
  // ----------------------------------------------------------
  // `.all()` executes the SELECT and returns an array of row
  // objects. Example return value:
  // [
  //   { id: 1, name: "Widget", description: "A cool widget",
  //     price: 9.99, created_at: "2026-04-19 ...", ... },
  //   { id: 2, name: "Gadget", ... }
  // ]
  // If the table is empty, it returns an empty array [].
  getAll() {
    return getAllStmt.all();
  },

  // ----------------------------------------------------------
  // getById(id) → Object or undefined
  // ----------------------------------------------------------
  // `.get(id)` executes the SELECT and returns the FIRST
  // matching row as a plain object. If no row matches, it
  // returns `undefined` (not null, not an error).
  //
  // The `id` argument replaces the `?` placeholder.
  getById(id) {
    return getByIdStmt.get(id);
  },

  // ----------------------------------------------------------
  // create({ name, description, price }) → Object
  // ----------------------------------------------------------
  // `.run(...)` executes an INSERT/UPDATE/DELETE and returns an
  // info object with two useful properties:
  //   - `changes` — number of rows affected (1 for a successful insert)
  //   - `lastInsertRowid` — the auto-generated id of the new row
  //
  // We use destructuring `{ name, description, price }` to pull
  // those three properties out of the `data` object passed in.
  //
  // We return the full newly-created item by immediately
  // querying it back using the new id. This lets the caller
  // see the complete row including generated fields like
  // `id`, `created_at`, and `updated_at`.
  create({ name, description, price }) {
    const info = createStmt.run(name, description, price);
    return getByIdStmt.get(info.lastInsertRowid);
  },

  // ----------------------------------------------------------
  // update(id, { name, description, price }) → Object or undefined
  // ----------------------------------------------------------
  // Updates the row with the given id. Returns the updated row
  // object, or undefined if the id didn't match any row.
  //
  // `info.changes` tells us how many rows were affected:
  //   - 1 → the update succeeded (row found and modified)
  //   - 0 → no row with that id exists
  update(id, { name, description, price }) {
    const info = updateStmt.run(name, description, price, id);

    // If no rows were changed, the id was invalid — return undefined.
    if (info.changes === 0) return undefined;

    // Otherwise, fetch and return the freshly-updated row.
    return getByIdStmt.get(id);
  },

  // ----------------------------------------------------------
  // remove(id) → boolean
  // ----------------------------------------------------------
  // Deletes the row with the given id. Returns `true` if a row
  // was actually deleted, or `false` if no row matched.
  //
  // We name this "remove" instead of "delete" because `delete`
  // is a reserved keyword in JavaScript (used for removing
  // properties from objects).
  remove(id) {
    const info = deleteStmt.run(id);
    return info.changes > 0;
  }
};
