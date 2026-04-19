// ============================================================
// server.js — Application Entry Point
// ============================================================
//
// PURPOSE:
// This is the file that STARTS the application. When you run
// `node server.js` or `npm run dev`, Node.js executes this file
// first. Its only job is:
//   1. Load environment variables.
//   2. Import the configured Express app.
//   3. Start the HTTP server on the specified port.
//
// WHY IS THIS SEPARATE FROM app.js?
// Separation of concerns:
//   - app.js defines WHAT the app does (middleware, routes).
//   - server.js defines HOW the app runs (port, network binding).
//
// This matters for testing: test frameworks can import `app.js`
// and make HTTP requests against it without binding to a real
// port. If app.js also started listening, every test file would
// try to bind the same port and fail with "EADDRINUSE".
// ============================================================

// ------------------------------------------------------------
// STEP 1: Load environment variables FIRST
// ------------------------------------------------------------
//
// `require('dotenv').config()` reads the `.env` file in the
// project root and adds each KEY=VALUE pair to Node.js's
// `process.env` object.
//
// CRITICAL: This MUST be the very first thing that runs.
// If any other module (like database.js) tries to read
// `process.env.SOME_VAR` before dotenv runs, it will get
// `undefined`. Order matters!
//
// After this line, `process.env.PORT` will be "3000" (a string —
// environment variables are always strings).
require('dotenv').config();

// ------------------------------------------------------------
// STEP 2: Import the configured Express application
// ------------------------------------------------------------
//
// This single `require` triggers a chain reaction:
//   1. app.js is loaded → it calls `require('./routes/api')`
//   2. routes/api.js loads → it calls `require('../controllers/apiController')`
//   3. apiController.js loads → it calls `require('../models/itemModel')`
//   4. itemModel.js loads → it calls `require('../config/database')`
//   5. database.js loads → it opens SQLite and creates the table
//
// By the time this require() returns, the entire app is wired
// up and ready to handle requests. That's the beauty of Node.js
// module system — dependencies are resolved automatically.
const app = require('./app');

// ------------------------------------------------------------
// STEP 3: Determine the port number
// ------------------------------------------------------------
//
// `process.env.PORT` reads the PORT value from our .env file
// (loaded by dotenv in Step 1).
//
// `|| 3000` is a fallback — if PORT is not defined in the
// environment (e.g., someone deleted .env), default to 3000.
// The `||` operator returns the right side if the left side
// is falsy (undefined, null, empty string, 0, etc.).
const PORT = process.env.PORT || 3000;

// ------------------------------------------------------------
// STEP 4: Start the HTTP server
// ------------------------------------------------------------
//
// `app.listen(port, callback)` does two things:
//   1. Creates an HTTP server and binds it to the given port
//      on all network interfaces (0.0.0.0 by default).
//   2. Starts accepting incoming TCP connections.
//
// The callback function runs ONCE, after the server has
// successfully bound to the port. We use it to print a
// confirmation message so we know the server is ready.
//
// WHAT IS A PORT?
// A port is a number (0–65535) that identifies a specific
// process on a computer. When a browser visits
// http://localhost:3000, it connects to the process listening
// on port 3000. Common ports: 80 (HTTP), 443 (HTTPS), 3000
// (development convention).
//
// WHAT DOES "LISTENING" MEAN?
// After this call, our Node.js process is sitting in an event
// loop, waiting for incoming HTTP requests. When a request
// arrives, Express routes it through our middleware pipeline
// and sends back a response. The process keeps running
// indefinitely until you stop it (Ctrl+C) or it crashes.
app.listen(PORT, () => {
  console.log(`
  ==========================================
    Server is running!
    Local:  http://localhost:${PORT}
    API:    http://localhost:${PORT}/api/items
  ==========================================
  `);
});
