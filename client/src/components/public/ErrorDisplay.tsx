'use client';

interface ErrorDisplayProps {
  error: string;
  className?: string;
}

export function ErrorDisplay({ error, className }: ErrorDisplayProps) {
  return (
    <div className={`min-h-screen bg-white p-8 ${className || ''}`}>
      <div className="container mx-auto">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
          {error}
        </div>
      </div>
    </div>
  );
}
