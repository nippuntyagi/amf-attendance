/**
 * Leave service — leave applications.
 */

import api from './api';

export interface Leave {
  id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
  reason: string;
  applied_on: string;
  status: string;
}

export const leaveService = {
  getLeaves: () => api.get<{ leaves: Leave[] }>('/leaves').then((r) => r.data.leaves),
};
