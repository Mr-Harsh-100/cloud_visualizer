import {
  DescribeVpcsCommand,
  DescribeSubnetsCommand,
  DescribeSecurityGroupsCommand,
  DescribeRouteTablesCommand,
  DescribeNetworkAclsCommand,
  DescribeInternetGatewaysCommand,
  DescribeNatGatewaysCommand,
  DescribeVpcPeeringConnectionsCommand,
  DescribeVpcEndpointsCommand
} from '@aws-sdk/client-ec2';

import awsClient from "./awsClient.js";


export class VPCService {
  constructor(region) {
    this.region = region;
    this.ec2Client = awsClient.getEC2Client(region);
  }

  async describeVpcs(vpcIds = []) {
    try {
      const params = vpcIds.length > 0 ? { VpcIds: vpcIds } : {};
      const command = new DescribeVpcsCommand(params);
      const response = await this.ec2Client.send(command);
      return response.Vpcs || [];
    } catch (error) {
      throw new Error(`Failed to describe VPCs in ${this.region}: ${error.message}`);
    }
  }

  async describeSubnets(vpcId = null) {
    try {
      const filters = vpcId ? [{ Name: 'vpc-id', Values: [vpcId] }] : [];
      const command = new DescribeSubnetsCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.Subnets || [];
    } catch (error) {
      throw new Error(`Failed to describe subnets in ${this.region}: ${error.message}`);
    }
  }

  async describeSecurityGroups(vpcId = null) {
    try {
      const filters = vpcId ? [{ Name: 'vpc-id', Values: [vpcId] }] : [];
      const command = new DescribeSecurityGroupsCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.SecurityGroups || [];
    } catch (error) {
      throw new Error(`Failed to describe security groups in ${this.region}: ${error.message}`);
    }
  }

  async describeRouteTables(vpcId = null) {
    try {
      const filters = vpcId ? [{ Name: 'vpc-id', Values: [vpcId] }] : [];
      const command = new DescribeRouteTablesCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.RouteTables || [];
    } catch (error) {
      throw new Error(`Failed to describe route tables in ${this.region}: ${error.message}`);
    }
  }

  async describeNetworkAcls(vpcId = null) {
    try {
      const filters = vpcId ? [{ Name: 'vpc-id', Values: [vpcId] }] : [];
      const command = new DescribeNetworkAclsCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.NetworkAcls || [];
    } catch (error) {
      throw new Error(`Failed to describe network ACLs in ${this.region}: ${error.message}`);
    }
  }

  async describeInternetGateways(vpcId = null) {
    try {
      const filters = vpcId ? [{ Name: 'attachment.vpc-id', Values: [vpcId] }] : [];
      const command = new DescribeInternetGatewaysCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.InternetGateways || [];
    } catch (error) {
      throw new Error(`Failed to describe internet gateways in ${this.region}: ${error.message}`);
    }
  }

  async describeNatGateways(vpcId = null) {
    try {
      const filters = vpcId ? [{ Name: 'vpc-id', Values: [vpcId] }] : [];
      const command = new DescribeNatGatewaysCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.NatGateways || [];
    } catch (error) {
      throw new Error(`Failed to describe NAT gateways in ${this.region}: ${error.message}`);
    }
  }

  async describeVpcPeeringConnections(vpcId = null) {
    try {
      const filters = vpcId ? [
        { Name: 'requester-vpc-info.vpc-id', Values: [vpcId] },
        { Name: 'accepter-vpc-info.vpc-id', Values: [vpcId] }
      ] : [];
      const command = new DescribeVpcPeeringConnectionsCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.VpcPeeringConnections || [];
    } catch (error) {
      throw new Error(`Failed to describe VPC peering connections in ${this.region}: ${error.message}`);
    }
  }

  async describeVpcEndpoints(vpcId = null) {
    try {
      const filters = vpcId ? [{ Name: 'vpc-id', Values: [vpcId] }] : [];
      const command = new DescribeVpcEndpointsCommand({ Filters: filters });
      const response = await this.ec2Client.send(command);
      return response.VpcEndpoints || [];
    } catch (error) {
      throw new Error(`Failed to describe VPC endpoints in ${this.region}: ${error.message}`);
    }
  }

  async getVpcDetails(vpcId) {
    try {
      const [
        vpc,
        subnets,
        securityGroups,
        routeTables,
        networkAcls,
        internetGateways,
        natGateways,
        peeringConnections,
        endpoints
      ] = await Promise.all([
        this.describeVpcs([vpcId]),
        this.describeSubnets(vpcId),
        this.describeSecurityGroups(vpcId),
        this.describeRouteTables(vpcId),
        this.describeNetworkAcls(vpcId),
        this.describeInternetGateways(vpcId),
        this.describeNatGateways(vpcId),
        this.describeVpcPeeringConnections(vpcId),
        this.describeVpcEndpoints(vpcId)
      ]);

      return {
        vpc: vpc[0] || null,
        subnets,
        securityGroups,
        routeTables,
        networkAcls,
        internetGateways,
        natGateways,
        peeringConnections,
        endpoints,
        summary: {
          subnetsCount: subnets.length,
          securityGroupsCount: securityGroups.length,
          routeTablesCount: routeTables.length,
          networkAclsCount: networkAcls.length,
          internetGatewaysCount: internetGateways.length,
          natGatewaysCount: natGateways.length,
          peeringConnectionsCount: peeringConnections.length,
          endpointsCount: endpoints.length
        }
      };
    } catch (error) {
      throw new Error(`Failed to get VPC details for ${vpcId}: ${error.message}`);
    }
  }
}

