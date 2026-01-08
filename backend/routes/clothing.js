const express = require('express');
const router = express.Router();
const clothingController = require('../controllers/clothingController');

router.get('/', clothingController.getClothingItems);

module.exports = router;
