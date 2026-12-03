import type { Device } from '../domain/device';

export const sampleDevices: Device[] = [
    {
        id: 'device-1',
        deviceModelId: 'model-1',
        status: 'available',
    },

    {
        id: 'device-2',
        deviceModelId: 'model-2',
        status: 'available',
    },

    {
        id: 'device-3',
        deviceModelId: 'model-2',
        status: 'reserved',
    },

];