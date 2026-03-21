import { CloudFormationClient, ListStackResourcesCommand } from "@aws-sdk/client-cloudformation";
import { fromIni } from "@aws-sdk/credential-providers";

const STACK_NAME = "wickes-dcapps-etl-vision-to-oms-dev";
const PROFILE = "wickes-sts-integration-sandbox";

async function main() {
  // Create client using profile (handles assume role + MFA)
  const client = new CloudFormationClient({
    region: "eu-west-1", // change if needed
    credentials: fromIni({
      profile: PROFILE,
      mfaCodeProvider: async (mfaSerial) => {
        // Prompt for MFA
        process.stdout.write(`Enter MFA code for ${mfaSerial}: `);
        return new Promise((resolve) => {
          process.stdin.once("data", (data) => {
            resolve(data.toString().trim());
          });
        });
      },
    }),
  });

  try {
    const command = new ListStackResourcesCommand({
      StackName: STACK_NAME,
    });

    const response = await client.send(command);

    const resources = response.StackResourceSummaries.map((r) => ({
      type: r.ResourceType,
      logicalId: r.LogicalResourceId,
      physicalId: r.PhysicalResourceId,
    }));

    console.log("Resources:");
    console.log(resources);

  } catch (err) {
    console.error("Error:", err);
  }
}

main();