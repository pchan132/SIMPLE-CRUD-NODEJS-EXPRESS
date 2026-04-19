// ============================================================
// routes/api.js — REST API Route Definitions
// ============================================================
//
// PURPOSE:
// This module defines the URL endpoints for our REST API and
// maps each one to the correct controller function. Think of
// this file as a "table of contents" for the API — you can
// look here to see every available endpoint at a glance.
//
// WHAT IS A ROUTER?
// `express.Router()` creates a mini, modular Express app that
// handles only routes. We define routes on the router, then
// "mount" it on the main app at a prefix (e.g., `/api`).
// This keeps our main app.js clean and lets us organize routes
// into separate files by feature.
//
// REST API CONVENTIONS:
// REST (Representational State Transfer) uses HTTP methods to
// express the intended operation on a resource:
//
//   GET     → Read / Retrieve (safe, no side effects)
//   POST    → Create (creates a new resource)
//   PUT     → Update / Replace (replaces entire resource)
//   DELETE  → Delete / Remove (destroys a resource)
//
// Combined with a noun-based URL like `/items`, we get:
//   GET    /api/items      → list all items
//   GET    /api/items/42   → get item #42
//   POST   /api/items      → create a new item
//   PUT    /api/items/42   → update item #42
//   DELETE /api/items/42   → delete item #42
// ============================================================

// ------------------------------------------------------------
// STEP 1: Import dependencies
// ------------------------------------------------------------

// `express` is the web framework. We only need it here to
// create a Router instance.
const express = require('express');

// `express.Router()` returns a new router object. We'll attach
// our route definitions to it, then export it.
const router = express.Router();

// Import the controller that contains the handler functions.
// Each function knows how to process one type of request.
const apiController = require('../controllers/apiController');

// Import validation middleware. We'll place these BETWEEN the
// route path and the controller function so that data is
// validated before the controller ever sees it.
const { itemValidationRules, validate } = require('../middleware/validation');

// ============================================================
// STEP 2: Define the routes
// ============================================================
//
// Route syntax: router.METHOD(path, ...middlewares, handler)
//
// - METHOD: get, post, put, delete (matches the HTTP method)
// - path: URL pattern, relative to where this router is mounted
//         (we'll mount at "/api", so "/" here = "/api/",
//          "/items" here = "/api/items")
// - middlewares: optional functions that run before the handler
// - handler: the final function that sends the response
// ============================================================

// --- GET /api/items ---
// No middleware needed — we're just reading data.
// The controller's `getAllItems` function handles the response.
router.get('/items', apiController.getAllItems);

// --- GET /api/items/:id ---
// `:id` is a route parameter. Express captures whatever value
// appears in that URL segment and stores it in `req.params.id`.
// Example: GET /api/items/7 → req.params.id === "7"
router.get('/items/:id', apiController.getItemById);

// --- POST /api/items ---
// This route has THREE functions in its chain:
//   1. `itemValidationRules` — an array of validation checks
//      (Express "flattens" arrays, so each rule runs in order)
//   2. `validate` — checks if any rule produced an error
//   3. `apiController.createItem` — runs only if validation passed
//
// This is the "middleware chain" pattern. The request flows
// left-to-right through each function. If any function sends
// a response (like validate sending 400), the chain stops.
router.post('/items', itemValidationRules, validate, apiController.createItem);

// --- PUT /api/items/:id ---
// Same validation middleware as POST, because updating requires
// the same fields (name, description, price).
router.put('/items/:id', itemValidationRules, validate, apiController.updateItem);

// --- DELETE /api/items/:id ---
// No validation needed — we only need the id from the URL,
// and the controller already handles the "not found" case.
router.delete('/items/:id', apiController.deleteItem);

// ============================================================
// STEP 3: Export the router
// ============================================================
//
// In app.js, we'll import this and mount it:
//   app.use('/api', require('./routes/api'));
//
// That means ALL routes defined here get the "/api" prefix
// automatically. So `router.get('/items', ...)` becomes
// accessible at `GET /api/items`.
module.exports = router;
