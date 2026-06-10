'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { Subcontractor, TRADES } from '@/lib/types';
import { generateId } from '@/lib/utils';
import SubcontractorForm from '@/components/SubcontractorForm';

export default function SubsPage() {
  const { subs, docs, addSub, updateSub, deleteSub } = useApp();
  const [search, setSearch] = useState('');
  const [tradeFilter, setTradeFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingSub, setEditingSub] = useState<Subcontractor | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const trades = useMemo(() => [...new Set(subs.map(s => s.trade))].sort(), [subs]);

  const filteredSubs = useMemo(() => {
    return subs.filter(s => {
      const matchesSearch = !search ||
        s.companyName.toLowerCase().includes(search.toLowerCase()) ||
        s.contactName.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase());
      const matchesTrade = tradeFilter === 'all' || s.trade === tradeFilter;
      return matchesSearch && matchesTrade;
    });
  }, [subs, search, tradeFilter]);

  const handleSave = (sub: Subcontractor) => {
    if (editingSub) {
      updateSub(sub);
    } else {
      addSub(sub);
    }
    setShowForm(false);
    setEditingSub(null);
  };

  const handleEdit = (sub: Subcontractor) => {
    setEditingSub(sub);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteSub(id);
    setConfirmDelete(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subcontractors</h1>
          <p className="text-sm text-gray-500 mt-0.5">{subs.length} total</p>
        </div>
        <button
          onClick={() => { setEditingSub(null); setShowForm(true); }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Add Subcontractor
        </button>
      </div>

      {(showForm || editingSub) && (
        <SubcontractorForm
          initial={editingSub}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingSub(null); }}
        />
      )}

      {/* Filters */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Search by name, contact, email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm w-64 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <select
          value={tradeFilter}
          onChange={e => setTradeFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Trades</option>
          {trades.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Subcontractor List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Company</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Contact</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Trade</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Email</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Phone</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Docs</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSubs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    {subs.length === 0 ? 'No subcontractors yet. Add your first one!' : 'No results match your search.'}
                  </td>
                </tr>
              ) : (
                filteredSubs.map(sub => {
                  const subDocsCount = docs.filter(d => d.subId === sub.id).length;
                  return (
                    <tr key={sub.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-medium text-gray-900">{sub.companyName}</td>
                      <td className="px-4 py-2.5 text-gray-700">{sub.contactName}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                          {sub.trade}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-700">{sub.email || '—'}</td>
                      <td className="px-4 py-2.5 text-gray-700">{sub.phone || '—'}</td>
                      <td className="px-4 py-2.5 text-gray-700">{subDocsCount}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(sub)}
                            className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                          >
                            Edit
                          </button>
                          {confirmDelete === sub.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(sub.id)}
                                className="text-red-600 hover:text-red-800 text-xs font-medium"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setConfirmDelete(null)}
                                className="text-gray-500 hover:text-gray-700 text-xs font-medium"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDelete(sub.id)}
                              className="text-red-500 hover:text-red-700 text-xs font-medium"
                            >
                              Delete
                            </button>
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