'use client';

import React, { useState, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { Company } from '@/lib/types';

export default function SettingsPage() {
  const { company, setCompany, subs, docs, exportData, importData } = useApp();
  const [form, setForm] = useState<Company>(company);
  const [saved, setSaved] = useState(false);
  const [importError, setImportError] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof Company, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setCompany(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subsync-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const json = ev.target?.result as string;
      const ok = importData(json);
      if (ok) {
        setImportSuccess(true);
        setImportError(false);
        setForm(getCompany());
        setTimeout(() => setImportSuccess(false), 3000);
      } else {
        setImportError(true);
        setImportSuccess(false);
        setTimeout(() => setImportError(false), 3000);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Need a fresh getCompany since we're importing
  const getCompany = () => {
    try {
      return JSON.parse(localStorage.getItem('subsync_company') || '{}');
    } catch {
      return { name: '', adminEmail: '', projectName: '' };
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      {/* Company Settings */}
      <form onSubmit={handleSave} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Company Information</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => handleChange('name', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Your company name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Admin Email</label>
            <input
              type="email"
              value={form.adminEmail}
              onChange={e => handleChange('adminEmail', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="compliance@yourcompany.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
            <input
              type="text"
              value={form.projectName}
              onChange={e => handleChange('projectName', e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Current project name"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Save Settings
          </button>
          {saved && <span className="text-sm text-emerald-600 font-medium">✅ Saved!</span>}
        </div>
      </form>

      {/* Data Management */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Data Management</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-100 rounded-md p-4">
            <h3 className="text-sm font-medium text-gray-800">Export Data</h3>
            <p className="text-xs text-gray-500 mt-1">Download all data as JSON for backup</p>
            <button
              onClick={handleExport}
              className="mt-3 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md text-xs font-medium hover:bg-gray-200 transition-colors"
            >
              📥 Export JSON
            </button>
          </div>
          <div className="border border-gray-100 rounded-md p-4">
            <h3 className="text-sm font-medium text-gray-800">Import Data</h3>
            <p className="text-xs text-gray-500 mt-1">Load data from a JSON backup file</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={handleImport}
              className="mt-3 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md text-xs font-medium hover:bg-gray-200 transition-colors"
            >
              📤 Import JSON
            </button>
            {importSuccess && <p className="text-xs text-emerald-600 mt-2">✅ Import successful!</p>}
            {importError && <p className="text-xs text-red-600 mt-2">❌ Invalid file format</p>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Data Summary</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-md border border-gray-100">
            <p className="text-xs text-gray-500">Subcontractors</p>
            <p className="text-xl font-bold text-gray-900">{subs.length}</p>
          </div>
          <div className="text-center p-3 rounded-md border border-gray-100">
            <p className="text-xs text-gray-500">Documents</p>
            <p className="text-xl font-bold text-gray-900">{docs.length}</p>
          </div>
          <div className="text-center p-3 rounded-md border border-gray-100">
            <p className="text-xs text-gray-500">Storage</p>
            <p className="text-xl font-bold text-gray-900">Local</p>
          </div>
        </div>
      </div>
    </div>
  );
}