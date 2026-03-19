import iamService from '../services/iamService.js';

function handleError(res, err) {
  console.error(err);
  const status = err && err.name === 'NoSuchEntity' ? 404 : 500;
  res.status(status).json({ error: err.message || String(err) });
}

export default {
	// Users
	async listUsers(req, res) {
		try {
			const users = await iamService.listUsers();
			res.json({ users });
		} catch (err) { handleError(res, err); }
	},

	async getUser(req, res) {
		try {
			const username = req.params.username;
			const user = await iamService.getUser(username);
			if (!user) return res.status(404).json({ error: 'User not found' });
			res.json({ user });
		} catch (err) { handleError(res, err); }
	},

	async getUserAccessKeys(req, res) {
		try {
			const username = req.params.username;
			const keys = await iamService.listAccessKeys(username);
			res.json({ accessKeys: keys });
		} catch (err) { handleError(res, err); }
	},

	async getUserPolicies(req, res) {
		try {
			const username = req.params.username;
			const policies = await iamService.listUserPolicies(username);
			res.json(policies);
		} catch (err) { handleError(res, err); }
	},

	async getUserGroups(req, res) {
		try {
			const username = req.params.username;
			const groups = await iamService.listGroupsForUser(username);
			res.json({ groups });
		} catch (err) { handleError(res, err); }
	},

	async getUserMFADevices(req, res) {
		try {
			const username = req.params.username;
			const mfa = await iamService.listMFADevices(username);
			res.json({ mfaDevices: mfa });
		} catch (err) { handleError(res, err); }
	},

	// Groups
	async listGroups(req, res) {
		try {
			const groups = await iamService.listGroups();
			res.json({ groups });
		} catch (err) { handleError(res, err); }
	},

	async getGroup(req, res) {
		try {
			const groupName = req.params.groupName;
			const data = await iamService.getGroup(groupName);
			res.json(data);
		} catch (err) { handleError(res, err); }
	},

	async getGroupUsers(req, res) {
		try {
			const groupName = req.params.groupName;
			const users = await iamService.listGroupUsers(groupName);
			res.json({ users });
		} catch (err) { handleError(res, err); }
	},

	async getGroupPolicies(req, res) {
		try {
			const groupName = req.params.groupName;
			const policies = await iamService.listGroupPolicies(groupName);
			res.json(policies);
		} catch (err) { handleError(res, err); }
	},

	// Roles
	async listRoles(req, res) {
		try {
			const roles = await iamService.listRoles();
			res.json({ roles });
		} catch (err) { handleError(res, err); }
	},

	async getRole(req, res) {
		try {
			const roleName = req.params.roleName;
			const role = await iamService.getRole(roleName);
			res.json({ role });
		} catch (err) { handleError(res, err); }
	},

	async getRolePolicies(req, res) {
		try {
			const roleName = req.params.roleName;
			const policies = await iamService.listRolePolicies(roleName);
			res.json(policies);
		} catch (err) { handleError(res, err); }
	},

	async getRoleTrustPolicy(req, res) {
		try {
			const roleName = req.params.roleName;
			const role = await iamService.getRole(roleName);
			if (!role) return res.status(404).json({ error: 'Role not found' });
			res.json({ assumeRolePolicyDocument: role.AssumeRolePolicyDocument });
		} catch (err) { handleError(res, err); }
	},

	// Policies
	async listPolicies(req, res) {
		try {
			const policies = await iamService.listPolicies('All');
			res.json({ policies });
		} catch (err) { handleError(res, err); }
	},

	async listManagedPolicies(req, res) {
		try {
			const policies = await iamService.listPolicies('AWS');
			res.json({ policies });
		} catch (err) { handleError(res, err); }
	},

	async listCustomerPolicies(req, res) {
		try {
			const policies = await iamService.listPolicies('Local');
			res.json({ policies });
		} catch (err) { handleError(res, err); }
	},

	async getPolicy(req, res) {
		try {
			const policyArn = decodeURIComponent(req.params.policyArn);
			const policy = await iamService.getPolicy(policyArn);
			res.json({ policy });
		} catch (err) { handleError(res, err); }
	},

	async getPolicyEntities(req, res) {
		try {
			const policyArn = decodeURIComponent(req.params.policyArn);
			const entities = await iamService.getPolicyEntities(policyArn);
			res.json(entities);
		} catch (err) { handleError(res, err); }
	},

	async getPolicyVersions(req, res) {
		try {
			const policyArn = decodeURIComponent(req.params.policyArn);
			const versions = await iamService.getPolicyVersions(policyArn);
			res.json({ versions });
		} catch (err) { handleError(res, err); }
	},

	// Account & security posture
	async getAccountSettings(req, res) {
		try {
			const summary = await iamService.getAccountSummary();
			res.json({ summary });
		} catch (err) { handleError(res, err); }
	},

	async getCredentialReport(req, res) {
		try {
			const report = await iamService.generateCredentialReport();
			res.json({ report });
		} catch (err) { handleError(res, err); }
	},

	async getAccountSummary(req, res) {
		try {
			const summary = await iamService.getAccountSummary();
			res.json({ summary });
		} catch (err) { handleError(res, err); }
	},

	async listServiceLinkedRoles(req, res) {
		try {
			const data = await iamService.listServiceLinkedRoles();
			res.json(data);
		} catch (err) { handleError(res, err); }
	},

	// Identity providers
	async listIdentityProviders(req, res) {
		try {
			const providers = await iamService.listIdentityProviders();
			res.json(providers);
		} catch (err) { handleError(res, err); }
	},

	async getIdentityProvider(req, res) {
		try {
			const providerName = req.params.providerName;
			const providers = await iamService.listIdentityProviders();
			// find provider by arn or substring
			const found = {
				oidc: (providers.oidc || []).find(p => (p.Arn || '').includes(providerName) || (p.Arn || '').endsWith(providerName)),
				saml: (providers.saml || []).find(p => (p.Arn || '').includes(providerName) || (p.Arn || '').endsWith(providerName))
			};
			res.json(found);
		} catch (err) { handleError(res, err); }
	},

	// Analysis / visualization (some are simple aggregations or placeholders)
	async effectivePermissionsUser(req, res) {
		try {
			const username = req.params.username;
			const out = await iamService.simulateEffectivePermissionsForUser(username);
			res.status(501).json(out);
		} catch (err) { handleError(res, err); }
	},

	async effectivePermissionsRole(req, res) {
		try {
			const roleName = req.params.roleName;
			const out = await iamService.simulateEffectivePermissionsForRole(roleName);
			res.status(501).json(out);
		} catch (err) { handleError(res, err); }
	},

	async visualTopology(req, res) {
		try {
			const data = await iamService.visualSummary();
			res.json(data);
		} catch (err) { handleError(res, err); }
	},

	async exportInventory(req, res) {
		try {
			const format = (req.query.format || 'json').toLowerCase();
			const data = await iamService.exportInventory(format);
			if (format === 'csv') {
				res.setHeader('Content-Type', 'text/csv');
				res.send(data);
			} else {
				res.json(data);
			}
		} catch (err) { handleError(res, err); }
	}
};