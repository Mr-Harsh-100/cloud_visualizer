// EC2 service implementation
import {
  DescribeInstancesCommand,
  DescribeVolumesCommand,
  DescribeAddressesCommand,
  DescribeKeyPairsCommand,
  DescribeSecurityGroupsCommand,
  DescribeSnapshotsCommand,
  DescribeLaunchTemplatesCommand,
  DescribePlacementGroupsCommand,
  DescribeNetworkInterfacesCommand,
  DescribeRegionsCommand,
  DescribeInstanceTypesCommand
} from '@aws-sdk/client-ec2';

class EC2Service {
  constructor() {
    this.ec2ClientCache = new Map();
  }

  getEC2Client(region = 'us-east-1') {
    if (!this.ec2ClientCache.has(region)) {
      const { EC2Client } = require('@aws-sdk/client-ec2');
      this.ec2ClientCache.set(region, new EC2Client({ region }));
    }
    return this.ec2ClientCache.get(region);
  }

  // Instance methods
  async listInstances(region, filters = {}) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeInstancesCommand({});
      const response = await client.send(command);
      
      let instances = [];
      if (response.Reservations) {
        response.Reservations.forEach(reservation => {
          if (reservation.Instances) {
            instances = instances.concat(reservation.Instances.map(instance => ({
              ...instance,
              region
            })));
          }
        });
      }

      // Apply filters
      if (filters.state) {
        instances = instances.filter(instance => instance.State?.Name === filters.state);
      }
      if (filters.type) {
        instances = instances.filter(instance => instance.InstanceType === filters.type);
      }
      if (filters.vpc) {
        instances = instances.filter(instance => instance.VpcId === filters.vpc);
      }

      return instances;
    } catch (error) {
      throw new Error(`Failed to list instances in ${region}: ${error.message}`);
    }
  }

  async getInstance(region, instanceId) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeInstancesCommand({
        InstanceIds: [instanceId]
      });
      const response = await client.send(command);
      
      if (response.Reservations && response.Reservations.length > 0) {
        const instance = response.Reservations[0].Instances[0];
        return {
          ...instance,
          region
        };
      }
      return null;
    } catch (error) {
      if (error.name === 'InvalidInstanceID.NotFound') {
        return null;
      }
      throw new Error(`Failed to get instance ${instanceId} in ${region}: ${error.message}`);
    }
  }

  // Volume methods
  async listVolumes(region, filters = {}) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeVolumesCommand({});
      const response = await client.send(command);
      
      let volumes = response.Volumes || [];

      // Apply filters
      if (filters.type) {
        volumes = volumes.filter(volume => volume.VolumeType === filters.type);
      }
      if (filters.state) {
        volumes = volumes.filter(volume => volume.State === filters.state);
      }

      return volumes.map(volume => ({
        ...volume,
        region
      }));
    } catch (error) {
      throw new Error(`Failed to list volumes in ${region}: ${error.message}`);
    }
  }

  // Elastic IP methods
  async listElasticIPs(region) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeAddressesCommand({});
      const response = await client.send(command);
      
      return (response.Addresses || []).map(address => ({
        ...address,
        region
      }));
    } catch (error) {
      throw new Error(`Failed to list elastic IPs in ${region}: ${error.message}`);
    }
  }

  // Key Pair methods
  async listKeyPairs(region) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeKeyPairsCommand({});
      const response = await client.send(command);
      
      return (response.KeyPairs || []).map(keyPair => ({
        ...keyPair,
        region
      }));
    } catch (error) {
      throw new Error(`Failed to list key pairs in ${region}: ${error.message}`);
    }
  }

  // Security Group methods
  async listSecurityGroups(region, filters = {}) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeSecurityGroupsCommand({});
      const response = await client.send(command);
      
      let securityGroups = response.SecurityGroups || [];

      // Apply filters
      if (filters.vpc) {
        securityGroups = securityGroups.filter(sg => sg.VpcId === filters.vpc);
      }

      return securityGroups.map(sg => ({
        ...sg,
        region,
        inboundRules: sg.IpPermissions || [],
        outboundRules: sg.IpPermissionsEgress || []
      }));
    } catch (error) {
      throw new Error(`Failed to list security groups in ${region}: ${error.message}`);
    }
  }

  // Snapshot methods
  async listSnapshots(region, filters = {}) {
    try {
      const client = this.getEC2Client(region);
      const params = {};
      
      if (filters.owner === 'self') {
        params.OwnerIds = ['self'];
      } else if (filters.owner === 'amazon') {
        params.OwnerIds = ['amazon'];
      }

      const command = new DescribeSnapshotsCommand(params);
      const response = await client.send(command);
      
      return (response.Snapshots || []).map(snapshot => ({
        ...snapshot,
        region
      }));
    } catch (error) {
      throw new Error(`Failed to list snapshots in ${region}: ${error.message}`);
    }
  }

  // Launch Template methods
  async listLaunchTemplates(region) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeLaunchTemplatesCommand({});
      const response = await client.send(command);
      
      return (response.LaunchTemplates || []).map(template => ({
        ...template,
        region
      }));
    } catch (error) {
      throw new Error(`Failed to list launch templates in ${region}: ${error.message}`);
    }
  }

  // Placement Group methods
  async listPlacementGroups(region) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribePlacementGroupsCommand({});
      const response = await client.send(command);
      
      return (response.PlacementGroups || []).map(group => ({
        ...group,
        region
      }));
    } catch (error) {
      throw new Error(`Failed to list placement groups in ${region}: ${error.message}`);
    }
  }

  // Network Interface methods
  async listNetworkInterfaces(region) {
    try {
      const client = this.getEC2Client(region);
      const command = new DescribeNetworkInterfacesCommand({});
      const response = await client.send(command);
      
      return (response.NetworkInterfaces || []).map(ni => ({
        ...ni,
        region
      }));
    } catch (error) {
      throw new Error(`Failed to list network interfaces in ${region}: ${error.message}`);
    }
  }

  // Cross-region methods
  async getInstanceCrossRegion(instanceId) {
    try {
      const regions = await this.listRegions();
      
      for (const region of regions) {
        try {
          const instance = await this.getInstance(region, instanceId);
          if (instance) {
            return instance;
          }
        } catch (error) {
          // Continue searching in other regions
          continue;
        }
      }
      
      return null;
    } catch (error) {
      throw new Error(`Failed to find instance ${instanceId} across regions: ${error.message}`);
    }
  }

  async listAllInstances(filters = {}) {
    try {
      const regions = await this.listRegions();
      const allInstances = [];
      
      await Promise.all(regions.map(async (region) => {
        try {
          const instances = await this.listInstances(region, filters);
          allInstances.push(...instances);
        } catch (error) {
          console.error(`Error listing instances in ${region}:`, error.message);
        }
      }));
      
      return allInstances;
    } catch (error) {
      throw new Error(`Failed to list instances across all regions: ${error.message}`);
    }
  }

  async listAllVolumes(filters = {}) {
    try {
      const regions = await this.listRegions();
      const allVolumes = [];
      
      await Promise.all(regions.map(async (region) => {
        try {
          const volumes = await this.listVolumes(region, filters);
          allVolumes.push(...volumes);
        } catch (error) {
          console.error(`Error listing volumes in ${region}:`, error.message);
        }
      }));
      
      return allVolumes;
    } catch (error) {
      throw new Error(`Failed to list volumes across all regions: ${error.message}`);
    }
  }

  async listAllSecurityGroups() {
    try {
      const regions = await this.listRegions();
      const allSecurityGroups = [];
      
      await Promise.all(regions.map(async (region) => {
        try {
          const securityGroups = await this.listSecurityGroups(region);
          allSecurityGroups.push(...securityGroups);
        } catch (error) {
          console.error(`Error listing security groups in ${region}:`, error.message);
        }
      }));
      
      return allSecurityGroups;
    } catch (error) {
      throw new Error(`Failed to list security groups across all regions: ${error.message}`);
    }
  }

  // Summary and Analytics methods
  async getEC2Summary(region) {
    try {
      const [
        instances,
        volumes,
        elasticIPs,
        securityGroups,
        snapshots,
        launchTemplates
      ] = await Promise.all([
        this.listInstances(region),
        this.listVolumes(region),
        this.listElasticIPs(region),
        this.listSecurityGroups(region),
        this.listSnapshots(region),
        this.listLaunchTemplates(region)
      ]);

      const instanceStates = instances.reduce((acc, instance) => {
        const state = instance.State?.Name || 'unknown';
        acc[state] = (acc[state] || 0) + 1;
        return acc;
      }, {});

      const volumeTypes = volumes.reduce((acc, volume) => {
        const type = volume.VolumeType || 'unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      }, {});

      return {
        region,
        summary: {
          instances: {
            total: instances.length,
            byState: instanceStates
          },
          volumes: {
            total: volumes.length,
            byType: volumeTypes
          },
          elasticIPs: elasticIPs.length,
          securityGroups: securityGroups.length,
          snapshots: snapshots.length,
          launchTemplates: launchTemplates.length
        },
        costs: await this.estimateCosts(region, instances, volumes)
      };
    } catch (error) {
      throw new Error(`Failed to get EC2 summary for ${region}: ${error.message}`);
    }
  }

  async getAllRegionsEC2Summary() {
    try {
      const regions = await this.listRegions();
      const regionSummaries = {};
      let totalInstances = 0;
      let totalVolumes = 0;
      let totalCost = 0;

      await Promise.all(regions.map(async (region) => {
        try {
          const summary = await this.getEC2Summary(region);
          regionSummaries[region] = summary;
          totalInstances += summary.summary.instances.total;
          totalVolumes += summary.summary.volumes.total;
          totalCost += summary.costs?.totalMonthly || 0;
        } catch (error) {
          console.error(`Error getting summary for ${region}:`, error.message);
          regionSummaries[region] = { error: error.message };
        }
      }));

      return {
        totalRegions: regions.length,
        totalInstances,
        totalVolumes,
        estimatedMonthlyCost: totalCost,
        regions: regionSummaries
      };
    } catch (error) {
      throw new Error(`Failed to get all regions EC2 summary: ${error.message}`);
    }
  }

  // Utility methods
  async listRegions() {
    try {
      const client = this.getEC2Client();
      const command = new DescribeRegionsCommand({});
      const response = await client.send(command);
      return response.Regions.map(region => region.RegionName);
    } catch (error) {
      throw new Error(`Failed to list regions: ${error.message}`);
    }
  }

  async estimateCosts(region, instances, volumes) {
    // Simplified cost estimation - in production, use AWS Pricing API
    const instancePrices = {
      't3.micro': 0.0104,
      't3.small': 0.0208,
      't3.medium': 0.0416,
      'm5.large': 0.096,
      'm5.xlarge': 0.192,
      'c5.large': 0.085,
      'c5.xlarge': 0.17
      // Add more instance types as needed
    };

    const volumePrices = {
      'gp2': 0.10, // per GB-month
      'gp3': 0.08, // per GB-month
      'io1': 0.125, // per GB-month
      'st1': 0.045, // per GB-month
      'sc1': 0.025 // per GB-month
    };

    let instanceCost = 0;
    instances.forEach(instance => {
      const price = instancePrices[instance.InstanceType] || 0.05; // default price
      instanceCost += price * 730; // monthly cost (hours in month)
    });

    let volumeCost = 0;
    volumes.forEach(volume => {
      const price = volumePrices[volume.VolumeType] || 0.08; // default price
      volumeCost += price * (volume.Size || 0);
    });

    return {
      instanceMonthly: instanceCost,
      volumeMonthly: volumeCost,
      totalMonthly: instanceCost + volumeCost,
      currency: 'USD'
    };
  }

  // Enhanced instance details
  async getInstanceDetailed(region, instanceId) {
    try {
      const instance = await this.getInstance(region, instanceId);
      if (!instance) return null;

      const [volumes, networkInterfaces, securityGroups] = await Promise.all([
        this.listVolumes(region),
        this.listNetworkInterfaces(region),
        this.listSecurityGroups(region)
      ]);

      const instanceVolumes = volumes.filter(volume => 
        volume.Attachments?.some(attachment => attachment.InstanceId === instanceId)
      );

      const instanceNIs = networkInterfaces.filter(ni => 
        ni.Attachment?.InstanceId === instanceId
      );

      const instanceSGs = securityGroups.filter(sg =>
        instance.SecurityGroups?.some(instanceSg => instanceSg.GroupId === sg.GroupId)
      );

      return {
        ...instance,
        detailed: {
          volumes: instanceVolumes,
          networkInterfaces: instanceNIs,
          securityGroups: instanceSGs,
          costEstimation: await this.estimateInstanceCost(instance)
        }
      };
    } catch (error) {
      throw new Error(`Failed to get detailed instance ${instanceId}: ${error.message}`);
    }
  }

  async estimateInstanceCost(instance) {
    const instancePrices = {
      't3.micro': 0.0104,
      't3.small': 0.0208,
      't3.medium': 0.0416,
      'm5.large': 0.096,
      'm5.xlarge': 0.192,
      'c5.large': 0.085,
      'c5.xlarge': 0.17
    };

    const price = instancePrices[instance.InstanceType] || 0.05;
    return {
      hourly: price,
      daily: price * 24,
      monthly: price * 730,
      currency: 'USD'
    };
  }
}

export default new EC2Service();