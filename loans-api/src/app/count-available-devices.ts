import type { Device } from '../domain/device';

export function countAvailableDevices(
    devices: Device[],
    deviceModelId: string
): number {
    return devices.filter(
        (device) =>
            device.deviceModelId === deviceModelId &&
            device.status === 'available'
    ).length;
}