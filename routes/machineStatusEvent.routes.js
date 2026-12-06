const express = require('express');
const machineStatusEventController = require('../controllers/machineStatusEvent.controller');
const isAuth = require('../middlewares/verifyToken');
const router = express.Router();

router.post('/', isAuth.verifyToken, machineStatusEventController.createEvent);
router.get('/:machineId', isAuth.verifyToken, machineStatusEventController.getEvents);

module.exports = router;
