import globalService from '../services/globalService.js';

function sendError(res, err) {
  console.error(err);
  res.status(500).json({ error: err.message || String(err) });
}

export default {
  async allVpcs(req, res) {
    try {
      const data = await globalService.allVpcs();
      res.json({ vpcs: data });
    } catch (err) { sendError(res, err); }
  },

  async allSubnets(req, res) {
    try {
      const data = await globalService.allSubnets();
      res.json({ subnets: data });
    } catch (err) { sendError(res, err); }
  },

  // placeholders
  async notImplemented(req, res) {
    res.status(501).json({ message: 'Not implemented yet' });
  }
};
// Global controller implementation