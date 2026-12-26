import { describe, expect, it } from 'vitest';
import { countDevices } from '../src/app/count-devices';
import { countAvailableDevices } from '../src/app/count-available-devices';
import type { Device } from '../src/domain/device';

const devices: Device[] = [
    { id: '1', deviceModelId: 'phone', status: 'available' },
    { id: '2', deviceModelId: 'phone', status: 'reserved' },
    { id: '3', deviceModelId: 'phone', status: 'on-loan' },
    { id: '4', deviceModelId: 'tablet', status: 'available' },
];

describe('Device stock', () => {
    it('counts every phone regardless of its status', () => {
        expect(countDevices(devices, 'phone')).toBe(3);
    });

    it('only counts available devices of the requested model', () => {
        expect(countAvailableDevices(devices, 'phone')).toBe(1);
    });

    it('returns zero for an unknown model', () => {
        expect(countDevices(devices, 'unknown')).toBe(0);
        expect(countAvailableDevices(devices, 'unknown')).toBe(0);
    });

    it('returns zero when there are no devices', () => {
        expect(countDevices([], 'phone')).toBe(0);
        expect(countAvailableDevices([], 'phone')).toBe(0);
    });

    it('counts multiple available devices of the same model', () => {
        const extra: Device = { id: '5', deviceModelId: 'phone', status: 'available' };
        expect(countAvailableDevices([...devices, extra], 'phone')).toBe(2);
    });
});
