/**
 * Client-only boot for the import-csv route.
 * Pattern: baseBrowserInit(Layout)
 */

import { BaseBrowserInit } from '../base';
import ImportCsv from './index';

export function useBrowserInitImportCsv() {
  return { pageName: 'import-csv', security: 'L1Session' };
}

export default function BrowserInitImportCsv() {
  return (
    <BaseBrowserInit layout={ImportCsv} pageName="import-csv" security="L1Session" shell="app" />
  );
}
