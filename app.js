// ============================================================
// app.js — Express Application Configuration
// ============================================================
//
// PURPOSE:
// This is the HEART of the application. It creates the Express
// app, configures all middleware (the processing pipeline that
// every request flows through), and mounts the route modules.
//
// WHY SEPARATE app.js FROM server.js?
// By separating the app configuration (app.js) from the server
// startup (server.js), we gain:
//   1. Testability — Tests can import `app` and make requests
//      against it without actually starting an HTTP server.
//   2. Clarity — app.js is "what the app does", server.js is
//      "how the app is deployed/started".
//
// HOW DOES MIDDLEWARE WORK?
// Middleware functions are like a pipeline (or assembly line).
// When a request arrives, it flows through each middleware in
// the ORDER they are registered with `app.use()`. Each can:
//   - Read/modify the request or response objects.
//   - End the request by sending a response.
//   - Call `next()` to pass control to the next middleware.
//
// The flow looks like this:
//
//   Request → [json parser] → [urlencoded parser] → [static files]
//           → [route matching] → [controller] → Response
//           → [404 handler] → [error handler] (if no route matched)
// ============================================================

// ------------------------------------------------------------
// STEP 1: Import dependencies
// ------------------------------------------------------------

// `express` is the web framework that handles HTTP requests,
// routing, middleware, and responses. It's the most popular
// Node.js web framework, used by companies like Uber, IBM, etc.
const express = require('express');

// `path` is a built-in Node.js module for working with file
// paths in a cross-platform way.
const path = require('path');

// ------------------------------------------------------------
// STEP 2: Create the Express application
// ------------------------------------------------------------

// `express()` creates a new Express application instance.
// This object is the central hub — we attach middleware, routes,
// and error handlers to it. By convention, we name it `app`.
const app = express();

// ============================================================
// STEP 3: Configure the view engine (for HTML rendering)
// ============================================================
//
// Even though Step 1 focuses on the API, we configure the view
// engine now so the app is ready when we add web routes later.
//
// EJS (Embedded JavaScript) is a templating engine that lets us
// write HTML files with embedded JavaScript expressions like
// `<%= variable %>`. Express renders these templates into plain
// HTML before sending them to the browser.
// ============================================================

// `app.set('view engine', 'ejs')` tells Express: "When I call
// `res.render('index')`, look for a file called 'index.ejs' and
// process it with the EJS engine."
app.set('view engine', 'ejs');

// `app.set('views', ...)` tells Express WHERE to find the
// template files. We point it to the "views" folder in our
// project root.
app.set('views', path.join(__dirname, 'views'));

// ============================================================
// STEP 4: Register middleware (the processing pipeline)
// ============================================================

// --- JSON Body Parser ---
// `express.json()` is built-in middleware that parses incoming
// requests with a JSON payload (Content-Type: application/json).
// After this runs, the parsed data is available in `req.body`.
//
// Example: If a client sends:
//   POST /api/items
//   Content-Type: application/json
//   { "name": "Widget", "price": 9.99 }
//
// Then `req.body` will be: { name: "Widget", price: 9.99 }
//
// Without this middleware, `req.body` would be `undefined`.
app.use(express.json());

// --- URL-Encoded Body Parser ---
// `express.urlencoded({ extended: false })` parses incoming
// requests with URL-encoded payloads. This is the format that
// HTML <form> elements use when submitted.
//
// Example: A form submission sends:
//   POST /create
//   Content-Type: application/x-www-form-urlencoded
//   name=Widget&price=9.99
//
// After parsing, `req.body` will be: { name: "Widget", price: "9.99" }
//
// `extended: false` uses the built-in `querystring` library for
// parsing (simpler, handles flat key-value pairs). Setting it to
// `true` would use the `qs` library (handles nested objects).
// For our use case, `false` is sufficient and more secure.
app.use(express.urlencoded({ extended: false }));

// --- Static File Server ---
// `express.static(...)` serves files directly from a directory
// without any processing. When a browser requests `/css/style.css`,
// Express looks for the file at `public/css/style.css` and sends
// it as-is.
//
// This is how we serve CSS, JavaScript, images, fonts, etc.
// Any file inside the "public" folder is accessible via URL.
//
// Security note: ONLY files in the "public" folder are exposed.
// Files outside it (like our models, controllers, .env) are NOT
// accessible to browsers — Express ignores them completely.
app.use(express.static(path.join(__dirname, 'public')));

// ============================================================
// STEP 5: Mount the route modules
// ============================================================
//
// `app.use(prefix, routerModule)` attaches a router module at
// a URL prefix. All routes defined in that module will be
// relative to the prefix.
// ============================================================

// --- API Routes ---
// Mount the API router at "/api". So a route defined as
// `router.get('/items', ...)` inside api.js becomes accessible
// at `GET /api/items`.
app.use('/api', require('./routes/api'));

// --- Web Routes ---
// (We'll add this later when we build the dashboard views)
// app.use('/', require('./routes/web'));

// ============================================================
// STEP 6: 404 "Not Found" handler
// ============================================================
//
// If a request reaches this point, it means no route matched.
// This middleware catches "fallen-through" requests and sends
// an appropriate response.
//
// This MUST be placed AFTER all route definitions, because
// Express processes middleware in order — if this were first,
// every request would get a 404!
//
// We check the request path to decide the response format:
// - API requests (starting with /api) get a JSON error.
// - Other requests get a simple text message (later: an HTML page).
// ============================================================
app.use((req, res) => {
  // Check if the request was targeting the API.
  if (req.path.startsWith('/api')) {
    // API consumers expect JSON, so send a JSON error.
    return res.status(404).json({ error: 'Endpoint not found' });
  }

  // For web requests, send a plain text 404 (we'll upgrade
  // this to a proper HTML page later).
  res.status(404).send('Page not found');
});

// ============================================================
// STEP 7: Global error handler
// ============================================================
//
// Express recognizes a middleware with FOUR parameters
// (err, req, res, next) as an "error handler". When any other
// middleware or route calls `next(error)` or throws an exception,
// Express skips all remaining normal middleware and jumps
// straight to this error handler.
//
// This is our safety net — it catches unexpected errors and
// sends a clean 500 response instead of crashing the server
// or leaking stack traces to the client.
//
// IMPORTANT: The `next` parameter MUST be declared even if
// unused, because Express uses the function's argument count
// (`.length === 4`) to identify it as an error handler.
// ============================================================
app.use((err, req, res, next) => {
  // Log the full error to the server console for debugging.
  // In production, you'd use a logging library like Winston
  // to write this to a file or monitoring service.
  console.error('Unhandled error:', err.stack);

  // Send a generic 500 Internal Server Error response.
  // We intentionally do NOT send `err.message` to the client
  // because it might contain sensitive information (file paths,
  // database details, etc.). The client just sees "Server error".
  res.status(500).json({ error: 'Internal server error' });
});

// ============================================================
// STEP 8: Export the app
// ============================================================
//
// We export the configured app so that server.js can import it
// and start listening for connections. Tests can also import it
// to make requests without starting a real server.
module.exports = app;
