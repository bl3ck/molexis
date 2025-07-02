'use client'

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { exportSubstanceToCSV } from "@/lib/csv-export";
import type { SubstanceData } from "@/lib/api";

interface CSVExportButtonProps {
  substanceData: SubstanceData;
}

export default function CSVExportButton({ substanceData }: CSVExportButtonProps) {
  const handleExport = () => {
    try {
      exportSubstanceToCSV(substanceData);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      // You could add a toast notification here if you have one
    }
  };

  return (
    <Button variant="outline" onClick={handleExport}>
      <Download className="size-4 md:mr-2" />
      <span className="hidden md:inline">Save as CSV</span>
    </Button>
  );
}
