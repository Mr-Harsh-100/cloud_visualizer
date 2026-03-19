import ec2Service from '../services/ec2Service.js';

function handleError(res, err) {
  console.error(err);
  const status = err && err.name === 'InvalidInstanceID' ? 404 : 500;
  res.status(status).json({ error: err.message || String(err) });
}

export default {
  // Regional EC2 endpoints
  async listInstances(req, res) {
    try {
      const { region } = req.params;
      const { state, type, vpc } = req.query;
      const instances = await ec2Service.listInstances(region, { state, type, vpc });
      res.json({ 
        region,
        instances,
        count: instances.length
      });
    } catch (err) { handleError(res, err); }
  },

  async getInstance(req, res) {
    try {
      const { region, instanceId } = req.params;
      const instance = await ec2Service.getInstance(region, instanceId);
      if (!instance) return res.status(404).json({ error: 'Instance not found' });
      res.json({ 
        region,
        instance 
      });
    } catch (err) { handleError(res, err); }
  },

  async listVolumes(req, res) {
    try {
      const { region } = req.params;
      const { type, state } = req.query;
      const volumes = await ec2Service.listVolumes(region, { type, state });
      res.json({ 
        region,
        volumes,
        count: volumes.length
      });
    } catch (err) { handleError(res, err); }
  },

  async listElasticIPs(req, res) {
    try {
      const { region } = req.params;
      const elasticIPs = await ec2Service.listElasticIPs(region);
      res.json({ 
        region,
        elasticIPs,
        count: elasticIPs.length
      });
    } catch (err) { handleError(res, err); }
  },

  async listKeyPairs(req, res) {
    try {
      const { region } = req.params;
      const keyPairs = await ec2Service.listKeyPairs(region);
      res.json({ 
        region,
        keyPairs,
        count: keyPairs.length
      });
    } catch (err) { handleError(res, err); }
  },

  async listSecurityGroups(req, res) {
    try {
      const { region } = req.params;
      const { vpc } = req.query;
      const securityGroups = await ec2Service.listSecurityGroups(region, { vpc });
      res.json({ 
        region,
        securityGroups,
        count: securityGroups.length
      });
    } catch (err) { handleError(res, err); }
  },

  async listSnapshots(req, res) {
    try {
      const { region } = req.params;
      const { owner } = req.query;
      const snapshots = await ec2Service.listSnapshots(region, { owner });
      res.json({ 
        region,
        snapshots,
        count: snapshots.length
      });
    } catch (err) { handleError(res, err); }
  },

  async listLaunchTemplates(req, res) {
    try {
      const { region } = req.params;
      const launchTemplates = await ec2Service.listLaunchTemplates(region);
      res.json({ 
        region,
        launchTemplates,
        count: launchTemplates.length
      });
    } catch (err) { handleError(res, err); }
  },

  async listPlacementGroups(req, res) {
    try {
      const { region } = req.params;
      const placementGroups = await ec2Service.listPlacementGroups(region);
      res.json({ 
        region,
        placementGroups,
        count: placementGroups.length
      });
    } catch (err) { handleError(res, err); }
  },

  async listNetworkInterfaces(req, res) {
    try {
      const { region } = req.params;
      const networkInterfaces = await ec2Service.listNetworkInterfaces(region);
      res.json({ 
        region,
        networkInterfaces,
        count: networkInterfaces.length
      });
    } catch (err) { handleError(res, err); }
  },

  // Cross-region endpoints
  async getInstanceCrossRegion(req, res) {
    try {
      const { instanceId } = req.params;
      const instance = await ec2Service.getInstanceCrossRegion(instanceId);
      if (!instance) return res.status(404).json({ error: 'Instance not found in any region' });
      res.json({ instance });
    } catch (err) { handleError(res, err); }
  },

  async listAllInstances(req, res) {
    try {
      const { state, type } = req.query;
      const instances = await ec2Service.listAllInstances({ state, type });
      res.json({ 
        instances,
        count: instances.length,
        regions: [...new Set(instances.map(i => i.region))]
      });
    } catch (err) { handleError(res, err); }
  },

  async listAllVolumes(req, res) {
    try {
      const { type, state } = req.query;
      const volumes = await ec2Service.listAllVolumes({ type, state });
      res.json({ 
        volumes,
        count: volumes.length,
        regions: [...new Set(volumes.map(v => v.region))]
      });
    } catch (err) { handleError(res, err); }
  },

  async listAllSecurityGroups(req, res) {
    try {
      const securityGroups = await ec2Service.listAllSecurityGroups();
      res.json({ 
        securityGroups,
        count: securityGroups.length,
        regions: [...new Set(securityGroups.map(sg => sg.region))]
      });
    } catch (err) { handleError(res, err); }
  },

  // EC2 Summary and Analytics
  async getEC2Summary(req, res) {
    try {
      const { region } = req.params;
      const summary = await ec2Service.getEC2Summary(region);
      res.json({ 
        region,
        summary 
      });
    } catch (err) { handleError(res, err); }
  },

  async getAllRegionsEC2Summary(req, res) {
    try {
      const summary = await ec2Service.getAllRegionsEC2Summary();
      res.json({ summary });
    } catch (err) { handleError(res, err); }
  }
};