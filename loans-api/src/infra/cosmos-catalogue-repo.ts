import type { Database } from '@azure/cosmos';
import type { CatalogueRepo } from '../domain/catalogue-repo';
import type { DeviceModel } from '../domain/device-model';
import type { Device } from '../domain/device';

export class CosmosCatalogueRepo implements CatalogueRepo {
    constructor(private database: Database) {}

    async listModels() {
        const { resources } = await this.database.container('device-models').items
            .query<DeviceModel>('SELECT c.id, c.brand, c.model, c.category FROM c')
            .fetchAll();
        return resources;
    }

    async listDevices() {
        const { resources } = await this.database.container('devices').items
            .query<Device>('SELECT c.id, c.deviceModelId, c.status FROM c')
            .fetchAll();
        return resources;
    }
}
