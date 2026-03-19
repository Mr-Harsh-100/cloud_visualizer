import express from 'express';
import iamController from '../controllers/iamController.js';

const router = express.Router();

// Users
router.get('/users', iamController.listUsers);
router.get('/users/:username', iamController.getUser);
router.get('/users/:username/access-keys', iamController.getUserAccessKeys);
router.get('/users/:username/policies', iamController.getUserPolicies);
router.get('/users/:username/groups', iamController.getUserGroups);
router.get('/users/:username/mfa-devices', iamController.getUserMFADevices);

// Groups
router.get('/groups', iamController.listGroups);
router.get('/groups/:groupName', iamController.getGroup);
router.get('/groups/:groupName/users', iamController.getGroupUsers);
router.get('/groups/:groupName/policies', iamController.getGroupPolicies);

// Roles
router.get('/roles', iamController.listRoles);
router.get('/roles/:roleName', iamController.getRole);
router.get('/roles/:roleName/policies', iamController.getRolePolicies);
router.get('/roles/:roleName/trust-policy', iamController.getRoleTrustPolicy);

// Policies
router.get('/policies', iamController.listPolicies);
router.get('/policies/managed', iamController.listManagedPolicies);
router.get('/policies/customer', iamController.listCustomerPolicies);
router.get('/policies/:policyArn', iamController.getPolicy);
router.get('/policies/:policyArn/entities', iamController.getPolicyEntities);
router.get('/policies/:policyArn/versions', iamController.getPolicyVersions);

// Account & security posture
router.get('/account-settings', iamController.getAccountSettings);
router.get('/credential-report', iamController.getCredentialReport);
router.get('/account-summary', iamController.getAccountSummary);
router.get('/service-linked-roles', iamController.listServiceLinkedRoles);

// Identity providers & federation
router.get('/identity-providers', iamController.listIdentityProviders);
router.get('/identity-providers/:providerName', iamController.getIdentityProvider);
router.get('/federation/trusts', iamController.listIdentityProviders);

// Permission analysis & visualization
router.get('/permissions/users/:username/effective', iamController.effectivePermissionsUser);
router.get('/permissions/roles/:roleName/effective', iamController.effectivePermissionsRole);
router.get('/graph/users/:username', iamController.effectivePermissionsUser); // placeholder
router.get('/graph/trust', iamController.visualTopology);
router.get('/analysis/overprivileged', (req, res) => res.status(501).json({ message: 'Not implemented' }));
router.get('/analysis/inactive-keys', (req, res) => res.status(501).json({ message: 'Not implemented' }));

// Visualization
router.get('/visual/topology', iamController.visualTopology);
router.get('/visual/summary', iamController.visualTopology);
router.get('/visual/security-score', (req, res) => res.status(501).json({ message: 'Not implemented' }));
router.get('/export', iamController.exportInventory);

export default router;