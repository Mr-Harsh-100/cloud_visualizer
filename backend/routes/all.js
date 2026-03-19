import express from 'express';
import globalController from '../controllers/globalController.js';

const router = express.Router();

router.get('/vpc', globalController.allVpcs);
router.get('/subnets', globalController.allSubnets);
router.get('/route-tables', globalController.notImplemented);
router.get('/security-groups', globalController.notImplemented);
router.get('/ec2', globalController.notImplemented);
router.get('/ecs', globalController.notImplemented);
router.get('/s3', globalController.notImplemented);
router.get('/lambda', globalController.notImplemented);
router.get('/rds', globalController.notImplemented);

export default router;
