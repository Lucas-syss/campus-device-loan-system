import type { Device } from '../domain/device';

export function countDevices(
    devices: Device[],
    deviceModelId: string
): number {
    return devices.filter((device) => device.deviceModelId === deviceModelId)
        .length;
}
