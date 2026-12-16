import { FC } from 'react';
import { Metadata } from 'next';

import { HomePage } from 'pages/home';
import { CONTACT_EMAIL, GITHUB_URL, SITE_URL } from 'shared/config';

const DESCRIPTION =
  'I fix slow React interfaces and build new ones from design to release. 5+ years with React, Next.js and TypeScript. Contract or fixed price, from $40/hour.';

const PERSON_SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Danil Ekkert',
  jobTitle: 'Frontend engineer',
  description: DESCRIPTION,
  url: SITE_URL,
  email: `mailto:${CONTACT_EMAIL}`,
  sameAs: [GITHUB_URL],
  address: { '@type': 'PostalAddress', addressCountry: 'VN' },
  knowsLanguage: ['en', 'ru'],
  knowsAbout: [
    'React',
    'Next.js',
    'TypeScript',
    'Frontend performance',
    'Dashboards',
    'Responsive web design',
  ],
});

export const metadata: Metadata = {
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    url: '/',
    title: 'Danil Ekkert, frontend engineer',
    description: 'Same 10,000 rows, two tables. Try both and see what I fix.',
    images: '/previews/table.jpg',
  },
};

const RoutingPage: FC = () => (
  <>
    <HomePage />
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: PERSON_SCHEMA }}
    />
  </>
);

export default RoutingPage;
