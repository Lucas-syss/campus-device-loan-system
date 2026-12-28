import type { Device } from './device';
import type { DeviceModel } from './device-model';

export interface CatalogueRepo {
    listModels(): Promise<DeviceModel[]>;
    listDevices(): Promise<Device[]>;
}
