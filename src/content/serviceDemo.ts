/**
 * Shared state and fixtures for the Service Website Demonstration.
 * Used identically in Home hero, /work/service-estimate preview, and /demo/service.
 */

export type ApplianceType = 'washer' | 'dryer' | 'refrigerator';
export type VisitWindow = 'weekday_morning' | 'weekday_afternoon' | 'flexible';

export interface ServiceDemoState {
  appliance: ApplianceType | null;
  problem: string | null;
  visitWindow: VisitWindow | null;
}

export const INITIAL_SERVICE_DEMO_STATE: ServiceDemoState = {
  appliance: null,
  problem: null,
  visitWindow: null,
};

export const APPLIANCE_OPTIONS: readonly { value: ApplianceType; label: string; detail: string }[] = [
  { value: 'washer', label: 'Washer', detail: 'Top-load or front-load washing machine' },
  { value: 'dryer', label: 'Dryer', detail: 'Electric or gas clothes dryer' },
  { value: 'refrigerator', label: 'Refrigerator', detail: 'Standard, French-door or freezer unit' },
] as const;

export const PROBLEMS_BY_APPLIANCE: Record<ApplianceType, readonly string[]> = {
  washer: ["Won't drain", 'Leaking', 'Other'],
  dryer: ['No heat', "Won't turn", 'Other'],
  refrigerator: ['Not cooling', 'Ice buildup', 'Other'],
};

export const VISIT_WINDOWS: readonly { value: VisitWindow; label: string; detail: string }[] = [
  { value: 'weekday_morning', label: 'Weekday morning', detail: 'Monday–Friday, morning window' },
  { value: 'weekday_afternoon', label: 'Weekday afternoon', detail: 'Monday–Friday, afternoon window' },
  { value: 'flexible', label: 'Flexible', detail: 'First available standard visit' },
] as const;

export function selectAppliance(state: ServiceDemoState, next: ApplianceType): ServiceDemoState {
  if (state.appliance === next) {
    return state;
  }
  // Changing the appliance clears the obsolete problem answer.
  return {
    ...state,
    appliance: next,
    problem: null,
  };
}

export function getApplianceLabel(value: ApplianceType | null): string {
  return APPLIANCE_OPTIONS.find((item) => item.value === value)?.label ?? 'Not selected';
}

export function getVisitWindowLabel(value: VisitWindow | null): string {
  return VISIT_WINDOWS.find((item) => item.value === value)?.label ?? 'Not selected';
}

export function isValidAppliance(value: string | null): value is ApplianceType {
  return value === 'washer' || value === 'dryer' || value === 'refrigerator';
}

export function isValidProblem(appliance: ApplianceType | null, value: string | null): boolean {
  if (!appliance || !value) return false;
  return PROBLEMS_BY_APPLIANCE[appliance].includes(value);
}

export function isValidVisitWindow(value: string | null): value is VisitWindow {
  return value === 'weekday_morning' || value === 'weekday_afternoon' || value === 'flexible';
}
