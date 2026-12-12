import { Link } from 'react-router';
import {
  useCompanySettings,
  useLegalSettings,
} from '@/domains/settings/application/use-cases/usePublicSettings';
import {
  LegalDocumentShell,
  type LegalSection,
} from '../components/LegalDocumentShell';

export function PrivacyPolicyPage() {
  const { company } = useCompanySettings();
  const legal = useLegalSettings();

  const sections: LegalSection[] = [
    {
      id: 'overview',
      title: 'Scope & Data Controller',
      content: (
        <>
          <p>
            This Privacy Policy describes how <strong>{legal.entityName}</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;), operating from {company.address}, collects, uses, stores, protects, and deletes personal information when you visit our website, submit inquiries, book consultations or training workshops, apply for careers, subscribe to our technical dispatch, or authenticate to our platform.
          </p>
          <p>
            Our privacy program is governed by {legal.jurisdiction}. Privacy inquiries and rights requests are overseen by our {legal.dpoTitle} at{' '}
            <a
              href={`mailto:${legal.privacyEmail}`}
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              {legal.privacyEmail}
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: 'data-we-collect',
      title: 'Personal Data We Collect',
      content: (
        <>
          <p>We collect only the information strictly necessary for the specific purpose you initiate:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Contact &amp; Inquiry Forms:</strong> Full name, work email address, optional telephone number, subject, inquiry category, message content, and network IP metadata used for anti-abuse rate limiting.
            </li>
            <li>
              <strong>Project Scoping &amp; Lead Estimation:</strong> Name, email, company, optional website, phone number, service interests, estimated budget, delivery timeline, project requirements, and campaign attribution parameters (UTM source/medium/campaign) if present.
            </li>
            <li>
              <strong>Consultations &amp; Corporate Training Bookings:</strong> Contact details, organization name, technical scope or training curriculum selection, preferred schedule and timezone, attendee count, and meeting format. Private 1-on-1 booking details and meeting links are never published publicly.
            </li>
            <li>
              <strong>Careers &amp; Candidate Applications:</strong> First and last name, email, phone number, professional links (LinkedIn, GitHub, portfolio), cover letter, years of experience, notice period, expected compensation, and uploaded resume/CV files (PDF, DOC, DOCX). Uploaded resumes are stored in isolated private storage accessible strictly to authorized recruiting personnel.
            </li>
            <li>
              <strong>Newsletter Subscriptions (Double Opt-In):</strong> Email address, optional first name, topic interests, confirmation status, and cryptographic confirmation/unsubscribe tokens.
            </li>
            <li>
              <strong>Authorized User &amp; Admin Accounts:</strong> Account profile, bcrypt-hashed credentials, RBAC permissions, device/session metadata, and tamper-evident security audit logs.
            </li>
            <li>
              <strong>Optional Product Telemetry:</strong> When you explicitly opt in via our{' '}
              <Link to="/cookie-policy" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
                Cookie Preferences
              </Link>
              , we record page paths, referrer URLs, and aggregated device/interaction events. Client IP addresses are truncated/anonymized prior to database storage.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'lawful-bases',
      title: 'Purposes & Lawful Bases for Processing',
      content: (
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Contractual &amp; Pre-Contractual Necessity:</strong> Responding to technical RFPs, scoping engineering engagements, scheduling discovery consultations or corporate workshops, and administering active client portals.
          </li>
          <li>
            <strong>Explicit Consent:</strong> Sending the Veyroo Architecture Dispatch newsletter (confirmed via double opt-in) and collecting optional first-party product telemetry. You may withdraw consent at any time.
          </li>
          <li>
            <strong>Legitimate Business Interests:</strong> Evaluating job candidates, preventing spam/credential stuffing/automated abuse via rate limiting, maintaining service availability, and securing infrastructure.
          </li>
          <li>
            <strong>Legal &amp; Compliance Obligations:</strong> Preserving security audit logs, handling lawful regulatory inquiries, and honoring data subject rights.
          </li>
        </ul>
      ),
    },
    {
      id: 'sharing-subprocessors',
      title: 'Infrastructure Providers & Data Sharing',
      content: (
        <>
          <p>
            We do <strong>not</strong> sell, rent, or trade your personal data to data brokers or third-party advertisers. Personal data is shared strictly with vetted infrastructure sub-processors operating under confidentiality and security obligations:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Frontend Hosting &amp; Edge Delivery:</strong> Static SPA delivery and edge HTTPS termination (Vercel).
            </li>
            <li>
              <strong>API Compute, Relational Database &amp; Cache:</strong> Containerized API runtime, PostgreSQL primary data store, and Redis cache/queue infrastructure (Render).
            </li>
            <li>
              <strong>Email delivery.</strong> Resend processes email addresses and message content to deliver account and service notifications, newsletter confirmations, booking updates, and inquiry and application receipts.
            </li>
          </ul>
          <p>
            Where cross-border transfers occur between hosting regions, we rely on encrypted TLS transit, contractual data-processing safeguards, and strict access controls.
          </p>
        </>
      ),
    },
    {
      id: 'retention',
      title: 'Data Retention & Deletion Schedules',
      content: (
        <>
          <p>
            We retain personal data only as long as necessary to fulfill the stated purpose or satisfy legal obligations:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
                  <th className="py-2.5 pr-4 font-bold">Data Category</th>
                  <th className="py-2.5 pr-4 font-bold">Maximum Retention</th>
                  <th className="py-2.5 font-bold">Disposition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Leads, Contact Inquiries &amp; Consultations</td>
                  <td className="py-2.5 pr-4 font-mono">{legal.retentionLeadsDays} days</td>
                  <td className="py-2.5">Archived/purged unless converted to an active client contract</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Job Applications &amp; Resumes</td>
                  <td className="py-2.5 pr-4 font-mono">{legal.retentionApplicationsDays} days</td>
                  <td className="py-2.5">Permanently deleted from database and private storage</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Newsletter Subscriptions</td>
                  <td className="py-2.5 pr-4 font-mono">Until unsubscribed</td>
                  <td className="py-2.5">Immediate suppression upon unsubscribe; deletion on request</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Anonymized Telemetry Events</td>
                  <td className="py-2.5 pr-4 font-mono">{legal.retentionAnalyticsDays} days</td>
                  <td className="py-2.5">Aggregated or purged</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium">Security &amp; Compliance Audit Logs</td>
                  <td className="py-2.5 pr-4 font-mono">{legal.retentionAuditDays} days</td>
                  <td className="py-2.5">Automatically purged past compliance window</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: 'security-measures',
      title: 'Technical & Organizational Security Controls',
      content: (
        <p>
          We safeguard data using HTTPS/TLS encryption in transit, bcrypt password hashing, role-based access control (RBAC) with Redis-backed session revocation, strict Content Security Policy (CSP) and security headers, magic-byte file upload verification, isolated non-public resume storage, HTML/XSS output sanitization, and rate-limited endpoints. Additional details are published on our{' '}
          <Link to="/security" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Security &amp; Trust page
          </Link>
          .
        </p>
      ),
    },
    {
      id: 'your-rights',
      title: 'Your Privacy Rights & How to Exercise Them',
      content: (
        <>
          <p>
            Depending on your jurisdiction (including the Ethiopian Personal Data Protection Proclamation No. 1321/2024, GDPR/UK GDPR, and CCPA/CPRA), you have the right to:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Request access to a copy of the personal data we hold about you.</li>
            <li>Request correction of inaccurate or incomplete personal information.</li>
            <li>Request erasure (&ldquo;right to be forgotten&rdquo;) of your inquiries, resumes, or account data.</li>
            <li>Object to or restrict processing, or withdraw consent (including newsletter opt-out and telemetry preferences).</li>
            <li>Request portable export of structured personal data you provided to us.</li>
          </ul>
          <p>
            To submit any privacy request, email{' '}
            <a
              href={`mailto:${legal.privacyEmail}?subject=Privacy%20Rights%20Request`}
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              {legal.privacyEmail}
            </a>
            . We verify identity prior to fulfilling requests and respond within 30 calendar days.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalDocumentShell
      badge="Privacy Governance"
      title="Privacy Policy"
      subtitle={`How ${legal.entityName} collects, safeguards, retains, and respects your personal data across our engineering website, recruitment portal, and advisory services.`}
      contactEmail={legal.privacyEmail}
      contactLabel="Data Protection Officer"
      sections={sections}
    />
  );
}

export default PrivacyPolicyPage;
export { PrivacyPolicyPage as Component };
