import { fromIni, fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { IAMClient } from '@aws-sdk/client-iam';
import { EC2Client } from '@aws-sdk/client-ec2';
import { S3Client } from '@aws-sdk/client-s3';
import { Route53Client } from '@aws-sdk/client-route-53';
import { CloudFrontClient } from '@aws-sdk/client-cloudfront';
import { OrganizationsClient } from '@aws-sdk/client-organizations';
import { WAFV2Client } from '@aws-sdk/client-wafv2';
import { LambdaClient } from '@aws-sdk/client-lambda';
import { RDSClient } from '@aws-sdk/client-rds';
import { ElasticLoadBalancingV2Client } from '@aws-sdk/client-elastic-load-balancing-v2';
import { CloudWatchClient } from '@aws-sdk/client-cloudwatch';
import { STSClient } from '@aws-sdk/client-sts';

class AWSClientFactory {
  constructor() {
    this.credentialProvider = process.env.AWS_PROFILE 
      ? fromIni({ profile: process.env.AWS_PROFILE })
      : fromNodeProviderChain();
  }

  getIAMClient(region = 'us-east-1') {
    return new IAMClient({
      region,
      credentials: this.credentialProvider
    });
  }

  getEC2Client(region) {
    return new EC2Client({
      region,
      credentials: this.credentialProvider
    });
  }

  getS3Client(region) {
    return new S3Client({
      region,
      credentials: this.credentialProvider
    });
  }

  getRoute53Client() {
    return new Route53Client({
      region: 'us-east-1',
      credentials: this.credentialProvider
    });
  }

  getCloudFrontClient() {
    return new CloudFrontClient({
      region: 'us-east-1',
      credentials: this.credentialProvider
    });
  }

  getOrganizationsClient() {
    return new OrganizationsClient({
      region: 'us-east-1',
      credentials: this.credentialProvider
    });
  }

  getWAFClient(region = 'us-east-1') {
    return new WAFV2Client({
      region,
      credentials: this.credentialProvider
    });
  }

  getLambdaClient(region) {
    return new LambdaClient({
      region,
      credentials: this.credentialProvider
    });
  }

  getRDSClient(region) {
    return new RDSClient({
      region,
      credentials: this.credentialProvider
    });
  }

  getELBClient(region) {
    return new ElasticLoadBalancingV2Client({
      region,
      credentials: this.credentialProvider
    });
  }

  getCloudWatchClient(region) {
    return new CloudWatchClient({
      region,
      credentials: this.credentialProvider
    });
  }

  getSTSClient() {
    return new STSClient({
      region: 'us-east-1',
      credentials: this.credentialProvider
    });
  }
}

export default new AWSClientFactory();