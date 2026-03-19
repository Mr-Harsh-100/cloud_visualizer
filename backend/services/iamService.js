import pkg from "@aws-sdk/client-iam";

const {    ListUsersCommand,
  GetUserCommand,
  ListAccessKeysCommand,
  ListGroupsForUserCommand,
  ListAttachedUserPoliciesCommand,
  ListUserPoliciesCommand,
  ListGroupsCommand,
  GetGroupCommand,
  ListRolesCommand,
  GetRoleCommand,
  ListAttachedRolePoliciesCommand,
  ListRolePoliciesCommand,
  ListPoliciesCommand,
  GetPolicyCommand,
  ListEntitiesForPolicyCommand,
  ListPolicyVersionsCommand,
  ListMFADevicesCommand,
  GetAccountSummaryCommand,
  GenerateCredentialReportCommand,
  GetCredentialReportCommand,
  ListSAMLProvidersCommand,
  ListOpenIDConnectProvidersCommand,
  GetSAMLProviderCommand,
  GetOpenIDConnectProviderCommand,
  SimulatePrincipalPolicyCommand } = pkg;

import awsClient from "./awsClient.js";



// const iamService = new IAMService();

// iamService.listUsers().then(users => {
//   console.log('Users:', users);
// }).catch(error => {
//   console.error('Error:', error);
// });



class IAMService {
  constructor() {
    this.iamClient = awsClient.getIAMClient();
  }

  // User methods
  async listUsers() {
    try {
      const command = new ListUsersCommand({});
      const response = await this.iamClient.send(command);
      return response.Users || [];
    } catch (error) {
      throw new Error(`Failed to list users: ${error.message}`);
    }
  }

  async getUser(username) {
    try {
      const command = new GetUserCommand({ UserName: username });
      const response = await this.iamClient.send(command);
      return response.User;
    } catch (error) {
      if (error.name === 'NoSuchEntity') {
        return null;
      }
      throw new Error(`Failed to get user ${username}: ${error.message}`);
    }
  }

  async listAccessKeys(username) {
    try {
      const command = new ListAccessKeysCommand({ UserName: username });
      const response = await this.iamClient.send(command);
      return response.AccessKeyMetadata || [];
    } catch (error) {
      throw new Error(`Failed to list access keys for ${username}: ${error.message}`);
    }
  }

  async listUserPolicies(username) {
    try {
      const [attachedPolicies, inlinePolicies] = await Promise.all([
        this.listAttachedUserPolicies(username),
        this.listInlineUserPolicies(username)
      ]);

      return {
        attachedPolicies,
        inlinePolicies
      };
    } catch (error) {
      throw new Error(`Failed to list policies for user ${username}: ${error.message}`);
    }
  }

  async listAttachedUserPolicies(username) {
    try {
      const command = new ListAttachedUserPoliciesCommand({ UserName: username });
      const response = await this.iamClient.send(command);
      return response.AttachedPolicies || [];
    } catch (error) {
      throw new Error(`Failed to list attached policies for user ${username}: ${error.message}`);
    }
  }

  async listInlineUserPolicies(username) {
    try {
      const command = new ListUserPoliciesCommand({ UserName: username });
      const response = await this.iamClient.send(command);
      return response.PolicyNames || [];
    } catch (error) {
      throw new Error(`Failed to list inline policies for user ${username}: ${error.message}`);
    }
  }

  async listGroupsForUser(username) {
    try {
      const command = new ListGroupsForUserCommand({ UserName: username });
      const response = await this.iamClient.send(command);
      return response.Groups || [];
    } catch (error) {
      throw new Error(`Failed to list groups for user ${username}: ${error.message}`);
    }
  }

  async listMFADevices(username) {
    try {
      const command = new ListMFADevicesCommand({ UserName: username });
      const response = await this.iamClient.send(command);
      return response.MFADevices || [];
    } catch (error) {
      throw new Error(`Failed to list MFA devices for user ${username}: ${error.message}`);
    }
  }

  // Group methods
  async listGroups() {
    try {
      const command = new ListGroupsCommand({});
      const response = await this.iamClient.send(command);
      return response.Groups || [];
    } catch (error) {
      throw new Error(`Failed to list groups: ${error.message}`);
    }
  }

  async getGroup(groupName) {
    try {
      const command = new GetGroupCommand({ GroupName: groupName });
      const response = await this.iamClient.send(command);
      return {
        Group: response.Group,
        Users: response.Users || []
      };
    } catch (error) {
      if (error.name === 'NoSuchEntity') {
        return null;
      }
      throw new Error(`Failed to get group ${groupName}: ${error.message}`);
    }
  }

  async listGroupUsers(groupName) {
    try {
      const groupData = await this.getGroup(groupName);
      return groupData?.Users || [];
    } catch (error) {
      throw new Error(`Failed to list users for group ${groupName}: ${error.message}`);
    }
  }

  async listGroupPolicies(groupName) {
    try {
      const [attachedPolicies, inlinePolicies] = await Promise.all([
        this.listAttachedGroupPolicies(groupName),
        this.listInlineGroupPolicies(groupName)
      ]);

      return {
        attachedPolicies,
        inlinePolicies
      };
    } catch (error) {
      throw new Error(`Failed to list policies for group ${groupName}: ${error.message}`);
    }
  }

  async listAttachedGroupPolicies(groupName) {
    try {
      const command = new ListAttachedUserPoliciesCommand({ GroupName: groupName });
      const response = await this.iamClient.send(command);
      return response.AttachedPolicies || [];
    } catch (error) {
      throw new Error(`Failed to list attached policies for group ${groupName}: ${error.message}`);
    }
  }

  async listInlineGroupPolicies(groupName) {
    try {
      const command = new ListUserPoliciesCommand({ GroupName: groupName });
      const response = await this.iamClient.send(command);
      return response.PolicyNames || [];
    } catch (error) {
      throw new Error(`Failed to list inline policies for group ${groupName}: ${error.message}`);
    }
  }

  // Role methods
  async listRoles() {
    try {
      const command = new ListRolesCommand({});
      const response = await this.iamClient.send(command);
      return response.Roles || [];
    } catch (error) {
      throw new Error(`Failed to list roles: ${error.message}`);
    }
  }

  async getRole(roleName) {
    try {
      const command = new GetRoleCommand({ RoleName: roleName });
      const response = await this.iamClient.send(command);
      return response.Role;
    } catch (error) {
      if (error.name === 'NoSuchEntity') {
        return null;
      }
      throw new Error(`Failed to get role ${roleName}: ${error.message}`);
    }
  }

  async listRolePolicies(roleName) {
    try {
      const [attachedPolicies, inlinePolicies] = await Promise.all([
        this.listAttachedRolePolicies(roleName),
        this.listInlineRolePolicies(roleName)
      ]);

      return {
        attachedPolicies,
        inlinePolicies,
        trustPolicy: await this.getRoleTrustPolicy(roleName)
      };
    } catch (error) {
      throw new Error(`Failed to list policies for role ${roleName}: ${error.message}`);
    }
  }

  async listAttachedRolePolicies(roleName) {
    try {
      const command = new ListAttachedRolePoliciesCommand({ RoleName: roleName });
      const response = await this.iamClient.send(command);
      return response.AttachedPolicies || [];
    } catch (error) {
      throw new Error(`Failed to list attached policies for role ${roleName}: ${error.message}`);
    }
  }

  async listInlineRolePolicies(roleName) {
    try {
      const command = new ListRolePoliciesCommand({ RoleName: roleName });
      const response = await this.iamClient.send(command);
      return response.PolicyNames || [];
    } catch (error) {
      throw new Error(`Failed to list inline policies for role ${roleName}: ${error.message}`);
    }
  }

  async getRoleTrustPolicy(roleName) {
    try {
      const role = await this.getRole(roleName);
      return role?.AssumeRolePolicyDocument ? this.decodePolicyDocument(role.AssumeRolePolicyDocument) : null;
    } catch (error) {
      throw new Error(`Failed to get trust policy for role ${roleName}: ${error.message}`);
    }
  }

  // Policy methods
  async listPolicies(scope = 'All') {
    try {
      const command = new ListPoliciesCommand({ Scope: scope });
      const response = await this.iamClient.send(command);
      return response.Policies || [];
    } catch (error) {
      throw new Error(`Failed to list policies: ${error.message}`);
    }
  }

  async getPolicy(policyArn) {
    try {
      const command = new GetPolicyCommand({ PolicyArn: policyArn });
      const response = await this.iamClient.send(command);
      return response.Policy;
    } catch (error) {
      if (error.name === 'NoSuchEntity') {
        return null;
      }
      throw new Error(`Failed to get policy ${policyArn}: ${error.message}`);
    }
  }

  async getPolicyEntities(policyArn) {
    try {
      const command = new ListEntitiesForPolicyCommand({ PolicyArn: policyArn });
      const response = await this.iamClient.send(command);
      return {
        policyGroups: response.PolicyGroups || [],
        policyUsers: response.PolicyUsers || [],
        policyRoles: response.PolicyRoles || []
      };
    } catch (error) {
      throw new Error(`Failed to get entities for policy ${policyArn}: ${error.message}`);
    }
  }

  async getPolicyVersions(policyArn) {
    try {
      const command = new ListPolicyVersionsCommand({ PolicyArn: policyArn });
      const response = await this.iamClient.send(command);
      return response.Versions || [];
    } catch (error) {
      throw new Error(`Failed to get versions for policy ${policyArn}: ${error.message}`);
    }
  }

  // Account methods
  async getAccountSummary() {
    try {
      const command = new GetAccountSummaryCommand({});
      const response = await this.iamClient.send(command);
      return response.SummaryMap || {};
    } catch (error) {
      throw new Error(`Failed to get account summary: ${error.message}`);
    }
  }

  async generateCredentialReport() {
    try {
      // Generate report if not exists
      await this.iamClient.send(new GenerateCredentialReportCommand({}));
      
      // Get the report
      const command = new GetCredentialReportCommand({});
      const response = await this.iamClient.send(command);
      
      // Parse CSV report
      if (response.Content) {
        return this.parseCredentialReport(response.Content);
      }
      return null;
    } catch (error) {
      throw new Error(`Failed to generate credential report: ${error.message}`);
    }
  }

  async listServiceLinkedRoles() {
    try {
      // Service-linked roles are included in regular role listing
      const roles = await this.listRoles();
      const serviceLinkedRoles = roles.filter(role => 
        role.Path?.includes('aws-service-role/') || role.RoleName?.includes('AWSServiceRoleFor')
      );
      
      return {
        serviceLinkedRoles,
        count: serviceLinkedRoles.length
      };
    } catch (error) {
      throw new Error(`Failed to list service-linked roles: ${error.message}`);
    }
  }

  // Identity Provider methods
  async listIdentityProviders() {
    try {
      const [samlProviders, oidcProviders] = await Promise.all([
        this.listSAMLProviders(),
        this.listOIDCProviders()
      ]);

      return {
        saml: samlProviders,
        oidc: oidcProviders
      };
    } catch (error) {
      throw new Error(`Failed to list identity providers: ${error.message}`);
    }
  }

  async listSAMLProviders() {
    try {
      const command = new ListSAMLProvidersCommand({});
      const response = await this.iamClient.send(command);
      return response.SAMLProviderList || [];
    } catch (error) {
      throw new Error(`Failed to list SAML providers: ${error.message}`);
    }
  }

  async listOIDCProviders() {
    try {
      const command = new ListOpenIDConnectProvidersCommand({});
      const response = await this.iamClient.send(command);
      return response.OpenIDConnectProviderList || [];
    } catch (error) {
      throw new Error(`Failed to list OIDC providers: ${error.message}`);
    }
  }

  // Analysis and Simulation methods
  async simulateEffectivePermissionsForUser(username) {
    try {
      // This is a simplified simulation - in production you'd use SimulatePrincipalPolicyCommand
      const userPolicies = await this.listUserPolicies(username);
      const userGroups = await this.listGroupsForUser(username);
      
      let groupPolicies = [];
      for (const group of userGroups) {
        const policies = await this.listGroupPolicies(group.GroupName);
        groupPolicies.push(...policies.attachedPolicies);
      }

      return {
        user: username,
        directPolicies: userPolicies.attachedPolicies,
        inlinePolicies: userPolicies.inlinePolicies,
        groupPolicies: groupPolicies,
        effectivePermissions: await this.analyzeEffectivePermissions([...userPolicies.attachedPolicies, ...groupPolicies])
      };
    } catch (error) {
      throw new Error(`Failed to simulate permissions for user ${username}: ${error.message}`);
    }
  }

  async simulateEffectivePermissionsForRole(roleName) {
    try {
      const rolePolicies = await this.listRolePolicies(roleName);
      
      return {
        role: roleName,
        attachedPolicies: rolePolicies.attachedPolicies,
        inlinePolicies: rolePolicies.inlinePolicies,
        trustPolicy: rolePolicies.trustPolicy,
        effectivePermissions: await this.analyzeEffectivePermissions(rolePolicies.attachedPolicies)
      };
    } catch (error) {
      throw new Error(`Failed to simulate permissions for role ${roleName}: ${error.message}`);
    }
  }

  async visualSummary() {
    try {
      const [users, groups, roles, policies] = await Promise.all([
        this.listUsers(),
        this.listGroups(),
        this.listRoles(),
        this.listPolicies('All')
      ]);

      return {
        summary: {
          users: users.length,
          groups: groups.length,
          roles: roles.length,
          policies: policies.length,
          customerManagedPolicies: policies.filter(p => !p.Arn.startsWith('arn:aws:iam::aws:policy')).length
        },
        topology: {
          users,
          groups,
          roles,
          policies: policies.map(p => ({
            PolicyName: p.PolicyName,
            Arn: p.Arn,
            Type: p.Arn.startsWith('arn:aws:iam::aws:policy') ? 'AWS Managed' : 'Customer Managed',
            AttachmentCount: p.AttachmentCount
          }))
        }
      };
    } catch (error) {
      throw new Error(`Failed to generate visual summary: ${error.message}`);
    }
  }

  async exportInventory(format = 'json') {
    try {
      const inventory = await this.visualSummary();
      
      if (format === 'csv') {
        return this.convertToCSV(inventory);
      }
      
      return inventory;
    } catch (error) {
      throw new Error(`Failed to export inventory: ${error.message}`);
    }
  }

  // Utility methods
  decodePolicyDocument(encodedDocument) {
    try {
      const decoded = decodeURIComponent(encodedDocument);
      return JSON.parse(decoded);
    } catch (error) {
      console.error('Error decoding policy document:', error);
      return encodedDocument;
    }
  }

  parseCredentialReport(csvBuffer) {
    try {
      const csvText = csvBuffer.toString();
      const lines = csvText.split('\n');
      const headers = lines[0].split(',');
      const report = [];

      for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim()) {
          const values = lines[i].split(',');
          const user = {};
          headers.forEach((header, index) => {
            user[header] = values[index] || '';
          });
          report.push(user);
        }
      }

      return report;
    } catch (error) {
      throw new Error(`Failed to parse credential report: ${error.message}`);
    }
  }

  async analyzeEffectivePermissions(policies) {
    // Simplified permission analysis
    const permissions = new Set();
    
    for (const policy of policies) {
      if (policy.PolicyArn) {
        const policyDoc = await this.getPolicyDocument(policy.PolicyArn);
        if (policyDoc && policyDoc.Statement) {
          policyDoc.Statement.forEach(statement => {
            if (statement.Action) {
              const actions = Array.isArray(statement.Action) ? statement.Action : [statement.Action];
              actions.forEach(action => permissions.add(action));
            }
          });
        }
      }
    }

    return Array.from(permissions);
  }

  async getPolicyDocument(policyArn, versionId = null) {
    try {
      const policy = await this.getPolicy(policyArn);
      if (!policy) return null;

      const versions = await this.getPolicyVersions(policyArn);
      const targetVersionId = versionId || policy.DefaultVersionId;
      const version = versions.find(v => v.VersionId === targetVersionId);
      
      if (version && version.Document) {
        return this.decodePolicyDocument(version.Document);
      }
      
      return null;
    } catch (error) {
      console.error(`Failed to get policy document for ${policyArn}:`, error);
      return null;
    }
  }

  convertToCSV(data) {
    // Simplified CSV conversion - you might want to use a proper CSV library
    const flattenObject = (obj, prefix = '') => {
      return Object.keys(obj).reduce((acc, k) => {
        const pre = prefix.length ? prefix + '.' : '';
        if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
          Object.assign(acc, flattenObject(obj[k], pre + k));
        } else {
          acc[pre + k] = obj[k];
        }
        return acc;
      }, {});
    };

    // This is a basic implementation - you might want to enhance it based on your needs
    return JSON.stringify(data, null, 2);
  }
}


export default new IAMService();