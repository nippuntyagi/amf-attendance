/**
 * Import CSV page logic hook — file selection + upload.
 * All API calls go through @app/services.
 */

import { useState } from 'react';
import api from '@/app/services/api';
import toast from 'react-hot-toast';

export function useImportCsv() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a CSV file');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await api.post('/attendance/import-csv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('CSV imported successfully');
      setFile(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'CSV import failed');
    } finally {
      setUploading(false);
    }
  };

  return { file, setFile, uploading, handleFileChange, handleUpload };
}
