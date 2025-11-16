import { CaskName, RepairName, CaskCounts } from './types';

export const CASK_NAMES: CaskName[] = ['Refill Barrel', 'Bourbon', 'Hogs Head', 'Wine', 'Butt', 'Shifters'];
export const REPAIR_NAMES: RepairName[] = ['Hardening', 'Rehooping', 'Standard Repair', 'Heavy Repair', 'Rejuve', 'Standard Rejuve', 'Heavy Rejuve', 'Knockdown / Shifter'];

export const ERU_VALUES: Record<CaskName, Record<RepairName, number>> = {
    'Refill Barrel': {
        'Hardening': 0.5,
        'Rehooping': 1,
        'Standard Repair': 1,
        'Heavy Repair': 2,
        'Rejuve': 1.5,
        'Standard Rejuve': 2,
        'Heavy Rejuve': 2.5,
        'Knockdown / Shifter': 0.42,
    },
    'Bourbon': {
        'Hardening': 0.5,
        'Rehooping': 1,
        'Standard Repair': 1,
        'Heavy Repair': 2,
        'Rejuve': 1.5,
        'Standard Rejuve': 2,
        'Heavy Rejuve': 2.5,
        'Knockdown / Shifter': 0.42,
    },
    'Hogs Head': {
        'Hardening': 0.5,
        'Rehooping': 1.33,
        'Standard Repair': 1.33,
        'Heavy Repair': 2.66,
        'Rejuve': 2,
        'Standard Rejuve': 2,
        'Heavy Rejuve': 2.66,
        'Knockdown / Shifter': 0.42,
    },
    'Wine': {
        'Hardening': 0.5,
        'Rehooping': 1.33,
        'Standard Repair': 1.33,
        'Heavy Repair': 2.66,
        'Rejuve': 2,
        'Standard Rejuve': 2,
        'Heavy Rejuve': 2.66,
        'Knockdown / Shifter': 0.42,
    },
    'Butt': {
        'Hardening': 0.58,
        'Rehooping': 2.5,
        'Standard Repair': 2.5,
        'Heavy Repair': 5,
        'Rejuve': 3.75,
        'Standard Rejuve': 3.75,
        'Heavy Rejuve': 5,
        'Knockdown / Shifter': 0.42,
    },
    'Shifters': {
        'Hardening': 0,
        'Rehooping': 0,
        'Standard Repair': 0,
        'Heavy Repair': 0,
        'Rejuve': 0,
        'Standard Rejuve': 0,
        'Heavy Rejuve': 0,
        'Knockdown / Shifter': 0.42,
    },
};

export const INITIAL_COUNTS: CaskCounts = CASK_NAMES.reduce((acc, caskName) => {
    acc[caskName] = REPAIR_NAMES.reduce((repairAcc, repairName) => {
        repairAcc[repairName] = 0;
        return repairAcc;
    }, {} as Record<RepairName, number>);
    return acc;
}, {} as CaskCounts);

// UUIDs for Web Bluetooth API
// The receiving device must advertise this service UUID.
export const ERU_SERVICE_UUID = '19b10000-e8f2-537e-4f6c-d104768a1214';
// The service on the receiving device must have this characteristic UUID to write data to.
export const ERU_CHARACTERISTIC_UUID = '19b10001-e8f2-537e-4f6c-d104768a1214';