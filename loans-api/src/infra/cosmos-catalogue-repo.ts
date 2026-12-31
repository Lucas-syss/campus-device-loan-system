import type { Database } from '@azure/cosmos';
import type { CatalogueRepo } from '../domain/catalogue-repo';
import type { DeviceModel } from '../domain/device-model';
import type { Device } from '../domain/device';
import type { Reservation, ReservationRepo } from '../domain/reservation';

export class CosmosCatalogueRepo implements CatalogueRepo, ReservationRepo {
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

    async reserveAvailable(deviceModelId: string, reservation: Reservation) {
        const devices = this.database.container('devices');
        const { resources } = await devices.items.query<Device & { _etag: string }>({
            query: "SELECT * FROM c WHERE c.deviceModelId = @model AND c.status = 'available'",
            parameters: [{ name: '@model', value: deviceModelId }],
        }).fetchAll();

        for (const device of resources) {
            try {
                await devices.item(device.id, device.id).replace(
                    { ...device, status: 'reserved', reservation },
                    { accessCondition: { type: 'IfMatch', condition: device._etag } }
                );
                return device.id;
            } catch (error) {
                if (error.code !== 412) throw error;
            }
        }

        return null;
    }
}
