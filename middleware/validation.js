// ============================================================
// middleware/validation.js — Input Validation Rules
// ============================================================
//
// PURPOSE:
// This module defines validation rules for incoming request
// data. Before our controller even sees the data, these rules
// check that it's valid (e.g., "name" is not empty, "price"
// is a positive number). If validation fails, we send back a
// 400 Bad Request response with details about what went wrong.
//
// WHY VALIDATE ON THE SERVER?
// Even if our web forms have client-side validation (HTML
// `required` attributes, JavaScript checks), a REST API can
// be called by ANYONE using tools like curl or Postman. Server-
// side validation is the last line of defense — it ensures bad
// data never reaches the database.
//
// WHAT IS express-validator?
// It's a popular middleware library that wraps the "validator.js"
// library. It provides a clean, chainable API for declaring
// validation rules that plug directly into Express routes.
// ============================================================

// ------------------------------------------------------------
// STEP 1: Import the needed functions from express-validator
// ------------------------------------------------------------

// `body(fieldName)` starts a validation chain for a specific
// field inside `req.body`. We chain methods like `.notEmpty()`,
// `.isFloat()`, etc. to declare our rules.
//
// `validationResult(req)` collects all the errors from the
// validation chains that ran on a request. It returns an object
// with an `.isEmpty()` method and an `.array()` method.
const { body, validationResult } = require('express-validator');

// ============================================================
// STEP 2: Define the validation rules for creating/updating
// ============================================================
//
// These rules are used as an array of middleware functions.
// In Express, middleware functions run in order BEFORE the
// final route handler (the controller function). Think of
// them as checkpoints in an assembly line.
//
// Usage in a route:
//   router.post('/items', itemValidationRules, validate, controller.createItem)
//                          ↑ checks fields      ↑ collects errors   ↑ runs if valid
// ============================================================

const itemValidationRules = [
  // --- Validate "name" ---
  // `body('name')` targets req.body.name.
  //
  // `.trim()` is a "sanitizer" — it removes leading/trailing
  // whitespace. So "  Widget  " becomes "Widget". This runs
  // BEFORE the validation checks, so " " (only spaces) becomes
  // "" which then fails `.notEmpty()`.
  //
  // `.notEmpty()` checks that the value is not an empty string.
  //
  // `.withMessage(...)` customizes the error message. Without it,
  // express-validator would use a generic message like "Invalid value".
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),

  // --- Validate "description" ---
  // `.optional({ values: 'falsy' })` means: if description is
  // missing, null, undefined, or empty string, skip validation
  // entirely (it's allowed to be absent). But if it IS provided,
  // run `.trim()` on it to clean up whitespace.
  body('description')
    .optional({ values: 'falsy' })
    .trim(),

  // --- Validate "price" ---
  // `.isFloat({ min: 0 })` checks that the value is a valid
  // floating-point number greater than or equal to zero.
  // This catches strings like "abc", negative numbers like -5,
  // and missing values all at once.
  //
  // `.toFloat()` is a sanitizer that converts the validated
  // string into an actual JavaScript number. This ensures our
  // model receives a number, not a string like "9.99".
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number')
    .toFloat()
];

// ============================================================
// STEP 3: Define the "validate" middleware
// ============================================================
//
// This middleware runs AFTER the rules above. It checks whether
// any of them recorded errors. If so, it short-circuits the
// request by sending a 400 response. If there are no errors,
// it calls `next()` to pass control to the next middleware
// or the controller function.
//
// WHAT IS `next()`?
// In Express, every middleware receives three arguments:
//   (req, res, next)
// `next` is a function. Calling `next()` tells Express:
// "I'm done with my job — move on to the next handler in line."
// If we DON'T call next(), the request stops here.
// ============================================================

const validate = (req, res, next) => {
  // Collect all validation errors from the rules that just ran.
  const errors = validationResult(req);

  // `.isEmpty()` returns true if there are NO errors.
  if (!errors.isEmpty()) {
    // There are errors! Send a 400 Bad Request response with
    // the array of error details so the client knows exactly
    // what went wrong and can fix their request.
    //
    // Example response body:
    // {
    //   "errors": [
    //     { "msg": "Name is required", "path": "name", ... },
    //     { "msg": "Price must be a non-negative number", ... }
    //   ]
    // }
    return res.status(400).json({ errors: errors.array() });
  }

  // No errors — proceed to the next middleware or controller.
  next();
};

// ============================================================
// STEP 4: Export both the rules and the validate middleware
// ============================================================

// We export them separately so routes can compose them flexibly:
//   router.post('/items', itemValidationRules, validate, handler)
//   router.put('/items/:id', itemValidationRules, validate, handler)
module.exports = {
  itemValidationRules,
  validate
};
