export interface Company {
  name: string;
  adminEmail: string;
  projectName: string;
}

export interface Subcontractor {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  trade: string;
  notes: string;
}

export interface ComplianceDoc {
  id: string;
  subId: string;
  docType: 'COI' | 'license' | 'W9' | 'lien_waiver' | 'other';
  expirationDate: string;
  status: 'valid' | 'expiring' | 'expired' | 'missing';
  notes: string;
}

export type DocType = ComplianceDoc['docType'];

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  COI: 'Certificate of Insurance',
  license: 'License',
  W9: 'W-9',
  lien_waiver: 'Lien Waiver',
  other: 'Other',
};

export const DOC_TYPE_SHORT: Record<DocType, string> = {
  COI: 'COI',
  license: 'License',
  W9: 'W-9',
  lien_waiver: 'Lien Wvr',
  other: 'Other',
};

export const TRADES = [
  'Electrical',
  'Plumbing',
  'HVAC',
  'Roofing',
  'Framing',
  'Concrete',
  'Drywall',
  'Painting',
  'Flooring',
  'Landscaping',
  'Excavation',
  'Steel',
  'Masonry',
  'Insulation',
  'Fire Protection',
  'Elevator',
  'Glass/Glazing',
  'Other',
] as const;

export type Trade = typeof TRADES[number];

export const REQUIRED_DOC_TYPES: DocType[] = ['COI', 'license', 'W9', 'lien_waiver'];