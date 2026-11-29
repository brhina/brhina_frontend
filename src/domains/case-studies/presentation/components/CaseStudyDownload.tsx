import { useState } from 'react';
import { FileText } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { toast } from '@/shared/ui/toast/toast.store';

export interface CaseStudyDownloadProps {
  pdfUrl?: string;
  title: string;
  variant?: 'button' | 'banner';
}

export function CaseStudyDownload({
  pdfUrl,
  title,
  variant = 'button',
}: CaseStudyDownloadProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = () => {
    if (!pdfUrl) {
      toast.info('Direct PDF download is currently being compiled for this enterprise study.', 'PDF Document');
      return;
    }

    setIsDownloading(true);
    // Simulate slight download trigger for responsive feel
    setTimeout(() => {
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      setIsDownloading(false);
      toast.success(`Whitepaper for "${title}" download initiated.`, 'Download Started');
    }, 600);
  };

  if (variant === 'button') {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownload}
        isLoading={isDownloading}
        className="text-xs"
      >
        <span>Download PDF</span>
      </Button>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white text-slate-900 p-6 sm:p-8 flex flex-col items-start gap-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:shadow-none">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">
          <FileText className="h-4 w-4" />
          <span>Complete Technical Whitepaper</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Download Enterprise Architecture Report
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          Get the complete breakdown including telemetry graphs, database schemas, and performance benchmarks for this deployment.
        </p>
      </div>

      <div className="pt-1">
        <Button
          variant="secondary"
          size="lg"
          onClick={handleDownload}
          isLoading={isDownloading}
        >
          {isDownloading ? (
            <span>Generating PDF...</span>
          ) : (
            <span>Download Full Case Study</span>
          )}
        </Button>
      </div>
    </div>
  );
}
