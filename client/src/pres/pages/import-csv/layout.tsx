/**
 * Import CSV page UI — pure presentational.
 */

import { Upload, ChevronRight } from 'lucide-react';
import { useImportCsv } from './use-layout';

export function ImportCsvLayout() {
  const { file, uploading, handleFileChange, handleUpload } = useImportCsv();

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Import Attendance CSV</h1>
        <p className="text-gray-600">
          Bulk import attendance records from a biometric device CSV export.
        </p>
      </div>

      <div className="glass-card p-8 max-w-lg">
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center hover:border-indigo-300 transition">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Upload className="w-8 h-8 text-indigo-600" />
            <span className="text-sm font-medium text-gray-600">Upload CSV file</span>
          </div>
          <input
            type="file"
            accept=".csv"
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
            onChange={handleFileChange}
          />
          {file && (
            <p className="mt-4 text-sm text-gray-600">
              {file.name} ({Math.round(file.size / 1024)} KB)
            </p>
          )}
        </div>

        <div className="mt-6 text-sm text-gray-500 space-y-2">
          <p><ChevronRight className="w-4 h-4 inline mr-2 text-gray-400" />CSV columns expected:</p>
          <p className="font-mono text-xs text-gray-400 mt-1">
            employee_code, work_date, punch_in, punch_out
          </p>
          <p className="font-mono text-xs text-gray-400">
            Example: EMP002, 2025-01-15, 09:15, 18:00
          </p>
        </div>

        <div className="mt-8">
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="btn-primary w-full"
          >
            {uploading ? 'Importing...' : 'Import CSV'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImportCsvLayout;
