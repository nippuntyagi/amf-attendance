/**
 * Holiday service — holidays list.
 */

import api from './api';

export interface Holiday {
  id: number;
  name: string;
  date: string;
  type: string;
}

export const holidayService = {
  getHolidays: () => api.get<{ holidays: Holiday[] }>('/holidays').then((r) => r.data.holidays),
};
