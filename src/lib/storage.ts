import { Company, Subcontractor, ComplianceDoc } from './types';
import { computeStatus } from './utils';

const KEYS = {
  company: 'subsync_company',
  subs: 'subsync_subcontractors',
  docs: 'subsync_compliance_docs',
};

function getItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

// Company
export function getCompany(): Company {
  return getItem<Company>(KEYS.company, {
    name: '',
    adminEmail: '',
    projectName: '',
  });
}

export function saveCompany(company: Company): void {
  setItem(KEYS.company, company);
}

// Subcontractors
export function getSubcontractors(): Subcontractor[] {
  return getItem<Subcontractor[]>(KEYS.subs, []);
}

export function saveSubcontractors(subs: Subcontractor[]): void {
  setItem(KEYS.subs, subs);
}

export function addSubcontractor(sub: Subcontractor): Subcontractor[] {
  const subs = getSubcontractors();
  subs.push(sub);
  saveSubcontractors(subs);
  return subs;
}

export function updateSubcontractor(sub: Subcontractor): Subcontractor[] {
  const subs = getSubcontractors().map(s => s.id === sub.id ? sub : s);
  saveSubcontractors(subs);
  return subs;
}

export function deleteSubcontractor(id: string): Subcontractor[] {
  const subs = getSubcontractors().filter(s => s.id !== id);
  saveSubcontractors(subs);
  // Also delete associated docs
  const docs = getComplianceDocs().filter(d => d.subId !== id);
  saveComplianceDocs(docs);
  return subs;
}

// Compliance Docs
export function getComplianceDocs(): ComplianceDoc[] {
  const docs = getItem<ComplianceDoc[]>(KEYS.docs, []);
  // Recompute status on load
  return docs.map(d => ({ ...d, status: computeStatus(d.expirationDate) }));
}

export function saveComplianceDocs(docs: ComplianceDoc[]): void {
  setItem(KEYS.docs, docs);
}

export function addComplianceDoc(doc: ComplianceDoc): ComplianceDoc[] {
  const docs = getComplianceDocs();
  docs.push({ ...doc, status: computeStatus(doc.expirationDate) });
  saveComplianceDocs(docs);
  return docs;
}

export function updateComplianceDoc(doc: ComplianceDoc): ComplianceDoc[] {
  const docs = getComplianceDocs().map(d => d.id === doc.id ? { ...doc, status: computeStatus(doc.expirationDate) } : d);
  saveComplianceDocs(docs);
  return docs;
}

export function deleteComplianceDoc(id: string): ComplianceDoc[] {
  const docs = getComplianceDocs().filter(d => d.id !== id);
  saveComplianceDocs(docs);
  return docs;
}

export function getDocsForSub(subId: string): ComplianceDoc[] {
  return getComplianceDocs().filter(d => d.subId === subId);
}

// Export / Import
export function exportAllData(): string {
  return JSON.stringify({
    company: getCompany(),
    subcontractors: getSubcontractors(),
    complianceDocs: getComplianceDocs(),
    exportedAt: new Date().toISOString(),
  }, null, 2);
}

export function importAllData(json: string): boolean {
  try {
    const data = JSON.parse(json);
    if (data.company) saveCompany(data.company);
    if (data.subcontractors) saveSubcontractors(data.subcontractors);
    if (data.complianceDocs) saveComplianceDocs(data.complianceDocs);
    return true;
  } catch {
    return false;
  }
}

// Seed demo data
export function seedDemoData(): void {
  const existing = getSubcontractors();
  if (existing.length > 0) return; // Already has data

  const today = new Date();
  const addDays = (d: number) => {
    const dt = new Date(today);
    dt.setDate(dt.getDate() + d);
    return dt.toISOString().split('T')[0];
  };

  const subs: Subcontractor[] = [
    { id: 'sub-1', companyName: 'Spark Electric Co.', contactName: 'Mike Johnson', email: 'mike@sparkelectric.com', phone: '(555) 234-5678', trade: 'Electrical', notes: 'Primary electrical sub' },
    { id: 'sub-2', companyName: 'Flow Plumbing LLC', contactName: 'Sarah Chen', email: 'sarah@flowplumbing.com', phone: '(555) 345-6789', trade: 'Plumbing', notes: 'Rough-in and finish plumbing' },
    { id: 'sub-3', companyName: 'Cool Air HVAC Inc.', contactName: 'Tom Davis', email: 'tom@coolairhvac.com', phone: '(555) 456-7890', trade: 'HVAC', notes: '' },
    { id: 'sub-4', companyName: 'TopShield Roofing', contactName: 'Ana Rodriguez', email: 'ana@topshield.com', phone: '(555) 567-8901', trade: 'Roofing', notes: 'TPO and shingle specialist' },
    { id: 'sub-5', companyName: 'SolidBase Concrete', contactName: 'James Wilson', email: 'james@solidbase.com', phone: '(555) 678-9012', trade: 'Concrete', notes: 'Foundation and flatwork' },
    { id: 'sub-6', companyName: 'FrameWorks Inc.', contactName: 'Lisa Park', email: 'lisa@frameworks.com', phone: '(555) 789-0123', trade: 'Framing', notes: '' },
  ];

  const docs: ComplianceDoc[] = [
    // Spark Electric - all valid
    { id: 'doc-1', subId: 'sub-1', docType: 'COI', expirationDate: addDays(120), status: 'valid', notes: 'General liability $2M' },
    { id: 'doc-2', subId: 'sub-1', docType: 'license', expirationDate: addDays(200), status: 'valid', notes: 'NJ Electrician License' },
    { id: 'doc-3', subId: 'sub-1', docType: 'W9', expirationDate: addDays(365), status: 'valid', notes: '' },
    { id: 'doc-4', subId: 'sub-1', docType: 'lien_waiver', expirationDate: addDays(90), status: 'valid', notes: '' },
    // Flow Plumbing - COI expiring soon
    { id: 'doc-5', subId: 'sub-2', docType: 'COI', expirationDate: addDays(25), status: 'expiring', notes: 'Needs renewal' },
    { id: 'doc-6', subId: 'sub-2', docType: 'license', expirationDate: addDays(180), status: 'valid', notes: 'Master Plumber License' },
    { id: 'doc-7', subId: 'sub-2', docType: 'W9', expirationDate: addDays(365), status: 'valid', notes: '' },
    { id: 'doc-8', subId: 'sub-2', docType: 'lien_waiver', expirationDate: addDays(45), status: 'expiring', notes: '' },
    // Cool Air - license expired
    { id: 'doc-9', subId: 'sub-3', docType: 'COI', expirationDate: addDays(90), status: 'valid', notes: '' },
    { id: 'doc-10', subId: 'sub-3', docType: 'license', expirationDate: addDays(-10), status: 'expired', notes: 'EXPIRED - Follow up urgently' },
    { id: 'doc-11', subId: 'sub-3', docType: 'W9', expirationDate: addDays(300), status: 'valid', notes: '' },
    { id: 'doc-12', subId: 'sub-3', docType: 'lien_waiver', expirationDate: addDays(60), status: 'expiring', notes: '' },
    // TopShield - COI critical
    { id: 'doc-13', subId: 'sub-4', docType: 'COI', expirationDate: addDays(5), status: 'expired', notes: 'CRITICAL - expires in 5 days' },
    { id: 'doc-14', subId: 'sub-4', docType: 'license', expirationDate: addDays(250), status: 'valid', notes: '' },
    { id: 'doc-15', subId: 'sub-4', docType: 'W9', expirationDate: addDays(365), status: 'valid', notes: '' },
    { id: 'doc-16', subId: 'sub-4', docType: 'lien_waiver', expirationDate: addDays(10), status: 'expired', notes: '' },
    // SolidBase - all good
    { id: 'doc-17', subId: 'sub-5', docType: 'COI', expirationDate: addDays(180), status: 'valid', notes: '' },
    { id: 'doc-18', subId: 'sub-5', docType: 'license', expirationDate: addDays(300), status: 'valid', notes: '' },
    { id: 'doc-19', subId: 'sub-5', docType: 'W9', expirationDate: addDays(365), status: 'valid', notes: '' },
    { id: 'doc-20', subId: 'sub-5', docType: 'lien_waiver', expirationDate: addDays(200), status: 'valid', notes: '' },
    // FrameWorks - missing lien waiver
    { id: 'doc-21', subId: 'sub-6', docType: 'COI', expirationDate: addDays(150), status: 'valid', notes: '' },
    { id: 'doc-22', subId: 'sub-6', docType: 'license', expirationDate: addDays(100), status: 'valid', notes: '' },
    { id: 'doc-23', subId: 'sub-6', docType: 'W9', expirationDate: addDays(365), status: 'valid', notes: '' },
  ];

  saveSubcontractors(subs);
  saveComplianceDocs(docs);
  saveCompany({ name: 'Apex General Contracting', adminEmail: 'compliance@apexgc.com', projectName: 'Riverside Mixed-Use Development' });
}