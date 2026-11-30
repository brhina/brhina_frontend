import { useLegalSettings } from '@/domains/settings/application/use-cases/usePublicSettings';
import {
  LegalDocumentShell,
  type LegalSection,
} from '../components/LegalDocumentShell';

export function SecurityPolicyPage() {
  const legal = useLegalSettings();

  const sections: LegalSection[] = [
    {
      id: 'architecture-controls',
      title: 'Platform Security Architecture',
      content: (
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Transport &amp; Browser Hardening:</strong> End-to-end HTTPS/TLS encryption, strict Content Security Policy (CSP), <code className="font-mono">X-Frame-Options</code> clickjacking defense, <code className="font-mono">X-Content-Type-Options: nosniff</code>, HSTS, and strict CORS origin allowlisting.
          </li>
          <li>
            <strong>Authentication &amp; RBAC:</strong> Short-lived 15-minute JWT access tokens, rotating hashed refresh tokens, bcrypt (cost 12) password hashing, fine-grained permission matrix enforcement, and instant Redis-backed session revocation on password reset, logout, or account suspension.
          </li>
          <li>
            <strong>Upload &amp; PII Isolation:</strong> Magic-byte signature verification on all file uploads, active-script SVG rejection, strict MIME-derived file extensions, HTML/XSS sanitization, and private non-public storage for candidate resumes served strictly via authenticated recruiting endpoints.
          </li>
          <li>
            <strong>Abuse Prevention &amp; Auditability:</strong> Multi-tier rate limiting across authentication and public submission endpoints, strict DTO input bounds, CSV formula-injection neutralization, and immutable admin mutation audit logs.
          </li>
        </ul>
      ),
    },
    {
      id: 'responsible-disclosure',
      title: 'Responsible Vulnerability Disclosure',
      content: (
        <>
          <p>
            We welcome good-faith security research from the community. If you discover a potential security vulnerability, misconfiguration, or privacy exposure, please report it responsibly to{' '}
            <a
              href={`mailto:${legal.securityEmail}?subject=Security%20Vulnerability%20Report`}
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              {legal.securityEmail}
            </a>{' '}
            or consult our machine-readable <a href="/.well-known/security.txt" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">security.txt</a>.
          </p>
          <p>Please include clear reproduction steps, affected URLs/endpoints, and potential impact so our engineering security team can triage promptly.</p>
        </>
      ),
    },
    {
      id: 'safe-harbor',
      title: 'Safe Harbor & Guidelines',
      content: (
        <>
          <p>
            When conducting research in accordance with this policy, {legal.entityName} will not pursue legal action for accidental, good-faith testing provided you:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Do not access, exfiltrate, modify, or destroy data belonging to other users, candidates, or clients.</li>
            <li>Do not perform denial-of-service (DoS/DDoS), spam flooding, social engineering, or physical attacks.</li>
            <li>Allow reasonable remediation time (up to 90 days) prior to public disclosure.</li>
          </ul>
          <p>
            We commit to acknowledging reports within <strong>48 business hours</strong> and keeping reporters informed through remediation.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalDocumentShell
      badge="Trust & Security"
      title="Security & Responsible Disclosure"
      subtitle={`Security architecture, data-isolation guarantees, and vulnerability disclosure guidelines for ${legal.entityName}.`}
      contactEmail={legal.securityEmail}
      contactLabel="Security Team"
      sections={sections}
    />
  );
}

export default SecurityPolicyPage;
export { SecurityPolicyPage as Component };
