const express = require('express');
const router = express.Router();
const {
  createScan,
  getScans,
  getScanById,
  getScanPdf,
  deleteScan
} = require('../controllers/scanController');
const { compareScans } = require('../controllers/compareController');

router.post('/', createScan);
router.get('/', getScans);
router.get('/compare/:scanA/:scanB', compareScans);
router.get('/:id/pdf', getScanPdf);
router.get('/:id', getScanById);
router.delete('/:id', deleteScan);

module.exports = router;
