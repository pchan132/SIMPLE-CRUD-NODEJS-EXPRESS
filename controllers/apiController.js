// ============================================================
// controllers/apiController.js — API Request Handlers
// ============================================================
//
// PURPOSE:
// This module contains the "controller" functions that handle
// incoming HTTP requests for the REST API. Each function:
//   1. Reads data from the request (params, body, query string).
//   2. Calls the appropriate model function to interact with
//      the database.
//   3. Sends back an HTTP response (JSON data + status code).
//
// WHAT IS A CONTROLLER?
// In the MVC pattern, the Controller is the "middleman" between
// the outside world (HTTP requests) and the data layer (Model).
// It does NOT contain SQL queries — that's the Model's job.
// It does NOT generate HTML — that's the View's job (for web
// routes). For an API, it sends JSON instead of HTML.
//
// WHAT IS A "HANDLER FUNCTION"?
// Express routes look like: `router.get('/items', handlerFn)`.
// The handler function receives two objects:
//   - `req` (Request)  — everything about the incoming request
//                         (URL, headers, body, parameters, etc.)
//   - `res` (Response) — methods to send data back to the client
//                         (.json(), .status(), .send(), etc.)
// ============================================================

// ------------------------------------------------------------
// STEP 1: Import the model
// ------------------------------------------------------------

// We import the Item model which gives us functions like
// getAll(), getById(), create(), update(), and remove().
// The controller never writes SQL — it delegates to the model.
const Item = require('../models/itemModel');

// ============================================================
// STEP 2: Define and export handler functions
// ============================================================

module.exports = {

  // ----------------------------------------------------------
  // GET /api/items — Retrieve all items
  // ----------------------------------------------------------
  //
  // HTTP Method: GET
  // Purpose: Return a JSON array of every item in the database.
  //
  // Response example:
  //   Status: 200 OK
  //   Body: [{ id: 1, name: "Widget", ... }, { id: 2, ... }]
  //
  // `res.json(data)` does two things:
  //   1. Sets the Content-Type header to "application/json".
  //   2. Converts the JavaScript array/object to a JSON string
  //      and sends it as the response body.
  getAllItems(req, res) {
    // Call the model to fetch all rows from the "items" table.
    const items = Item.getAll();

    // Send the array back as JSON with an implicit 200 status.
    // (200 is the default status code, meaning "OK".)
    res.json(items);
  },

  // ----------------------------------------------------------
  // GET /api/items/:id — Retrieve a single item
  // ----------------------------------------------------------
  //
  // HTTP Method: GET
  // Purpose: Return one item matching the given id.
  //
  // `:id` in the route path is a "route parameter". Express
  // extracts its value and puts it in `req.params.id`.
  // For example, a request to GET /api/items/42 means
  // req.params.id === "42" (always a string!).
  //
  // We need to handle two scenarios:
  //   - Item found     → 200 OK + the item as JSON
  //   - Item not found → 404 Not Found + error message
  getItemById(req, res) {
    // `req.params.id` is a string, but our database expects a
    // number. `Number(...)` converts it. If someone passes a
    // non-numeric value like "abc", Number("abc") returns NaN.
    const item = Item.getById(Number(req.params.id));

    // If the model returned undefined, no item with that id exists.
    if (!item) {
      // `res.status(404)` sets the HTTP status code to 404,
      // which means "Not Found". We chain `.json(...)` to also
      // send a helpful error message in the response body.
      return res.status(404).json({ error: 'Item not found' });
    }

    // Item was found — send it back with 200 OK.
    res.json(item);
  },

  // ----------------------------------------------------------
  // POST /api/items — Create a new item
  // ----------------------------------------------------------
  //
  // HTTP Method: POST
  // Purpose: Accept JSON data in the request body, create a new
  //          row in the database, and return the created item.
  //
  // Expected request body:
  //   { "name": "Widget", "description": "A cool widget", "price": 9.99 }
  //
  // `req.body` contains the parsed JSON body. This works because
  // we'll configure Express with `express.json()` middleware in
  // app.js, which automatically parses incoming JSON payloads.
  //
  // Response:
  //   Status: 201 Created (not 200! — 201 specifically means
  //           "a new resource was successfully created")
  //   Body: The complete new item including its generated id.
  createItem(req, res) {
    // Pass the entire request body to the model's create function.
    // The model uses destructuring to extract { name, description, price }.
    const newItem = Item.create(req.body);

    // 201 means "Created" — the standard response code when a
    // POST request successfully creates a new resource.
    res.status(201).json(newItem);
  },

  // ----------------------------------------------------------
  // PUT /api/items/:id — Update an existing item
  // ----------------------------------------------------------
  //
  // HTTP Method: PUT
  // Purpose: Replace an existing item's data with new values.
  //
  // PUT vs PATCH:
  //   - PUT replaces the ENTIRE resource (all fields required).
  //   - PATCH updates ONLY the fields you send (partial update).
  //   We're using PUT for simplicity — the client must send
  //   name, description, AND price every time.
  //
  // Response:
  //   - Item found and updated → 200 OK + updated item
  //   - Item not found         → 404 Not Found + error message
  updateItem(req, res) {
    // Attempt to update. The model returns the updated row,
    // or undefined if no item with that id was found.
    const updatedItem = Item.update(Number(req.params.id), req.body);

    if (!updatedItem) {
      return res.status(404).json({ error: 'Item not found' });
    }

    // Send back the freshly-updated item as confirmation.
    res.json(updatedItem);
  },

  // ----------------------------------------------------------
  // DELETE /api/items/:id — Delete an item
  // ----------------------------------------------------------
  //
  // HTTP Method: DELETE
  // Purpose: Remove an item from the database permanently.
  //
  // Response:
  //   - Item found and deleted → 200 OK + confirmation message
  //   - Item not found         → 404 Not Found + error message
  //
  // Some APIs return 204 No Content on successful delete (meaning
  // "success, but I have nothing to send back"). We'll return 200
  // with a message instead, which is more informative for learning.
  deleteItem(req, res) {
    // `Item.remove()` returns true if a row was deleted, false if not.
    const deleted = Item.remove(Number(req.params.id));

    if (!deleted) {
      return res.status(404).json({ error: 'Item not found' });
    }

    // Confirm the deletion with a friendly message.
    res.json({ message: 'Item deleted successfully' });
  }
};
