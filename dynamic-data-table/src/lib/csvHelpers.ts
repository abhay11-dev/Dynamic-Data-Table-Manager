import Papa from 'papaparse';
import { saveAs } from 'file-saver';
import { TableRow, ColumnConfig } from '@/types';

export interface CSVParseResult {
  data: TableRow[];
  errors: string[];
}

export const parseCSV = (file: File, requiredFields: string[]): Promise<CSVParseResult> => {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const errors: string[] = [];
        const data: TableRow[] = [];

        if (results.data.length === 0) {
          errors.push('CSV file is empty');
          resolve({ data: [], errors });
          return;
        }

        // Check for required fields
        const headers = Object.keys(results.data[0] as object);
        const missingFields = requiredFields.filter(field => !headers.includes(field));
        
        if (missingFields.length > 0) {
          errors.push(`Missing required fields: ${missingFields.join(', ')}`);
        }

        // Process rows
        results.data.forEach((row: any, index: number) => {
          const rowErrors: string[] = [];
          
          // Validate required fields
          requiredFields.forEach(field => {
            if (!row[field] || row[field].toString().trim() === '') {
              rowErrors.push(`Row ${index + 1}: Missing ${field}`);
            }
          });

          // Validate age is a number
          if (row.age && isNaN(Number(row.age))) {
            rowErrors.push(`Row ${index + 1}: Age must be a number`);
          }

          // Validate email format
          if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
            rowErrors.push(`Row ${index + 1}: Invalid email format`);
          }

          if (rowErrors.length === 0) {
            data.push({
              id: `${Date.now()}-${index}`,
              name: row.name || '',
              email: row.email || '',
              age: row.age ? Number(row.age) : 0,
              role: row.role || '',
              department: row.department || '',
              location: row.location || '',
            });
          } else {
            errors.push(...rowErrors);
          }
        });

        resolve({ data, errors });
      },
      error: (error) => {
        resolve({ data: [], errors: [error.message] });
      },
    });
  });
};

export const exportToCSV = (rows: TableRow[], columns: ColumnConfig[], filename: string = 'data.csv') => {
  // Filter visible columns
  const visibleColumns = columns.filter(col => col.visible);
  
  // Create headers
  const headers = visibleColumns.map(col => col.label);
  
  // Create data rows
  const csvData = rows.map(row => {
    return visibleColumns.map(col => {
      const value = row[col.id];
      return value !== undefined ? value : '';
    });
  });
  
  // Combine headers and data
  const csvContent = [
    headers.join(','),
    ...csvData.map(row => row.map(cell => {
      // Escape cells containing commas or quotes
      const cellStr = String(cell);
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    }).join(','))
  ].join('\n');
  
  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, filename);
};