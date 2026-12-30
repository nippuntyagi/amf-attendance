/**
 * Presentational date formatting helper using date-fns.
 */

import { format, parseISO } from 'date-fns';

export function formatDate(dateString: string, fmt: string = 'PPp'): string {
  try {
    return format(parseISO(dateString), fmt);
  } catch {
    return dateString;
  }
}

export default formatDate;
