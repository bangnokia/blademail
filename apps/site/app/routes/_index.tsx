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
    <div className="bg-[radial-gradient(circle_at_top,_rgba(15,118,110,0.1),_transparent_50%),linear-gradient(180deg,_#f8fafc_0%,_#eef2f7_100%)]">
      <main>
        <Hero release={release} />
        <Features />
        <Pricing />
        <Faqs />
      </main>
    </div>
  );
}
