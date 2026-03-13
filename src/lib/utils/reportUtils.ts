import type { User, Task, Project, Goal } from '@/types';

/**
 * LAMAT's World — Report Utilities
 * Handles Excel/PDF data preparation and soon actual file generation logic.
 */

export const exportToCSV = (data: any[], fileName: string) => {
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(row => 
    Object.values(row).map(val => `"${val}"`).join(',')
  ).join('\n');
  
  const csvContent = `${headers}\n${rows}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const prepareAnalyticsReport = (deptStats: any[], topPerformers: any[]) => {
    // This can be expanded to generate complex JSON for PDF engines
    return {
        generatedAt: new Date().toISOString(),
        departments: deptStats,
        topPerformers: topPerformers
    };
};
