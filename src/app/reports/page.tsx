'use client';

import React, { useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { DOC_TYPE_SHORT, REQUIRED_DOC_TYPES } from '@/lib/types';
import {
  daysUntilExpiration, statusColor, statusDot, statusLabel,
  formatDate, isSubcontractorCompliant, compliancePercentage,
} from '@/lib/utils';

export default function ReportsPage() {
  const { company, subs, docs } = useApp();

  const stats = useMemo(() => {
    const compliantSubs = subs.filter(s => isSubcontractorCompliant(docs.filter(d => d.subId === s.id)));
    const nonCompliantSubs = subs.filter(s => !isSubcontractorCompliant(docs.filter(d => d.subId === s.id)));
    const pct = compliancePercentage(subs.map(s => ({ compliant: isSubcontractorCompliant(docs.filter(d => d.subId === s.id)) })));
    const expiredCount = docs.filter(d => d.status === 'expired').length;
    const expiringCount = docs.filter(d => d.status === 'expiring').length;
    return { compliantSubs, nonCompliantSubs, pct, expiredCount, expiringCount };
  }, [subs, docs]);

  const reportDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="max-w-6xl mx-auto">
      {/* Print Button */}
      <div className="flex items-center justify-between mb-6 no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Compliance Report</h1>
          <p className="text-sm text-gray-500 mt-0.5">Print or save as PDF</p>
        </div>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          🖨️ Print / Save PDF
        </button>
      </div>

      {/* Report Header */}
      <div className="bg-white rounded-lg border border-gray-200 p-8 mb-6">
        <div className="text-center border-b border-gray-200 pb-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">COMPLIANCE STATUS REPORT</h1>
          {company.name && <p className="text-lg text-gray-700 mt-1">{company.name}</p>}
          {company.projectName && <p className="text-sm text-gray-500 mt-0.5">Project: {company.projectName}</p>}
          <p className="text-sm text-gray-500 mt-1">Report Date: {reportDate}</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="text-center p-3 rounded-md border border-gray-200">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Subs</p>
            <p className="text-2xl font-bold text-gray-900">{subs.length}</p>
          </div>
          <div className="text-center p-3 rounded-md border border-emerald-200 bg-emerald-50">
            <p className="text-xs text-emerald-700 uppercase tracking-wide">Compliant</p>
            <p className="text-2xl font-bold text-emerald-700">{stats.compliantSubs.length}</p>
          </div>
          <div className="text-center p-3 rounded-md border border-red-200 bg-red-50">
            <p className="text-xs text-red-700 uppercase tracking-wide">Non-Compliant</p>
            <p className="text-2xl font-bold text-red-700">{stats.nonCompliantSubs.length}</p>
          </div>
          <div className="text-center p-3 rounded-md border border-amber-200 bg-amber-50">
            <p className="text-xs text-amber-700 uppercase tracking-wide">Expiring</p>
            <p className="text-2xl font-bold text-amber-700">{stats.expiringCount}</p>
          </div>
          <div className="text-center p-3 rounded-md border border-gray-200">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Compliance %</p>
            <p className={`text-2xl font-bold ${stats.pct >= 80 ? 'text-emerald-600' : stats.pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
              {stats.pct}%
            </p>
          </div>
        </div>

        {/* Per-Sub Breakdown */}
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Subcontractor Compliance Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-gray-600">Company</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600">Contact</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600">Trade</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600">COI</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600">License</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600">W-9</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600">Lien Wvr</th>
                <th className="text-left px-3 py-2 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {subs.map(sub => {
                const subDocs = docs.filter(d => d.subId === sub.id);
                const compliant = isSubcontractorCompliant(subDocs);
                return (
                  <tr key={sub.id} className={compliant ? '' : 'bg-red-50/50'}>
                    <td className="px-3 py-2 font-medium text-gray-900">{sub.companyName}</td>
                    <td className="px-3 py-2 text-gray-700">{sub.contactName}</td>
                    <td className="px-3 py-2 text-gray-700">{sub.trade}</td>
                    {REQUIRED_DOC_TYPES.map(dt => {
                      const doc = subDocs.find(d => d.docType === dt);
                      return (
                        <td key={dt} className="px-3 py-2">
                          {doc ? (
                            <div>
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${statusColor(doc.status)}`}>
                                <span className={`w-1.5 h-1.5 rounded-full mr-1 ${statusDot(doc.status)}`}></span>
                                {formatDate(doc.expirationDate)}
                              </span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                              ⬜ Missing
                            </span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-3 py-2">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${compliant ? 'text-emerald-700' : 'text-red-700'}`}>
                        <span className={`w-2 h-2 rounded-full ${compliant ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        {compliant ? 'Compliant' : 'Non-Compliant'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 text-center text-xs text-gray-400">
        <p>Generated by SubSync — Subcontractor Compliance Tracker</p>
        <p className="mt-0.5">{reportDate}</p>
      </div>
    </div>
  );
}