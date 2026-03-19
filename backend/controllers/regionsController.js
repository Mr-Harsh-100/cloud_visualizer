import regionService from '../services/regionService.js';

function sendError(res, err) {
  console.error(err);
  res.status(500).json({ error: err.message || String(err) });
}

export default {
  async listRegions(req, res) {
    try {
      const regions = await regionService.listRegions();
      res.json({ regions });
    } catch (err) { sendError(res, err); }
  },

  async regionSummary(req, res) {
    try {
      const region = req.params.region;
      const summary = await regionService.regionSummary(region);
      res.json(summary);
    } catch (err) { sendError(res, err); }
  },

  async regionServices(req, res) {
    // placeholder: listing services available in region would be static or from an internal catalog
    res.json({ services: ['ec2','s3','rds','lambda','ecs','iam'] });
  },

  async availabilityZones(req, res) {
    try {
      const region = req.params.region;
      const az = await regionService.availabilityZones(region);
      res.json({ availabilityZones: az });
    } catch (err) { sendError(res, err); }
  }
};
// Regions controller implementation