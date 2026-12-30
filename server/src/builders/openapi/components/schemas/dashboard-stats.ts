/**
 * OpenAPI schema builder: DashboardStats
 * Generated from config/openapi.yaml
 */

export const DashboardStatsSchema = {
  type: 'object',
  properties: {
    total_employees: { type: 'integer' },
    present_today: { type: 'integer' },
    absent_today: { type: 'integer' },
    late_today: { type: 'integer' },
    early_out_today: { type: 'integer' },
    pending_leaves: { type: 'integer' },
    total_salary_paid: { type: 'integer' },
  },
} as const;

export interface DashboardStats {
  total_employees: number;
  present_today: number;
  absent_today: number;
  late_today: number;
  early_out_today: number;
  pending_leaves: number;
  total_salary_paid: number;
}
