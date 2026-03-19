import express from 'express';
import ec2Controller from '../controllers/ec2Controller.js';

const router = express.Router();

// Regional EC2 routes
router.get('/regions/:region/ec2/instances', ec2Controller.listInstances);
router.get('/regions/:region/ec2/instances/:instanceId', ec2Controller.getInstance);
router.get('/regions/:region/ec2/volumes', ec2Controller.listVolumes);
router.get('/regions/:region/ec2/elastic-ips', ec2Controller.listElasticIPs);
router.get('/regions/:region/ec2/key-pairs', ec2Controller.listKeyPairs);
router.get('/regions/:region/ec2/security-groups', ec2Controller.listSecurityGroups);
router.get('/regions/:region/ec2/snapshots', ec2Controller.listSnapshots);
router.get('/regions/:region/ec2/launch-templates', ec2Controller.listLaunchTemplates);
router.get('/regions/:region/ec2/placement-groups', ec2Controller.listPlacementGroups);
router.get('/regions/:region/ec2/network-interfaces', ec2Controller.listNetworkInterfaces);

// Cross-region EC2 routes
router.get('/ec2/instances/:instanceId', ec2Controller.getInstanceCrossRegion);
router.get('/all/ec2/instances', ec2Controller.listAllInstances);
router.get('/all/ec2/volumes', ec2Controller.listAllVolumes);
router.get('/all/ec2/security-groups', ec2Controller.listAllSecurityGroups);

export default router;