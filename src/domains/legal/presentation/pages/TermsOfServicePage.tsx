import { Link } from 'react-router';
import {
  useCompanySettings,
  useLegalSettings,
} from '@/domains/settings/application/use-cases/usePublicSettings';
import {
  LegalDocumentShell,
  type LegalSection,
} from '../components/LegalDocumentShell';

export function TermsOfServicePage() {
  const { company } = useCompanySettings();
  const legal = useLegalSettings();

  const sections: LegalSection[] = [
    {
      id: 'acceptance',
      title: 'Acceptance of Terms',
      content: (
        <p>
          By accessing or using the website, technical resources, consultation booking tools, recruitment portal, or APIs operated by <strong>{legal.entityName}</strong> (located at {company.address}), you agree to be bound by these Terms of Service and our{' '}
          <Link to="/privacy-policy" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Privacy Policy
          </Link>
          . If you are acting on behalf of a company or organization, you represent that you have authority to bind that entity.
        </p>
      ),
    },
    {
      id: 'services-scope',
      title: 'Scope of Website & Advisory Engagements',
      content: (
        <>
          <p>
            Our public platform presents architectural case studies, proprietary software offerings, technical articles, career opportunities, and interactive scoping/booking workflows.
          </p>
          <p>
            Submitting a project brief, scope estimation, or consultation booking does not create a binding commercial contract or SLA until both parties execute a Master Services Agreement (MSA), Statement of Work (SOW), or Training Order Form.
          </p>
        </>
      ),
    },
    {
      id: 'confidentiality',
      title: 'Confidentiality & Intellectual Property',
      content: (
        <>
          <p>
            <strong>Your Pre-Contract Submissions:</strong> We treat project specifications, architectural descriptions, budgets, and candidate materials submitted via our forms as confidential business information used strictly to evaluate your engagement or application.
          </p>
          <p>
            <strong>Our Intellectual Property:</strong> All source code, architecture diagrams, case studies, trademarks, logos, editorial articles, and proprietary products displayed on this platform remain the exclusive intellectual property of {legal.entityName} or its licensors. You may not republish, scrape at scale, or commercially redistribute our materials without prior written consent.
          </p>
        </>
      ),
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable Use & Prohibited Conduct',
      content: (
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Do not attempt unauthorized access to administrative consoles, non-public API endpoints, or other users&apos; data.</li>
          <li>Do not upload executable payloads, malware, spoofed file formats, or automated spam through contact, lead, testimonial, or resume upload endpoints.</li>
          <li>Do not circumvent rate limits, perform denial-of-service testing, or run intrusive vulnerability scanners without written authorization under our{' '}
            <Link to="/security" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
              Responsible Disclosure Policy
            </Link>
            .
          </li>
          <li>Do not use another person&apos;s email address to submit unauthorized subscriptions, inquiries, or applications.</li>
        </ul>
      ),
    },
    {
      id: 'disclaimers',
      title: 'Disclaimers & Limitation of Liability',
      content: (
        <>
          <p>
            Technical articles, architecture blueprints, and budget estimators on this website are provided for informational purposes &ldquo;as is&rdquo; without warranties of merchantability, fitness for a particular purpose, or non-infringement.
          </p>
          <p>
            To the fullest extent permitted by applicable law, {legal.entityName} shall not be liable for any indirect, incidental, consequential, special, or punitive damages arising out of your use of, or inability to use, this public platform. Commercial warranties and liability caps for engineering delivery are governed exclusively by signed MSAs/SOWs.
          </p>
        </>
      ),
    },
    {
      id: 'governing-law',
      title: 'Governing Law & Modifications',
      content: (
        <>
          <p>
            These Terms are governed by and construed in accordance with the laws of {legal.jurisdiction}, without regard to conflict-of-law principles.
          </p>
          <p>
            We may update these Terms periodically to reflect operational, security, or regulatory changes. The effective date at the top of this document indicates the latest revision. Questions regarding contractual terms or NDAs may be directed to{' '}
            <a
              href={`mailto:${legal.legalEmail}`}
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              {legal.legalEmail}
            </a>
            .
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalDocumentShell
      badge="Legal Agreement"
      title="Terms of Service"
      subtitle={`Terms governing use of the ${legal.entityName} website, consultation booking tools, recruitment portal, and technical publications.`}
      contactEmail={legal.legalEmail}
      contactLabel="Legal Department"
      sections={sections}
    />
  );
}

export default TermsOfServicePage;
export { TermsOfServicePage as Component };
