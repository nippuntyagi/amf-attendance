/**
 * Import CSV service — CSV uploads.
 */

import api from './api';

export interface CsvUpload {
  id: number;
  file_name: string;
  uploaded_on: string;
  status: string;
}

export const importCsvService = {
  getUploads: () => api.get<{ uploads: CsvUpload[] }>('/import-csv').then((r) => r.data.uploads),
};
