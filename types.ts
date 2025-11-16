
export type CaskName = 'Refill Barrel' | 'Bourbon' | 'Hogs Head' | 'Wine' | 'Butt' | 'Shifters';

export type RepairName = 'Hardening' | 'Rehooping' | 'Standard Repair' | 'Heavy Repair' | 'Rejuve' | 'Standard Rejuve' | 'Heavy Rejuve' | 'Knockdown / Shifter';

export type CaskCounts = Record<CaskName, Record<RepairName, number>>;

export interface DailyEntry {
  id: string;
  date: string; // ISO string
  counts: CaskCounts;
  totalEru: number;
}
