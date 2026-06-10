'use client';

import React, { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { DOC_TYPE_SHORT, REQUIRED_DOC_TYPES } from '@/lib/types';
import {
  daysUntilExpiration, statusColor, statusDot, statusLabel,
  formatDate, formatDaysRemaining, getAlertWindow, buildMailtoLink,
} from '@/lib/utils';

type AlertTab = 'all' | 'critical' | 'urgent' | 'warning';

export default function AlertsPage() {
  const { company, subs, docs, updateDoc } = useApp();
  const [tab, setTab] = useState<AlertTab>('all');
  const [sentAlerts, setSentAlerts] = useState<Set<string>>(new Set());

  const alertDocs = useMemo(() => {
    return docs.filter(d => {
      const days = daysUntilExpiration(d.expirationDate);
      return days <= 30;
    }).sort((a, b) => daysUntilExpiration(a.expirationDate) - daysUntilExpiration(b.expirationDate));
  }, [docs]);

  const filteredAlerts = useMemo(() => {
    return alertDocs.filter(d => {
      const days = daysUntilExpiration(d.expirationDate);
      const window = getAlertWindow(days);
      if (tab === 'all') return true;
      if (tab === 'critical') return window === 'critical';
      if (tab === 'urgent') return window === 'urgent';
      if (tab === 'warning') return window === 'warning';
      return true;
    });
  }, [alertDocs, tab]);

  const alertCounts = useMemo(() => ({
    all: alertDocs.length,
    critical: alertDocs.filter(d => getAlertWindow(daysUntilExpiration(d.expirationDate)) === 'critical').length,
    urgent: alertDocs.filter(d => getAlertWindow(daysUntilExpiration(d.expirationDate)) === 'urgent').length,
    warning: alertDocs.filter(d => getAlertWindow(daysUntilExpiration(d.expirationDate)) === 'warning').length,
  }), [alertDocs]);

  const handleMarkReceived = (docId: string) => {
    const doc = docs.find(d => d.id === docId);
    if (!doc) return;
    const today = new Date();
    today.setFullYear(today.getFullYear() + 1);
    updateDoc({ ...doc, expirationDate: today.toISOString().split('T')[0], status: 'valid', notes: 'Updated via Mark Received' });
  };

  const handleEmailSent = (docId: string) => {
    setSentAlerts(prev => new Set([...prev, docId]));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Alert Center</h1>
        <p className="text-sm text-gray-500 mt-0.5">Documents expiring within 30 days</p>
      </div>

      {/* Alert Banner */}
      {alertDocs.length > 0 && (
        <div className={`rounded-lg p-4 border ${
          alertCounts.critical > 0
            ? 'bg-red-50 border-red-200 text-red-800'
            : alertCounts.urgent > 0
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-yellow-50 border-yellow-200 text-yellow-800'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-xl">{alertCounts.critical > 0 ? '🚨' : '⚠️'}</span>
            <span className="font-semibold">
              {alertDocs.length} document{alertDocs.length > 1 ? 's' : ''} {alertDocs.length > 1 ? 'need' : 'needs'} attention
            </span>
          </div>
          <p className="text-sm mt-1">
            {alertCounts.critical > 0 && `${alertCounts.critical} critical (≤7 days) `}
            {alertCounts.urgent > 0 && `• ${alertCounts.urgent} urgent (8-14 days) `}
            {alertCounts.warning > 0 && `• ${alertCounts.warning} warning (15-30 days)`}
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { key: 'all' as AlertTab, label: 'All', count: alertCounts.all },
          { key: 'critical' as AlertTab, label: '🚨 Critical (≤7d)', count: alertCounts.critical },
          { key: 'urgent' as AlertTab, label: '⚡ Urgent (8-14d)', count: alertCounts.urgent },
          { key: 'warning' as AlertTab, label: '⚠️ Warning (15-30d)', count: alertCounts.warning },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t.key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {/* Alert List */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-400">
          <p className="text-lg">✅</p>
          <p className="mt-2">No alerts in this category. All documents are up to date!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map(doc => {
            const sub = subs.find(s => s.id === doc.subId);
            const days = daysUntilExpiration(doc.expirationDate);
            const window = getAlertWindow(days);
            const mailtoLink = sub?.email
              ? buildMailtoLink(sub.email, sub.companyName, doc.docType, doc.expirationDate, company.adminEmail)
              : '';
            const alertSent = sentAlerts.has(doc.id);

            return (
              <div
                key={doc.id}
                className={`rounded-lg border p-4 ${
                  window === 'critical'
                    ? 'bg-red-50 border-red-200'
                    : window === 'urgent'
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusColor(doc.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1 ${statusDot(doc.status)}`}></span>
                        {statusLabel(doc.status)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {window === 'critical' ? '🚨 CRITICAL' : window === 'urgent' ? '⚡ URGENT' : '⚠️ WARNING'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mt-2">{sub?.companyName || '—'}</h3>
                    <p className="text-sm text-gray-600 mt-0.5">
                      {DOC_TYPE_SHORT[doc.docType]} — expires {formatDate(doc.expirationDate)} ({formatDaysRemaining(days)})
                    </p>
                    {doc.notes && <p className="text-xs text-gray-500 mt-1">{doc.notes}</p>}
                  </div>
                  <div className="flex flex-col gap-2 ml-4 shrink-0">
                    {mailtoLink && (
                      <a
                        href={mailtoLink}
                        onClick={() => handleEmailSent(doc.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium text-center transition-colors ${
                          alertSent
                            ? 'bg-blue-100 text-blue-700 border border-blue-200'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {alertSent ? '✉️ Sent' : '📧 Send Reminder'}
                      </a>
                    )}
                    <button
                      onClick={() => handleMarkReceived(doc.id)}
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors text-center"
                    >
                      ✅ Mark Received
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Alert Schedule Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-2">Alert Schedule</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-md bg-yellow-50 border border-yellow-200">
            <p className="text-xs text-yellow-700 font-medium">30 Days</p>
            <p className="text-lg font-bold text-yellow-800">⚠️</p>
            <p className="text-xs text-yellow-600">Warning</p>
          </div>
          <div className="text-center p-3 rounded-md bg-amber-50 border border-amber-200">
            <p className="text-xs text-amber-700 font-medium">14 Days</p>
            <p className="text-lg font-bold text-amber-800">⚡</p>
            <p className="text-xs text-amber-600">Urgent</p>
          </div>
          <div className="text-center p-3 rounded-md bg-red-50 border border-red-200">
            <p className="text-xs text-red-700 font-medium">7 Days</p>
            <p className="text-lg font-bold text-red-800">🚨</p>
            <p className="text-xs text-red-600">Critical</p>
          </div>
        </div>
      </div>
    </div>
  );
}