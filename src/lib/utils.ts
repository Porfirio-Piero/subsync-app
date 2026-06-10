import { ComplianceDoc, DocType, REQUIRED_DOC_TYPES } from './types';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function daysUntilExpiration(expirationDate: string): number {
  if (!expirationDate) return -999;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const exp = new Date(expirationDate);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeStatus(expirationDate: string): ComplianceDoc['status'] {
  if (!expirationDate) return 'missing';
  const days = daysUntilExpiration(expirationDate);
  if (days < 0) return 'expired';
  if (days < 30) return 'expired';
  if (days < 60) return 'expiring';
  return 'valid';
}

export function statusColor(status: ComplianceDoc['status']): string {
  switch (status) {
    case 'valid': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    case 'expiring': return 'bg-amber-100 text-amber-800 border-amber-300';
    case 'expired': return 'bg-red-100 text-red-800 border-red-300';
    case 'missing': return 'bg-gray-100 text-gray-800 border-gray-300';
  }
}

export function statusDot(status: ComplianceDoc['status']): string {
  switch (status) {
    case 'valid': return 'bg-emerald-500';
    case 'expiring': return 'bg-amber-500';
    case 'expired': return 'bg-red-500';
    case 'missing': return 'bg-gray-400';
  }
}

export function statusLabel(status: ComplianceDoc['status']): string {
  switch (status) {
    case 'valid': return 'Valid';
    case 'expiring': return 'Expiring Soon';
    case 'expired': return 'Expired';
    case 'missing': return 'Missing';
  }
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDaysRemaining(days: number): string {
  if (days === -999) return '—';
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Expires today';
  return `${days}d left`;
}

export function getAlertWindow(days: number): 'critical' | 'urgent' | 'warning' | null {
  if (days <= 7) return 'critical';
  if (days <= 14) return 'urgent';
  if (days <= 30) return 'warning';
  return null;
}

export function buildMailtoLink(
  subEmail: string,
  subCompanyName: string,
  docType: DocType,
  expirationDate: string,
  adminEmail: string
): string {
  const subject = encodeURIComponent(`Action Required: ${docType} Expiring for ${subCompanyName}`);
  const body = encodeURIComponent(
    `Dear ${subCompanyName},\n\n` +
    `Our records indicate that your ${docType} is set to expire on ${formatDate(expirationDate)}.\n\n` +
    `Please provide an updated copy at your earliest convenience to maintain compliance on our project.\n\n` +
    `You can send the updated document to: ${adminEmail}\n\n` +
    `Thank you for your prompt attention to this matter.\n\n` +
    `Best regards`
  );
  return `mailto:${subEmail}?subject=${subject}&body=${body}`;
}

export function compliancePercentage(subs: { compliant: boolean }[]): number {
  if (subs.length === 0) return 100;
  const compliant = subs.filter(s => s.compliant).length;
  return Math.round((compliant / subs.length) * 100);
}

export function isSubcontractorCompliant(docs: ComplianceDoc[]): boolean {
  return REQUIRED_DOC_TYPES.every(dt => {
    const doc = docs.find(d => d.docType === dt);
    return doc && (doc.status === 'valid' || doc.status === 'expiring');
  });
}