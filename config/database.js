// ============================================================
// config/database.js — Database Connection & Initialization
// ============================================================
//
// PURPOSE:
// This module is responsible for two things:
//   1. Creating (or opening) the SQLite database file.
//   2. Making sure our "items" table exists before any other
//      code tries to read from or write to it.
//
// WHY SQLite?
// SQLite is a "serverless" database — it stores everything in
// a single file on disk (data/database.sqlite). Unlike MySQL
// or PostgreSQL, there is no separate database server process
// to install or manage. This makes it perfect for learning,
// prototyping, and small-to-medium applications.
//
// WHY better-sqlite3?
// The "better-sqlite3" npm package gives us a synchronous API
// to interact with SQLite. "Synchronous" means each database
// call completes and returns a result immediately (no Promises,
// no callbacks, no async/await). This keeps our code simple
// and easy to reason about, especially for beginners.
// ============================================================

// ------------------------------------------------------------
// STEP 1: Import the required modules
// ------------------------------------------------------------

// `require('path')` loads Node.js's built-in "path" module.
// It provides utilities for working with file and directory
// paths in a cross-platform way (Windows uses "\" while macOS
// and Linux use "/"). Using `path.join()` ensures our paths
// work correctly on any operating system.
const path = require('path');

// `require('better-sqlite3')` loads the SQLite driver.
// The variable `Database` is actually a constructor function —
// we call `new Database(filepath)` to open or create a
// database file at that location.
const Database = require('better-sqlite3');

// ------------------------------------------------------------
// STEP 2: Determine the path to the database file
// ------------------------------------------------------------

// `__dirname` is a special Node.js variable that holds the
// absolute path of the *directory* that THIS file lives in.
// Since this file is at "config/database.js", __dirname would
// be something like "E:\MyWeb\simpleCRUD\config".
//
// `path.join(__dirname, '..', 'data', 'database.sqlite')`
// navigates:
//   config/          (start here — __dirname)
//   ..               (go up one level to the project root)
//   data/            (enter the "data" folder)
//   database.sqlite  (the actual database file)
//
// Result: "E:\MyWeb\simpleCRUD\data\database.sqlite"
const dbPath = path.join(__dirname, '..', 'data', 'database.sqlite');

// ------------------------------------------------------------
// STEP 3: Open (or create) the database connection
// ------------------------------------------------------------

// `new Database(dbPath)` does one of two things:
//   - If the file already exists → it opens the existing database.
//   - If the file does NOT exist → it creates a new empty file.
//
// NOTE: The "data" directory must already exist. SQLite can
// create files, but it cannot create directories. We'll handle
// this with a mkdir in our startup logic or manually.
//
// The `db` variable is our single, reusable connection object.
// We export it so every other module (models, controllers)
// can use the same connection.
const db = new Database(dbPath);

// ------------------------------------------------------------
// STEP 4: Enable WAL mode (performance optimization)
// ------------------------------------------------------------

// WAL stands for "Write-Ahead Logging". By default, SQLite
// uses "journal mode = delete", which locks the entire database
// during writes. WAL mode allows readers and writers to operate
// simultaneously, which improves performance when our web app
// has multiple concurrent requests.
//
// `db.pragma(...)` executes a SQLite PRAGMA statement — these
// are special commands that configure how the database engine
// behaves. Think of them as "settings".
db.pragma('journal_mode = WAL');

// ------------------------------------------------------------
// STEP 5: Create the "items" table if it doesn't exist
// ------------------------------------------------------------

// `db.exec(...)` runs one or more SQL statements without
// returning any data. It's perfect for DDL (Data Definition
// Language) statements like CREATE TABLE.
//
// "CREATE TABLE IF NOT EXISTS" is crucial:
//   - The FIRST time the app starts, the table doesn't exist,
//     so SQLite creates it.
//   - On every SUBSEQUENT start, the table already exists, so
//     SQLite does nothing. This prevents errors.
//
// Column breakdown:
//   id          — A unique integer that auto-increments for
//                 each new row. "INTEGER PRIMARY KEY" in SQLite
//                 automatically makes it the rowid alias and
//                 auto-increment.
//   name        — A text field for the item's name. "NOT NULL"
//                 means this column must always have a value;
//                 SQLite will reject inserts that omit it.
//   description — An optional text field. Without "NOT NULL",
//                 it defaults to allowing NULL (empty) values.
//   price       — A floating-point number (REAL) for the item's
//                 price. "NOT NULL" ensures every item has a price.
//   created_at  — A timestamp recording when the row was first
//                 inserted. "DEFAULT CURRENT_TIMESTAMP" tells
//                 SQLite to automatically fill this with the
//                 current date/time if no value is provided.
//   updated_at  — Same idea, but tracks the last modification.
//                 We'll update this manually in our UPDATE query.
db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    description TEXT,
    price       REAL    NOT NULL,
    created_at  TEXT    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TEXT    DEFAULT CURRENT_TIMESTAMP
  )
`);

// ------------------------------------------------------------
// STEP 6: Export the database connection
// ------------------------------------------------------------

// `module.exports = db` makes our `db` object available to any
// file that does `require('./config/database')`. This follows
// the "singleton" pattern — there is only ONE database connection
// shared across the entire application, which is efficient and
// prevents issues like file-locking conflicts.
module.exports = db;
