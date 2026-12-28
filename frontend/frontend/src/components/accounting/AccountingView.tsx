import React, { useEffect, useState } from 'react';
import { Wallet, BookOpen, Scale, Calendar, Plus, CheckCircle2, RotateCcw, Lock, Unlock, Trash2, X } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import ConfirmDialog from '../common/ConfirmDialog';
import {
  JournalEntryRecord,
  LedgerRow,
  TrialBalanceRow,
  useAccountsQuery,
  useBankBookQuery,
  useCashBookQuery,
  useCloseFinancialYearMutation,
  useCreateAccountMutation,
  useCreateJournalMutation,
  useFinancialYearsQuery,
  useJournalEntriesQuery,
  useLedgerQuery,
  usePostJournalMutation,
  useReverseJournalMutation,
  useTogglePeriodLockMutation,
  useTrialBalanceQuery,
} from '../../api/useStep10Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

type AccTab = 'journals' | 'coa' | 'ledger' | 'cash_bank' | 'trial_balance' | 'financial_years';

export default function AccountingView() {
  const { theme, can, addToast } = useAuthStore();
  const [tab, setTab] = useState<AccTab>('journals');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [jePage, setJePage] = useState(1);
  const [selectedJournal, setSelectedJournal] = useState<JournalEntryRecord | null>(null);
  const [reverseTarget, setReverseTarget] = useState<JournalEntryRecord | null>(null);
  const [reverseReason, setReverseReason] = useState('Correction entry');
  const [lockTarget, setLockTarget] = useState<{ id: string; name: string; lock: boolean } | null>(null);
  const [closeFyTarget, setCloseFyTarget] = useState<{ id: string; code: string } | null>(null);

  // Add Account form state
  const [accCode, setAccCode] = useState('');
  const [accName, setAccName] = useState('');
  const [accParent, setAccParent] = useState('');
  const [accType, setAccType] = useState<'asset' | 'liability' | 'equity' | 'income' | 'expense'>('expense');
  const [accBal, setAccBal] = useState<'debit' | 'credit'>('debit');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (reverseTarget) setReverseTarget(null);
        else if (selectedJournal) setSelectedJournal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reverseTarget, selectedJournal]);

  // Journal form state
  const [vType, setVType] = useState('journal');
  const [vDate, setVDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [narration, setNarration] = useState('');
  const [lines, setLines] = useState([
    { account_id: '', debit: '1000.00', credit: '0.00' },
    { account_id: '', debit: '0.00', credit: '1000.00' },
  ]);

  const { data: accRes } = useAccountsQuery();
  const { data: fyRes } = useFinancialYearsQuery();
  const { data: jeRes, isLoading: loadingJe } = useJournalEntriesQuery(jePage);
  const { data: ledgerRes } = useLedgerQuery(selectedAccountId || undefined);
  const { data: tbRes } = useTrialBalanceQuery();
  const { data: cashRes } = useCashBookQuery();
  const { data: bankRes } = useBankBookQuery();

  const createAccMut = useCreateAccountMutation();
  const createJeMut = useCreateJournalMutation();
  const postJeMut = usePostJournalMutation();
  const reverseJeMut = useReverseJournalMutation();
  const lockMut = useTogglePeriodLockMutation();
  const closeFyMut = useCloseFinancialYearMutation();

  const accounts = accRes?.data || [];
  const fys = fyRes?.data || [];
  const journals = jeRes?.data || [];
  const tb = tbRes?.data;

  const totalDebit = lines.reduce((s, l) => s + Number(l.debit || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + Number(l.credit || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.005 && totalDebit > 0;

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const borderCls = isDark ? 'border-slate-800' : 'border-slate-200';
  const subCardBg = isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  const journalColumns: ColumnDef<JournalEntryRecord>[] = [
    {
      key: 'voucher_no',
      label: 'Voucher No',
      render: (j) => (
        <button
          type="button"
          onClick={() => setSelectedJournal(j)}
          className="font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
        >
          {j.voucher_no || 'DRAFT'}
        </button>
      ),
    },
    { key: 'voucher_type', label: 'Type', render: (j) => <span className="capitalize">{j.voucher_type}</span> },
    { key: 'voucher_date', label: 'Date', render: (j) => <span className="font-mono whitespace-nowrap">{formatDate(j.voucher_date)}</span> },
    { key: 'narration', label: 'Narration', render: (j) => <span>{j.narration}</span> },
    { key: 'status', label: 'Status', render: (j) => <StatusBadge status={j.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (j) => (
        <div className="flex justify-end gap-1.5">
          {j.status === 'draft' && can('invoices', 'post') && (
            <button
              type="button"
              disabled={postJeMut.isPending}
              onClick={async () => {
                try {
                  await postJeMut.mutateAsync(j.id);
                  addToast('Journal posted.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Post failed', 'error');
                }
              }}
              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="h-3 w-3" /> Post
            </button>
          )}
          {j.status === 'posted' && can('invoices', 'post') && (
            <button
              type="button"
              onClick={() => setReverseTarget(j)}
              className="px-2.5 py-1 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reverse
            </button>
          )}
        </div>
      ),
    },
  ];

  const ledgerColumns: ColumnDef<LedgerRow>[] = [
    { key: 'voucher_date', label: 'Date', render: (r) => <span className="font-mono whitespace-nowrap">{formatDate(r.voucher_date)}</span> },
    { key: 'voucher_no', label: 'Voucher', render: (r) => <span className="font-mono text-blue-600 dark:text-blue-400 whitespace-nowrap">{r.voucher_no}</span> },
    { key: 'account', label: 'Account', render: (r) => <span>{r.account_code} · {r.account_name}</span> },
    { key: 'party_name', label: 'Party', render: (r) => <span className="text-xs">{r.party_name || '—'}</span> },
    { key: 'narration', label: 'Narration' },
    { key: 'debit', label: 'Debit', render: (r) => <MoneyText value={r.debit} /> },
    { key: 'credit', label: 'Credit', render: (r) => <MoneyText value={r.credit} /> },
  ];

  const tbColumns: ColumnDef<TrialBalanceRow>[] = [
    { key: 'account_code', label: 'Code', render: (r) => <span className="font-mono font-semibold">{r.account_code}</span> },
    { key: 'account_name', label: 'Account Name' },
    { key: 'account_type', label: 'Type', render: (r) => <span className="capitalize">{r.account_type}</span> },
    { key: 'debit', label: 'Debit (INR)', render: (r) => <MoneyText value={r.debit} /> },
    { key: 'credit', label: 'Credit (INR)', render: (r) => <MoneyText value={r.credit} /> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
          <Wallet className="h-6 w-6 text-blue-500" />
          Accounting Core
        </h1>
        <p className="text-xs text-slate-400 mt-1">SCR-145, ACC-001..004 · Chart of Accounts, immutable Journals, Books, Trial Balance & Period Locks.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'journals', label: 'ACC-002 Journals', icon: BookOpen },
            { id: 'coa', label: 'ACC-001 Chart of Accounts', icon: Wallet },
            { id: 'ledger', label: 'ACC-003 Ledger', icon: BookOpen },
            { id: 'cash_bank', label: 'Cash & Bank Books', icon: Wallet },
            { id: 'trial_balance', label: 'ACC-004 Trial Balance', icon: Scale },
            { id: 'financial_years', label: 'SCR-145 Financial Years', icon: Calendar },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer ${
                tab === t.id ? 'bg-blue-600 border-blue-500 text-white' : `${cardBg} text-slate-600 dark:text-slate-400`
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'journals' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!isBalanced) {
                addToast('Journal must be balanced (Total Debit = Total Credit) before saving.', 'error');
                return;
              }
              try {
                await createJeMut.mutateAsync({ voucher_type: vType, voucher_date: vDate, narration, lines });
                setNarration('');
                addToast('Draft journal entry created.', 'success');
              } catch (err: unknown) {
                addToast(err instanceof Error ? err.message : 'Failed to create journal', 'error');
              }
            }}
            className={`rounded-2xl border p-4 space-y-3 text-xs ${cardBg}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-sm font-display">New Journal Voucher</span>
              <span className={`font-mono px-2.5 py-1 rounded-lg font-semibold ${isBalanced ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'}`}>
                Dr <MoneyText value={totalDebit} /> = Cr <MoneyText value={totalCredit} />
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select value={vType} onChange={(e) => setVType(e.target.value)} className={`px-3 py-1.5 rounded-xl border ${inputBg}`}>
                <option value="journal">Journal</option>
                <option value="receipt">Receipt</option>
                <option value="payment">Payment</option>
                <option value="contra">Contra</option>
              </select>
              <input type="date" required value={vDate} onChange={(e) => setVDate(e.target.value)} className={`px-3 py-1.5 rounded-xl border ${inputBg}`} />
              <input required placeholder="Narration *" value={narration} onChange={(e) => setNarration(e.target.value)} className={`px-3 py-1.5 rounded-xl border ${inputBg}`} />
            </div>
            {lines.map((l, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <select required value={l.account_id} onChange={(e) => { const c = [...lines]; c[idx] = { ...c[idx], account_id: e.target.value }; setLines(c); }} className={`col-span-5 px-2.5 py-1.5 rounded-lg border ${inputBg}`}>
                  <option value="">Select Account</option>
                  {accounts.map((a) => <option key={a.id} value={a.id}>{a.account_code} — {a.name}</option>)}
                </select>
                <input type="number" step="0.01" min="0" value={l.debit} onChange={(e) => { const c = [...lines]; c[idx] = { ...c[idx], debit: e.target.value }; setLines(c); }} placeholder="Debit" className={`col-span-3 px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                <input type="number" step="0.01" min="0" value={l.credit} onChange={(e) => { const c = [...lines]; c[idx] = { ...c[idx], credit: e.target.value }; setLines(c); }} placeholder="Credit" className={`col-span-3 px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                <div className="col-span-1 flex justify-end">
                  {lines.length > 2 && (
                    <button
                      type="button"
                      title="Remove Line"
                      onClick={() => setLines(lines.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div className="flex justify-between items-center pt-1">
              <button type="button" onClick={() => setLines([...lines, { account_id: '', debit: '0.00', credit: '0.00' }])} className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer">
                <Plus className="h-3 w-3 inline" /> Add Line
              </button>
              <button type="submit" disabled={createJeMut.isPending || !isBalanced} className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">
                Save Draft
              </button>
            </div>
          </form>

          <DataTable
            columns={journalColumns}
            data={journals}
            isLoading={loadingJe}
            currentPage={jeRes?.meta?.current_page || 1}
            totalPages={jeRes?.meta?.last_page || 1}
            totalRecords={jeRes?.meta?.total ?? journals.length}
            onPageChange={setJePage}
            theme={theme}
          />
        </div>
      )}

      {tab === 'coa' && (
        <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardBg}`}>
          <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-semibold">
            Provisional Chart of Accounts — Awaiting CA Approval
          </div>
          {can('invoices', 'create') && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createAccMut.mutateAsync({
                    account_code: accCode.trim(),
                    name: accName.trim(),
                    parent_id: accParent || null,
                    account_type: accType,
                    normal_balance: accBal,
                  });
                  setAccCode('');
                  setAccName('');
                  addToast('Account added to Chart of Accounts.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Failed to create account', 'error');
                }
              }}
              className={`grid grid-cols-2 sm:grid-cols-6 gap-2 p-3 rounded-xl border ${subCardBg}`}
            >
              <input required placeholder="Code (e.g. 5400)" value={accCode} onChange={(e) => setAccCode(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`} />
              <input required placeholder="Account Name *" value={accName} onChange={(e) => setAccName(e.target.value)} className={`sm:col-span-2 px-2.5 py-1.5 rounded-lg border ${inputBg}`} />
              <select value={accParent} onChange={(e) => setAccParent(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border ${inputBg}`}>
                <option value="">Root Account</option>
                {accounts.filter((a) => !a.parent_id).map((a) => (
                  <option key={a.id} value={a.id}>{a.account_code} — {a.name}</option>
                ))}
              </select>
              <select value={accType} onChange={(e) => setAccType(e.target.value as 'asset' | 'liability' | 'equity' | 'income' | 'expense')} className={`px-2.5 py-1.5 rounded-lg border ${inputBg}`}>
                <option value="asset">Asset</option>
                <option value="liability">Liability</option>
                <option value="equity">Equity</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <div className="flex gap-1">
                <select value={accBal} onChange={(e) => setAccBal(e.target.value as 'debit' | 'credit')} className={`w-full px-2 py-1.5 rounded-lg border ${inputBg}`}>
                  <option value="debit">Dr</option>
                  <option value="credit">Cr</option>
                </select>
                <button type="submit" disabled={createAccMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer shrink-0">
                  Add
                </button>
              </div>
            </form>
          )}
          {accounts.map((a) => (
            <div key={a.id} className={`p-2.5 rounded-xl border flex items-center justify-between ${borderCls} ${a.parent_id ? 'ml-6' : 'font-bold'}`}>
              <span><span className="font-mono text-blue-600 dark:text-blue-400 mr-2">{a.account_code}</span>{a.name}</span>
              <span className="capitalize text-slate-500 dark:text-slate-400">{a.account_type} · {a.normal_balance}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'ledger' && (
        <div className="space-y-3">
          <select value={selectedAccountId} onChange={(e) => setSelectedAccountId(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
            <option value="">All Accounts</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.account_code} — {a.name}</option>)}
          </select>
          <DataTable columns={ledgerColumns} data={ledgerRes?.data || []} totalRecords={(ledgerRes?.data || []).length} theme={theme} />
        </div>
      )}

      {tab === 'cash_bank' && (
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Cash Book (1100)</h3>
          <DataTable columns={ledgerColumns} data={cashRes?.data || []} totalRecords={(cashRes?.data || []).length} theme={theme} />
          <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Bank Book (1200)</h3>
          <DataTable columns={ledgerColumns} data={bankRes?.data || []} totalRecords={(bankRes?.data || []).length} theme={theme} />
        </div>
      )}

      {tab === 'trial_balance' && (
        <div className="space-y-3">
          <div className={`p-3 rounded-xl border flex justify-between text-xs ${cardBg}`}>
            <span>Total Debit: <MoneyText value={tb?.total_debit} className="font-bold" /></span>
            <span>Total Credit: <MoneyText value={tb?.total_credit} className="font-bold" /></span>
            <StatusBadge status={tb?.is_balanced ? 'healthy' : 'degraded'} />
          </div>
          <DataTable columns={tbColumns} data={(tb?.rows || []).map((r) => ({ ...r, id: r.account_id }))} totalRecords={(tb?.rows || []).length} theme={theme} />
        </div>
      )}

      {tab === 'financial_years' && (
        <div className="space-y-4">
          {fys.map((fy) => (
            <div key={fy.id} className={`rounded-2xl border p-5 space-y-3 text-xs ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-base font-bold font-display">FY {fy.code}</span>
                  <span className="ml-3 font-mono text-slate-500 dark:text-slate-400">{formatDate(fy.start_date)} → {formatDate(fy.end_date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={fy.status} />
                  {fy.status === 'open' && can('invoices', 'approve') && (
                    <button
                      type="button"
                      onClick={() => setCloseFyTarget({ id: fy.id, code: fy.code })}
                      className="px-3 py-1 rounded-lg bg-rose-600/15 text-rose-700 dark:text-rose-400 font-semibold text-[11px] cursor-pointer"
                    >
                      Close Financial Year
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {fy.periods.map((p) => (
                  <div key={p.id} className={`p-2.5 rounded-xl border flex items-center justify-between ${borderCls}`}>
                    <span>{p.name}</span>
                    <button
                      type="button"
                      aria-label={`${p.is_locked ? 'Unlock' : 'Lock'} period ${p.name}`}
                      title={`${p.is_locked ? 'Unlock' : 'Lock'} ${p.name}`}
                      onClick={() => setLockTarget({ id: p.id, name: p.name, lock: !p.is_locked })}
                      className={`p-1 rounded cursor-pointer ${p.is_locked ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}
                    >
                      {p.is_locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Journal Detail Modal */}
      {selectedJournal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setSelectedJournal(null)}>
          <div className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-start justify-between pb-3 border-b ${borderCls}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold font-display">{selectedJournal.voucher_no || 'DRAFT VOUCHER'}</h3>
                  <StatusBadge status={selectedJournal.status} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 capitalize">
                  {selectedJournal.voucher_type} · {formatDate(selectedJournal.voucher_date)}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedJournal(null)} className="p-1 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <div className="text-xs space-y-2">
              <div><span className="text-slate-500 dark:text-slate-400">Narration:</span> {selectedJournal.narration}</div>
              <div className={`rounded-xl border overflow-hidden ${borderCls}`}>
                <table className="w-full text-left text-xs">
                  <thead className={subCardBg}>
                    <tr>
                      <th className="px-3 py-2">Account</th>
                      <th className="px-3 py-2 text-right">Debit</th>
                      <th className="px-3 py-2 text-right">Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {(selectedJournal.lines || []).map((line, i) => (
                      <tr key={line.id || i}>
                        <td className="px-3 py-2">{line.account ? `${line.account.account_code} — ${line.account.name}` : line.account_id}</td>
                        <td className="px-3 py-2 text-right font-mono"><MoneyText value={line.debit} /></td>
                        <td className="px-3 py-2 text-right font-mono"><MoneyText value={line.credit} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reverse Modal */}
      {reverseTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setReverseTarget(null)}>
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold font-display">Reverse {reverseTarget.voucher_no}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await reverseJeMut.mutateAsync({ id: reverseTarget.id, reason: reverseReason });
                  setReverseTarget(null);
                  addToast('Reversing journal posted.', 'info');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Reversal failed', 'error');
                }
              }}
              className="mt-4 space-y-3 text-xs"
            >
              <input required minLength={3} value={reverseReason} onChange={(e) => setReverseReason(e.target.value)} placeholder="Reversal reason *" className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setReverseTarget(null)} className="px-3 py-1.5 text-slate-500 dark:text-slate-400 cursor-pointer">Cancel</button>
                <button type="submit" disabled={reverseJeMut.isPending} className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Post Reversal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(lockTarget)}
        title={lockTarget?.lock ? 'Lock Accounting Period' : 'Unlock Accounting Period'}
        message={`Confirm ${lockTarget?.lock ? 'locking' : 'unlocking'} period ${lockTarget?.name}?`}
        confirmLabel={lockTarget?.lock ? 'Lock' : 'Unlock'}
        onConfirm={async () => {
          if (lockTarget) {
            try {
              await lockMut.mutateAsync({ id: lockTarget.id, lock: lockTarget.lock });
              setLockTarget(null);
              addToast('Period updated.', 'success');
            } catch (err: unknown) {
              addToast(err instanceof Error ? err.message : 'Period update failed', 'error');
            }
          }
        }}
        onCancel={() => setLockTarget(null)}
        theme={theme}
      />

      <ConfirmDialog
        isOpen={Boolean(closeFyTarget)}
        title="Close Financial Year"
        message={`Confirm closing FY ${closeFyTarget?.code}? This will lock all periods in the financial year.`}
        confirmLabel="Close Year"
        onConfirm={async () => {
          if (closeFyTarget) {
            try {
              await closeFyMut.mutateAsync(closeFyTarget.id);
              setCloseFyTarget(null);
              addToast('Financial year closed.', 'success');
            } catch (err: unknown) {
              addToast(err instanceof Error ? err.message : 'Failed to close financial year', 'error');
            }
          }
        }}
        onCancel={() => setCloseFyTarget(null)}
        theme={theme}
      />
    </div>
  );
}
