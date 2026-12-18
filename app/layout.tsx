import type { Metadata } from 'next';
import { RestaurantProvider } from '../context/RestaurantContext';
import SweetAlertModal from '../components/SweetAlertModal';
import './globals.css';

export const metadata: Metadata = {
  title: 'StoreFront - Retail Store & POS Management System',
  description:
    'Integrated retail store platform for cashier POS billing, barcode scanning, SKU inventory control, order fulfillment, and store analytics.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="m-0 p-0 font-sans">
      <body
        suppressHydrationWarning
        className="font-sans antialiased text-zinc-900 bg-zinc-50 min-h-screen m-0 p-0"
      >
        <RestaurantProvider>
          {children}
          <SweetAlertModal />
        </RestaurantProvider>
      </body>
    </html>
  );
}
