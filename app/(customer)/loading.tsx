import React from 'react';
import PageLoader from '@/components/PageLoader';

export default function CustomerLoading() {
  return (
    <div className="min-h-[70vh] bg-stone-50 flex items-center justify-center p-4">
      <PageLoader message="Loading StoreFront catalog & store services..." theme="light" />
    </div>
  );
}