import { redirect } from 'next/navigation';

export default function AdminKitchenDisplayRedirectPage() {
  redirect('/admin/pos/orders');
}
