import axios from "axios";
import { cache } from "./cache";

type AzureTenant = { displayName: string; name: string; tenantId: string };

type AzureSubscription = {
  displayName: string;
  name: string;
  tenantId: string;
  subscriptionId: string;
  tags: Record<string, string>;
};

const tenants: Record<"Production" | "Development", AzureTenant> = {
  Production: {
    displayName: "C. Production",
    name: "PROD",
    tenantId: "d83c27e4-a218-4b73-8982-127818782390",
  },
  Development: {
    displayName: "C. Development",
    name: "DEV",
    tenantId: "e52b12d5-9831-4870-b129-378219389201",
  },
};

const getToken = async (tenant: AzureTenant): Promise<string> => {
  const token = cache.get(`azure_token_${tenant.name}`) as string | undefined;
  if (token) {
    return token;
  }

  const clientId = process.env[`AZURE_CLIENT_ID_${tenant.name}`];
  const clientSecret = process.env[`AZURE_CLIENT_SECRET_${tenant.name}`];

  try {
    const response = await axios.post(
      `https://login.microsoftonline.com/${tenant.tenantId}/oauth2/v2.0/token`,
      {
        client_id: clientId,
        client_secret: clientSecret,
        scope: "https://management.azure.com/.default",
        grant_type: "client_credentials",
      },
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      },
    );

    const token = response.data;
    cache.set(`azure_token_${tenant.name}`, token.access_token, {
      ttl: token.expires_in * 1000,
    });
    return token.access_token;
  } catch (error: any) {
    console.error(
      "Error getting token:",
      error.response?.data || error.message,
    );
    throw error;
  }
};

const getSubscriptions = async (
  tenant: AzureTenant,
): Promise<AzureSubscription[]> => {
  const subscriptions = cache.get(`azure_subscriptions_${tenant.name}`) as
    | AzureSubscription[]
    | undefined;
  if (subscriptions) {
    return subscriptions;
  }

  const token = await getToken(tenant);

  try {
    const response = await axios.get(
      `https://management.azure.com/subscriptions?api-version=2022-12-01`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    const subscriptions = response.data.value as AzureSubscription[];
    cache.set(`azure_subscriptions_${tenant.name}`, subscriptions);
    return subscriptions;
  } catch (error: any) {
    console.error(
      "Error getting subscriptions:",
      error.response?.data || error.message,
    );
    throw error;
  }
};

const getAllSubscriptions = async (): Promise<AzureSubscription[]> => {
  const [prod, dev] = await Promise.all([
    getSubscriptions(tenants.Production),
    getSubscriptions(tenants.Development),
  ]);
  return [...prod, ...dev];
};

export { getAllSubscriptions, tenants };
