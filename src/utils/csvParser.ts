export interface CSVRow {
  [key: string]: string;
}

export function parseCSV(content: string): CSVRow[] {
  const lines = content.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim());
  const rows: CSVRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const row: CSVRow = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    rows.push(row);
  }

  return rows;
}

export function detectColumns(headers: string[]): {
  area?: string;
  demand?: string;
  capacity?: string;
  totalWater?: string;
} {
  const detected: {
    area?: string;
    demand?: string;
    capacity?: string;
    totalWater?: string;
  } = {};

  const lowerHeaders = headers.map(h => h.toLowerCase());

  lowerHeaders.forEach((header, index) => {
    if (header.includes('area') || header.includes('zone') || header.includes('district')) {
      detected.area = headers[index];
    }
    if (header.includes('demand') || header.includes('requirement')) {
      detected.demand = headers[index];
    }
    if (header.includes('capacity') || header.includes('pipeline')) {
      detected.capacity = headers[index];
    }
    if ((header.includes('total') && header.includes('water')) ||
        header.includes('available') ||
        header.includes('supply')) {
      detected.totalWater = headers[index];
    }
  });

  return detected;
}
