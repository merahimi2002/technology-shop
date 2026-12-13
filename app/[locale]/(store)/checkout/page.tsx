import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { StorefrontCartPage } from '@/components/store/storefront-cart-page';
import { getCurrentUser } from '@/lib/auth/session';

async function CheckoutContent({ params }: PageProps<'/[locale]/checkout'>) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();

  if (!(await getCurrentUser())) {
    const query = new URLSearchParams({ callbackUrl: `/${locale}/checkout` });
    redirect(`/${locale}/account?${query}`);
  }

  return <StorefrontCartPage checkout />;
}

export default function CheckoutPage(props: PageProps<'/[locale]/checkout'>) {
  return (
    <Suspense>
      <CheckoutContent {...props} />
    </Suspense>
  );
}
