'use client';

import React, { useState } from 'react';
import { ComplianceDoc, DocType, DOC_TYPE_LABELS } from '@/lib/types';
import { generateId } from '@/lib/utils';

interface Props {
  subId: string;
  initial?: ComplianceDoc | null;
  onSave: (doc: ComplianceDoc) => void;
  onCancel: () => void;
}

export default function ComplianceDocForm({ subId, initial, onSave, onCancel }: Props) {
  const [form, setForm] = useState<ComplianceDoc>(
    initial || {
      id: generateId(),
      subId,
      docType: 'COI',
      expirationDate: '',
      status: 'missing',
      notes: '',
    }
  );

  const handleChange = (field: keyof ComplianceDoc, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.expirationDate) return;
    onSave({ ...form, subId });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">
        {initial ? 'Edit Document' : 'Add Document'}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
          <select
            value={form.docType}
            onChange={e => handleChange('docType', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {(Object.keys(DOC_TYPE_LABELS) as DocType[]).map(dt => (
              <option key={dt} value={dt}>{DOC_TYPE_LABELS[dt]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Expiration Date *</label>
          <input
            type="date"
            value={form.expirationDate}
            onChange={e => handleChange('expirationDate', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <input
            type="text"
            value={form.notes}
            onChange={e => handleChange('notes', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          {initial ? 'Update' : 'Add Document'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}