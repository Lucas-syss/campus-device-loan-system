import { CosmosClient } from '@azure/cosmos';

export function getDatabase(settings = process.env) {
    const { COSMOS_ENDPOINT, COSMOS_KEY, COSMOS_DATABASE } = settings;

    if (!COSMOS_ENDPOINT || !COSMOS_KEY || !COSMOS_DATABASE) {
        throw new Error('Set COSMOS_ENDPOINT, COSMOS_KEY and COSMOS_DATABASE.');
    }

    const client = new CosmosClient({
        endpoint: COSMOS_ENDPOINT,
        key: COSMOS_KEY,
    });

    return client.database(COSMOS_DATABASE);
}
