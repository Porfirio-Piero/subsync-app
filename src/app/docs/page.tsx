'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { ComplianceDoc, DocType, DOC_TYPE_LABELS, DOC_TYPE_SHORT } from '@/lib/types';
import { generateId, daysUntilExpiration, statusColor, statusDot, statusLabel, formatDate, formatDaysRemaining } from '@/lib/utils';
import ComplianceDocForm from '@/components/ComplianceDocForm';

export default function DocsPage() {
  const { subs, docs, addDoc, updateDoc, deleteDoc } = useApp();
  const [search, setSearch] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [subFilter, setSubFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingDoc, setEditingDoc] = useState<ComplianceDoc | null>(null);
  const [formSubId, setFormSubId] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filteredDocs = useMemo(() => {
    return docs.filter(d => {
      const sub = subs.find(s => s.id === d.subId);
      const matchesSearch = !search ||
        (sub?.companyName || '').toLowerCase().includes(search.toLowerCase()) ||
        DOC_TYPE_LABELS[d.docType].toLowerCase().includes(search.toLowerCase()) ||
        d.notes.toLowerCase().includes(search.toLowerCase());
      const matchesType = docTypeFilter === 'all' || d.docType === docTypeFilter;
      const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
      const matchesSub = subFilter === 'all' || d.subId === subFilter;
      return matchesSearch && matchesType && matchesStatus && matchesSub;
    }).sort((a, b) => daysUntilExpiration(a.expirationDate) - daysUntilExpiration(b.expirationDate));
  }, [docs, subs, search, docTypeFilter, statusFilter, subFilter]);

  const handleAddForSub = (subId: string) => {
    setFormSubId(subId);
    setEditingDoc(null);
    setShowForm(true);
  };

  const handleSave = (doc: ComplianceDoc) => {
    if (editingDoc) {
      updateDoc(doc);
    } else {
      addDoc(doc);
    }
    setShowForm(false);
    setEditingDoc(null);
  };

  const handleEdit = (doc: ComplianceDoc) => {
    setEditingDoc(doc);
    setFormSubId(doc.subId);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteDoc(id);
    setConfirmDelete(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Compliance Documents</h1>
          <p className="text-sm text-gray-500 mt-0.5">{docs.length} documents tracked</p>
        </div>
        <button
          onClick={() => {
            setFormSubId(subs[0]?.id || '');
            setEditingDoc(null);
            setShowForm(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Add Document
        </button>
      </div>

      {showForm && (
        <ComplianceDocForm
          subId={formSubId}
          initial={editingDoc}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingDoc(null); }}
        />
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search documents..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm w-52 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <select
          value={docTypeFilter}
          onChange={e => setDocTypeFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Types</option>
          {(Object.keys(DOC_TYPE_LABELS) as DocType[]).map(dt => (
            <option key={dt} value={dt}>{DOC_TYPE_LABELS[dt]}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Status</option>
          <option value="valid">Valid</option>
          <option value="expiring">Expiring</option>
          <option value="expired">Expired</option>
          <option value="missing">Missing</option>
        </select>
        <select
          value={subFilter}
          onChange={e => setSubFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Subcontractors</option>
          {subs.map(s => <option key={s.id} value={s.id}>{s.companyName}</option>)}
        </select>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Subcontractor</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Document Type</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Expiration</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Remaining</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Notes</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    No documents found
                  </td>
                </tr>
              ) : (
                filteredDocs.map(doc => {
                  const sub = subs.find(s => s.id === doc.subId);
                  const days = daysUntilExpiration(doc.expirationDate);
                  return (
                    <tr key={doc.id} className={days < 30 ? 'bg-red-50/50' : days < 60 ? 'bg-amber-50/30' : ''}>
                      <td className="px-4 py-2.5 font-medium text-gray-900">{sub?.companyName || '—'}</td>
                      <td className="px-4 py-2.5 text-gray-700">{DOC_TYPE_SHORT[doc.docType]}</td>
                      <td className="px-4 py-2.5 text-gray-700">{formatDate(doc.expirationDate)}</td>
                      <td className="px-4 py-2.5">
                        <span className={days < 0 ? 'text-red-700 font-semibold' : days < 30 ? 'text-amber-700' : 'text-gray-600'}>
                          {formatDaysRemaining(days)}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusColor(doc.status)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1 ${statusDot(doc.status)}`}></span>
                          {statusLabel(doc.status)}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-500 max-w-xs truncate">{doc.notes || '—'}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleEdit(doc)} className="text-blue-600 hover:text-blue-800 text-xs font-medium">Edit</button>
                          {confirmDelete === doc.id ? (
                            <div className="flex items-center gap-1">
                              <button onClick={() => handleDelete(doc.id)} className="text-red-600 hover:text-red-800 text-xs font-medium">Confirm</button>
                              <button onClick={() => setConfirmDelete(null)} className="text-gray-500 hover:text-gray-700 text-xs font-medium">Cancel</button>
                            </div>
                          ) : (
                            <button onClick={() => setConfirmDelete(doc.id)} className="text-red-500 hover:text-red-700 text-xs font-medium">Delete</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}