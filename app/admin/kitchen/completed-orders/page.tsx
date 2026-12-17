import { redirect } from 'next/navigation';

export default function AdminKitchenCompletedOrdersRedirectPage() {
  redirect('/admin/pos/order-history');
}
