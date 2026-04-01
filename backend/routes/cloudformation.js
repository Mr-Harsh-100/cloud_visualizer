import {
  ListStackResourcesCommand,
  ListStacksCommand,
} from '@aws-sdk/client-cloudformation';
import express from 'express';
import { getCloudFormationClient } from '../config/aws-client.js';
import { requireAuth } from '../middleware/auth.js';
import { getStackResourcesWithDetails } from '../service/stackResourceService.js';

const router = express.Router();

router.use(requireAuth);

router.get('/stacks', async (req, res) => {
  const client = getCloudFormationClient();

  try {
    const data = await client.send(new ListStacksCommand({}));

    const stacks = data.StackSummaries.filter(
      (s) => s.StackStatus !== 'DELETE_COMPLETE',
    ).map((s) => ({
      name: s.StackName,
      status: s.StackStatus,
      created: s.CreationTime,
    }));

    res.json(stacks);
  } catch (err) {
    console.error('Error listing stacks:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/stacks/:name/resources', async (req, res) => {
  const client = getCloudFormationClient();

  try {
    const data = await client.send(
      new ListStackResourcesCommand({
        StackName: req.params.name,
      }),
    );

    // const resources = await getStackResourcesWithDetails(req.params.name)

    const resources = data.StackResourceSummaries.map((r) => ({
      type: r.ResourceType,
      logicalId: r.LogicalResourceId,
      physicalId: r.PhysicalResourceId,
      status: r.ResourceStatus,
    }));

    res.json(resources);
  } catch (err) {
    console.error('Error listing resources:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/stacks/:name', async (req, res) => {
  // const client = getCloudFormationClient();

  try {
    // const data = await client.send(
    //   new ListStackResourcesCommand({
    //     StackName: req.params.name
    //   })
    // );

    const resources = await getStackResourcesWithDetails(
      req.params.name,
      'eu-west-1',
    );

    // const resources = data.StackResourceSummaries.map(r => ({
    //   type: r.ResourceType,
    //   logicalId: r.LogicalResourceId,
    //   physicalId: r.PhysicalResourceId,
    //   status: r.ResourceStatus
    // }));

    res.json({ nodes: resources });
  } catch (err) {
    console.error('Error listing resources:', err);
    res.status(500).json({ error: err.message });
  }
});
export default router;
