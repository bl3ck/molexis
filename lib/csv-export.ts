import type { SubstanceData } from "@/lib/api";

/**
 * Converts substance data to CSV format, excluding the sdf3d property
 */
export function exportSubstanceToCSV(substanceData: SubstanceData): void {
  // Create a copy of the data excluding sdf3d
  const dataToExport = { ...substanceData };
  delete dataToExport.sdf3d;
  
  // Flatten the data for CSV export
  const flattenedData: Record<string, unknown> = {};
  
  Object.entries(dataToExport).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      // Convert arrays to comma-separated strings
      flattenedData[key] = value.join('; ');
    } else if (value !== null && value !== undefined) {
      flattenedData[key] = value;
    }
  });
  
  // Create CSV headers
  const headers = Object.keys(flattenedData);
  
  // Create CSV rows
  const csvContent = [
    headers.join(','), // Header row
    headers.map(header => {
      const value = flattenedData[header];
      // Escape quotes and wrap in quotes if contains comma or quotes
      const stringValue = String(value || '');
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }).join(',') // Data row
  ].join('\n');
  
  // Create and download the file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${substanceData.name || 'substance'}-properties.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
