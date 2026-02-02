
import { DataColumn, Dataset } from '../types';

// Changed return type to Omit<Dataset, 'id' | 'uploadedAt'> because parseCSV only extracts 
// the core data, while metadata is managed by the application logic in App.tsx.
export const parseCSV = (content: string, fileName: string): Omit<Dataset, 'id' | 'uploadedAt'> => {
  const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length < 2) throw new Error("Dataset is too small");

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const rows: Record<string, any>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    if (values.length !== headers.length) continue;

    const row: Record<string, any> = {};
    headers.forEach((header, index) => {
      const val = values[index];
      const numVal = Number(val);
      row[header] = isNaN(numVal) || val === '' ? val : numVal;
    });
    rows.push(row);
  }

  const columns: DataColumn[] = headers.map(header => {
    const values = rows.map(r => r[header]).filter(v => v !== undefined && v !== '');
    const isNumeric = values.every(v => typeof v === 'number');
    const uniqueValues = Array.from(new Set(values));
    
    let summary: DataColumn['summary'] = {
      uniqueCount: uniqueValues.length,
      missingCount: rows.length - values.length,
      sampleValues: uniqueValues.slice(0, 5)
    };

    if (isNumeric) {
      const nums = values as number[];
      const sorted = [...nums].sort((a, b) => a - b);
      summary = {
        ...summary,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        mean: nums.reduce((a, b) => a + b, 0) / nums.length,
        median: sorted[Math.floor(sorted.length / 2)]
      };
    }

    return {
      name: header,
      type: isNumeric ? 'numeric' : 'categorical',
      summary
    };
  });

  return { name: fileName, rows, columns };
};
