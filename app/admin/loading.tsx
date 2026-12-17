import React from 'react';
import PageLoader from '@/components/PageLoader';

export default function AdminLoading() {
  return (
    <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-4">
      <PageLoader message="Loading retailer workspace..." theme="light" />
    </div>
  );
}
