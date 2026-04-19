// server/router/route.js

const express = require('express');
const router = express.Router();

const { registeruser } = require('../controller/user');

// --- UPDATED THIS LINE ---
// You must import forgotPassword here, where it is defined.
const { loginUser, forgotPassword } = require('../controller/login');

// Signup route (POST)
router.route('/signup').post(registeruser);

// Login route (GET)
router.route('/login').get(loginUser);

// Forgot Password route (POST)
// Now this line will work because forgotPassword is defined.
router.route('/forgot-password').post(forgotPassword);


module.exports = router;