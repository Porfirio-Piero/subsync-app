'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { ComplianceDoc, DOC_TYPE_SHORT, DOC_TYPE_LABELS, DocType, REQUIRED_DOC_TYPES } from '@/lib/types';
import {
  daysUntilExpiration, statusColor, statusDot, statusLabel,
  formatDate, formatDaysRemaining, isSubcontractorCompliant,
  compliancePercentage, getAlertWindow, buildMailtoLink,
} from '@/lib/utils';

type StatusFilter = 'all' | 'valid' | 'expiring' | 'expired' | 'missing';
type TradeFilter = 'all' | string;

export default function Dashboard() {
  const { company, subs, docs, updateDoc } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [tradeFilter, setTradeFilter] = useState<TradeFilter>('all');
  const [showExpiringOnly, setShowExpiringOnly] = useState(false);

  // Compute stats
  const stats = useMemo(() => {
    const totalSubs = subs.length;
    const compliantSubs = subs.filter(s => isSubcontractorCompliant(docs.filter(d => d.subId === s.id))).length;
    const expiringDocs = docs.filter(d => d.status === 'expiring').length;
    const expiredDocs = docs.filter(d => d.status === 'expired').length;
    const missingDocs = subs.reduce((acc, s) => {
      const subDocs = docs.filter(d => d.subId === s.id);
      return acc + REQUIRED_DOC_TYPES.filter(dt => !subDocs.find(d => d.docType === dt)).length;
    }, 0);
    const pct = compliancePercentage(subs.map(s => ({ compliant: isSubcontractorCompliant(docs.filter(d => d.subId === s.id)) })));
    return { totalSubs, compliantSubs, expiringDocs, expiredDocs, missingDocs, pct };
  }, [subs, docs]);

  // Attention count
  const attentionCount = useMemo(() => {
    return subs.filter(s => {
      const subDocs = docs.filter(d => d.subId === s.id);
      return !isSubcontractorCompliant(subDocs);
    }).length;
  }, [subs, docs]);

  // Filter subs
  const filteredSubs = useMemo(() => {
    return subs.filter(s => {
      const matchesSearch = !search ||
        s.companyName.toLowerCase().includes(search.toLowerCase()) ||
        s.contactName.toLowerCase().includes(search.toLowerCase()) ||
        s.trade.toLowerCase().includes(search.toLowerCase());
      const subDocs = docs.filter(d => d.subId === s.id);
      const matchesStatus = statusFilter === 'all' || subDocs.some(d => d.status === statusFilter);
      const matchesTrade = tradeFilter === 'all' || s.trade === tradeFilter;
      const matchesExpiring = !showExpiringOnly || subDocs.some(d => d.status === 'expiring' || d.status === 'expired');
      return matchesSearch && matchesStatus && matchesTrade && matchesExpiring;
    });
  }, [subs, docs, search, statusFilter, tradeFilter, showExpiringOnly]);

  // Critical alerts
  const criticalAlerts = useMemo(() => {
    return docs.filter(d => {
      const days = daysUntilExpiration(d.expirationDate);
      return days <= 30;
    }).sort((a, b) => daysUntilExpiration(a.expirationDate) - daysUntilExpiration(b.expirationDate));
  }, [docs]);

  const trades = useMemo(() => [...new Set(subs.map(s => s.trade))].sort(), [subs]);

  const handleMarkReceived = (doc: ComplianceDoc) => {
    const today = new Date();
    today.setFullYear(today.getFullYear() + 1);
    updateDoc({ ...doc, expirationDate: today.toISOString().split('T')[0], status: 'valid', notes: 'Updated via Mark Received' });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          {company.projectName && (
            <p className="text-sm text-gray-500 mt-0.5">{company.projectName}</p>
          )}
        </div>
        {attentionCount > 0 && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-800 px-4 py-2 rounded-lg">
            <span className="text-lg">⚠️</span>
            <span className="text-sm font-medium">{attentionCount} subcontractor{attentionCount > 1 ? 's need' : ' needs'} attention</span>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Total Subs</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalSubs}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Compliance Rate</p>
          <p className={`text-2xl font-bold mt-1 ${stats.pct >= 80 ? 'text-emerald-600' : stats.pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
            {stats.pct}%
          </p>
        </div>
        <div className="bg-white rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs text-amber-700 uppercase tracking-wide">Expiring Soon</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{stats.expiringDocs}</p>
        </div>
        <div className="bg-white rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-xs text-red-700 uppercase tracking-wide">Expired</p>
          <p className="text-2xl font-bold text-red-700 mt-1">{stats.expiredDocs}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 no-print">
        <input
          type="text"
          placeholder="Search subs..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm w-52 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as StatusFilter)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Status</option>
          <option value="valid">Valid</option>
          <option value="expiring">Expiring</option>
          <option value="expired">Expired</option>
          <option value="missing">Missing</option>
        </select>
        <select
          value={tradeFilter}
          onChange={e => setTradeFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Trades</option>
          {trades.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={showExpiringOnly}
            onChange={e => setShowExpiringOnly(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          Expiring/Expired only
        </label>
      </div>

      {/* Critical Alerts Table */}
      {criticalAlerts.length > 0 && (
        <div className="bg-white rounded-lg border border-red-200 overflow-hidden no-print">
          <div className="bg-red-50 px-4 py-3 border-b border-red-200">
            <h2 className="text-sm font-semibold text-red-800">🚨 Critical — Action Required</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Subcontractor</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Document</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Expires</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Status</th>
                  <th className="text-left px-4 py-2 font-medium text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {criticalAlerts.slice(0, 8).map(doc => {
                  const sub = subs.find(s => s.id === doc.subId);
                  const days = daysUntilExpiration(doc.expirationDate);
                  const alertWindow = getAlertWindow(days);
                  return (
                    <tr key={doc.id} className={alertWindow === 'critical' ? 'bg-red-50' : ''}>
                      <td className="px-4 py-2 font-medium text-gray-900">{sub?.companyName || '—'}</td>
                      <td className="px-4 py-2 text-gray-700">{DOC_TYPE_SHORT[doc.docType]}</td>
                      <td className="px-4 py-2 text-gray-700">
                        <span className={days <= 7 ? 'text-red-700 font-semibold' : days <= 14 ? 'text-amber-700' : ''}>
                          {formatDate(doc.expirationDate)}
                        </span>
                        <span className="ml-2 text-xs text-gray-500">({formatDaysRemaining(days)})</span>
                      </td>
                      <td className="px-4 py-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusColor(doc.status)}`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${statusDot(doc.status)}`}></span>
                          {statusLabel(doc.status)}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-2">
                          {sub?.email && (
                            <a
                              href={buildMailtoLink(sub.email, sub.companyName, doc.docType, doc.expirationDate, company.adminEmail)}
                              className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                            >
                              📧 Email
                            </a>
                          )}
                          <button
                            onClick={() => handleMarkReceived(doc)}
                            className="text-emerald-600 hover:text-emerald-800 text-xs font-medium"
                          >
                            ✅ Mark Received
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subcontractor Compliance Grid */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-800">Subcontractor Compliance Status</h2>
          <span className="text-xs text-gray-500">{filteredSubs.length} of {subs.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Company</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Trade</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">COI</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">License</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">W-9</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Lien Wvr</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Overall</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSubs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    No subcontractors match your filters
                  </td>
                </tr>
              ) : (
                filteredSubs.map(sub => {
                  const subDocs = docs.filter(d => d.subId === sub.id);
                  const compliant = isSubcontractorCompliant(subDocs);
                  return (
                    <tr key={sub.id} className={compliant ? '' : 'bg-amber-50/50'}>
                      <td className="px-4 py-2.5">
                        <div>
                          <p className="font-medium text-gray-900">{sub.companyName}</p>
                          <p className="text-xs text-gray-500">{sub.contactName}</p>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-gray-700">{sub.trade}</td>
                      {REQUIRED_DOC_TYPES.map(dt => {
                        const doc = subDocs.find(d => d.docType === dt);
                        return (
                          <td key={dt} className="px-4 py-2.5">
                            {doc ? (
                              <div>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusColor(doc.status)}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full mr-1 ${statusDot(doc.status)}`}></span>
                                  {formatDate(doc.expirationDate)}
                                </span>
                              </div>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border bg-gray-100 text-gray-600 border-gray-300">
                                Missing
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-4 py-2.5">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${compliant ? 'text-emerald-700' : 'text-red-700'}`}>
                          <span className={`w-2 h-2 rounded-full ${compliant ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                          {compliant ? 'Compliant' : 'Non-Compliant'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compliance Breakdown by Trade */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h2 className="text-sm font-semibold text-gray-800 mb-3">Compliance by Trade</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {trades.map(trade => {
            const tradeSubs = subs.filter(s => s.trade === trade);
            const compliantCount = tradeSubs.filter(s =>
              isSubcontractorCompliant(docs.filter(d => d.subId === s.id))
            ).length;
            const pct = tradeSubs.length > 0 ? Math.round((compliantCount / tradeSubs.length) * 100) : 100;
            return (
              <div key={trade} className="border border-gray-100 rounded-md p-3">
                <p className="text-xs text-gray-500">{trade}</p>
                <p className={`text-lg font-bold ${pct >= 80 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                  {pct}%
                </p>
                <p className="text-xs text-gray-400">{compliantCount}/{tradeSubs.length} compliant</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}