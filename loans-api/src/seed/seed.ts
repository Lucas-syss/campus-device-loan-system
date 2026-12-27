import { getDatabase } from '../config/cosmos';
import { sampleDeviceModels } from '../data/sample-device-models';
import { sampleDevices } from '../data/sample-devices';

async function seed() {
    const settings = require(process.cwd() + '/local.settings.json').Values;

    if (settings.COSMOS_ENDPOINT !== 'http://127.0.0.1:8081' ||
        settings.COSMOS_DATABASE !== 'campus-loans-local') {
        throw new Error('Only the local campus loans emulator can be seeded.');
    }

    const database = getDatabase(settings);
    await database.client.databases.createIfNotExists({ id: database.id });

    for (const [id, records] of Object.entries({
        'device-models': sampleDeviceModels,
        devices: sampleDevices,
    })) {
        const { container } = await database.containers.createIfNotExists({
            id,
            partitionKey: '/id',
        });

        let added = 0;
        for (const record of records) {
            try {
                await container.items.create(record);
                added++;
            } catch (error) {
                if (error.code !== 409) throw error;
            }
        }
        console.log(id, added, 'added,', records.length - added, 'already present');
    }
}

seed().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
