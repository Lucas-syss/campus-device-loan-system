import { app } from '@azure/functions';
import { sampleDeviceModels } from '../data/sample-device-models';
import { sampleDevices } from '../data/sample-devices';
import { countDevices } from '../app/count-devices';
import { countAvailableDevices } from '../app/count-available-devices';

app.http('listDeviceModels', {
    methods: ['GET'],
    authLevel: 'anonymous',
    route: 'device-models',
    handler: async (request, context) => {
        context.log('HTTP trigger function processed a request.');

        const catalogue = sampleDeviceModels.map((deviceModel) => {
            return {
                ...deviceModel,
                totalStock: countDevices(sampleDevices, deviceModel.id),
                availableStock: countAvailableDevices(sampleDevices, deviceModel.id)
            };
        });
        return {
            status: 200,
            jsonBody: catalogue,
        };
    },
});