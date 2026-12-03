export type DeviceStatus = 'available' | 'reserved' | 'on-loan';

export type Device = {
  id: string;
  deviceModelId: string;
  status: DeviceStatus;
};
