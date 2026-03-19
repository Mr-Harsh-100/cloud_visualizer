import express from 'express';
import regionsController from '../controllers/regionsController.js';

const router = express.Router();

router.get('/regions', regionsController.listRegions);
router.get('/regions/:region/summary', regionsController.regionSummary);
router.get('/regions/:region/services', regionsController.regionServices);
router.get('/regions/:region/availability-zones', regionsController.availabilityZones);

// VPC & networking routes will be registered under /regions/:region in other routers (not implemented here)

export default router;
// Regions routes implementation