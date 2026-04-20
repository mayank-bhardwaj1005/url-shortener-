const express = require('express');
const router = express.Router();

// Change handleusersignup to handleUserSignup (Capital S)
const { handleUserSignup,handleUserLogin } = require("../controllers/user");

router.post('/', handleUserSignup);
router.post("/login",handleUserLogin);


module.exports = router;