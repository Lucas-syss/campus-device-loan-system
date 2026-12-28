import { app } from '@azure/functions';
import { listDeviceModels } from '../app/list-device-models';
import { getCatalogueRepo } from '../config/app-services';

app.http('listDeviceModels', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'device-models',
    handler: async (request, context) => {
        try {
            const catalogue = await listDeviceModels(getCatalogueRepo());
            return { status: 200, jsonBody: catalogue };
        } catch (error) {
            context.error('Catalogue request failed', error.code ?? error.name);
            return {
                status: 503,
                jsonBody: { error: 'The catalogue is temporarily unavailable.' },
            };
        }
    },
});
