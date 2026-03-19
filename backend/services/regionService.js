import { DescribeRegionsCommand, DescribeAvailabilityZonesCommand } from '@aws-sdk/client-ec2';
import awsClient from './awsClient.js';
import { VPCService } from './vpcService.js';

class RegionService {
  constructor() {
    this.ec2 = awsClient.getEC2Client();
  }

  async listRegions() {
    const cmd = new DescribeRegionsCommand({});
    const resp = await this.ec2.send(cmd);
    return resp.Regions || [];
  }

  async availabilityZones(region) {
    const client = awsClient.getEC2Client(region);
    const cmd = new DescribeAvailabilityZonesCommand({});
    const resp = await client.send(cmd);
    return resp.AvailabilityZones || [];
  }

  async regionSummary(region) {
    // lightweight summary: count VPCs and EC2 instances
    const vpcService = new VPCService(region);
    const ec2Client = awsClient.getEC2Client(region);
    try {
      const [vpcs, instancesResp] = await Promise.all([
        vpcService.describeVpcs(),
        ec2Client.send(new (require('@aws-sdk/client-ec2').DescribeInstancesCommand)({}))
      ]);
      // flatten instances
      const reservations = instancesResp.Reservations || [];
      const instances = reservations.flatMap(r => r.Instances || []);
      return {
        region,
        vpcCount: vpcs.length,
        instanceCount: instances.length
      };
    } catch (err) {
      return { region, error: err.message };
    }
  }
}

export default new RegionService();
