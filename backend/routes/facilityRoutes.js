const express = require('express');
const router = express.Router();
const controller = require('../controllers/facilityController');

router.get('/', controller.list);
router.post('/bulk-replace', controller.bulkReplace);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
