import regionService from './regionService.js';
import awsClient from './awsClient.js';

class GlobalService {
  // All-region aggregations (basic implementations)
  async allVpcs() {
    const regions = await regionService.listRegions();
    const tasks = regions.map(r => {
      const client = awsClient.getEC2Client(r.RegionName);
      const cmdClass = require('@aws-sdk/client-ec2').DescribeVpcsCommand;
      return client.send(new cmdClass({})).then(resp => (resp.Vpcs || []).map(v => ({ region: r.RegionName, ...v }))).catch(() => []);
    });
    const results = await Promise.all(tasks);
    return results.flat();
  }

  async allSubnets() {
    const regions = await regionService.listRegions();
    const tasks = regions.map(r => {
      const client = awsClient.getEC2Client(r.RegionName);
      const cmdClass = require('@aws-sdk/client-ec2').DescribeSubnetsCommand;
      return client.send(new cmdClass({})).then(resp => (resp.Subnets || []).map(s => ({ region: r.RegionName, ...s }))).catch(() => []);
    });
    const results = await Promise.all(tasks);
    return results.flat();
  }

  // For endpoints not yet implemented, return placeholder
  notImpl(name) { return { message: `${name} not implemented` }; }
}

export default new GlobalService();
// Global service implementation