import React from 'react';
import PageLoader from '@/components/PageLoader';

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <PageLoader message="Loading application, please wait..." theme="dark" />
    </div>
  );
}

