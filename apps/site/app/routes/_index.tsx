import { json } from '@remix-run/cloudflare';
import { useLoaderData } from '@remix-run/react';
import Faqs from '~/components/faqs';
import Features from '~/components/features';
import Hero from '~/components/hero';
import Pricing from '~/components/pricing';
import { latestRelease } from '~/release.server';

export async function loader() {
  return json(await latestRelease(), {
    headers: { 'Cache-Control': 'public, max-age=60, s-maxage=600' },
  });
}

export default function Index() {
  const release = useLoaderData<typeof loader>();
  return (
      <main>
        <Hero release={release} />
        <Features />
        <Pricing />
        <Faqs />
      </main>
  );
}
