// Home route simply redirects to the product listing.

import { redirect } from 'next/navigation';

export default function HomePage() {
  redirect('/products');
}
