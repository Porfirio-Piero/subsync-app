'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Company, Subcontractor, ComplianceDoc } from '@/lib/types';
import {
  getCompany, saveCompany,
  getSubcontractors, addSubcontractor, updateSubcontractor, deleteSubcontractor,
  getComplianceDocs, addComplianceDoc, updateComplianceDoc, deleteComplianceDoc,
  seedDemoData, exportAllData, importAllData,
} from '@/lib/storage';

interface AppState {
  company: Company;
  subs: Subcontractor[];
  docs: ComplianceDoc[];
  refresh: () => void;
  setCompany: (c: Company) => void;
  addSub: (s: Subcontractor) => void;
  updateSub: (s: Subcontractor) => void;
  deleteSub: (id: string) => void;
  addDoc: (d: ComplianceDoc) => void;
  updateDoc: (d: ComplianceDoc) => void;
  deleteDoc: (id: string) => void;
  exportData: () => string;
  importData: (json: string) => boolean;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [company, setCompanyState] = useState<Company>({ name: '', adminEmail: '', projectName: '' });
  const [subs, setSubs] = useState<Subcontractor[]>([]);
  const [docs, setDocs] = useState<ComplianceDoc[]>([]);

  const refresh = useCallback(() => {
    setCompanyState(getCompany());
    setSubs(getSubcontractors());
    setDocs(getComplianceDocs());
  }, []);

  useEffect(() => {
    seedDemoData();
    refresh();
  }, [refresh]);

  const handleSetCompany = useCallback((c: Company) => {
    saveCompany(c);
    setCompanyState(c);
  }, []);

  const handleAddSub = useCallback((s: Subcontractor) => {
    const updated = addSubcontractor(s);
    setSubs(updated);
    setDocs(getComplianceDocs());
  }, []);

  const handleUpdateSub = useCallback((s: Subcontractor) => {
    const updated = updateSubcontractor(s);
    setSubs(updated);
  }, []);

  const handleDeleteSub = useCallback((id: string) => {
    const updated = deleteSubcontractor(id);
    setSubs(updated);
    setDocs(getComplianceDocs());
  }, []);

  const handleAddDoc = useCallback((d: ComplianceDoc) => {
    const updated = addComplianceDoc(d);
    setDocs(updated);
  }, []);

  const handleUpdateDoc = useCallback((d: ComplianceDoc) => {
    const updated = updateComplianceDoc(d);
    setDocs(updated);
  }, []);

  const handleDeleteDoc = useCallback((id: string) => {
    const updated = deleteComplianceDoc(id);
    setDocs(updated);
  }, []);

  const handleExport = useCallback(() => exportAllData(), []);
  const handleImport = useCallback((json: string) => {
    const ok = importAllData(json);
    if (ok) refresh();
    return ok;
  }, [refresh]);

  return (
    <AppContext.Provider value={{
      company, subs, docs, refresh,
      setCompany: handleSetCompany,
      addSub: handleAddSub,
      updateSub: handleUpdateSub,
      deleteSub: handleDeleteSub,
      addDoc: handleAddDoc,
      updateDoc: handleUpdateDoc,
      deleteDoc: handleDeleteDoc,
      exportData: handleExport,
      importData: handleImport,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}