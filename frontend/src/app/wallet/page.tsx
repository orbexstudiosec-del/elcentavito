'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { walletApi } from '@/lib/api';
import { Transaction } from '@/types';
import clsx from 'clsx';

const typeLabel: Record<string, string> = {
  deposit: 'Depósito', withdrawal: 'Retiro', bet: 'Apuesta',
  win: 'Premio', penalty: 'Multa', refund: 'Reembolso',
};
const statusLabel: Record<string, string> = {
  pending: 'Pendiente', approved: 'Aprobado', rejected: 'Rechazado', completed: 'Completado',
};
const statusColor: Record<string, string> = {
  pending: 'text-yellow-400', approved: 'text-green-400',
  rejected: 'text-red-400', completed: 'text-blue-400',
};

export default function WalletPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [coins, setCoins] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [depositForm, setDepositForm] = useState({ amount: '', file: null as File | null });
  const [withdrawForm, setWithdrawForm] = useState({ amount: '', bankAccount: '' });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    walletApi.get().then((r) => {
      setCoins(r.data.coins);
      setTransactions(r.data.transactions);
    });
  }, [user]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositForm.file) return;
    setLoading(true); setMsg('');
    try {
      const form = new FormData();
      form.append('amount', depositForm.amount);
      form.append('proof', depositForm.file);
      await walletApi.deposit(form);
      setMsg('Solicitud de depósito enviada. El admin la revisará pronto.');
      const r = await walletApi.get();
      setTransactions(r.data.transactions);
    } catch (err: any) {
      setMsg(err?.response?.data?.message || 'Error al solicitar depósito');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setMsg('');
    try {
      await walletApi.withdraw({ amount: parseFloat(withdrawForm.amount), bankAccount: withdrawForm.bankAccount });
      setMsg('Solicitud de retiro enviada. El admin la procesará pronto.');
      const r = await walletApi.get();
      setCoins(r.data.coins);
      setTransactions(r.data.transactions);
    } catch (err: any) {
      setMsg(err?.response?.data?.message || 'Error al solicitar retiro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Balance */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-center">
        <p className="text-slate-400 text-sm mb-1">Saldo disponible</p>
        <p className="text-5xl font-bold text-yellow-400">${Number(coins).toFixed(2)}</p>
        <p className="text-slate-400 text-xs mt-1">monedas virtuales</p>
      </div>

      {/* Actions */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <div className="flex gap-2 mb-6">
          {(['deposit', 'withdraw'] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setMsg(''); }}
              className={clsx(
                'flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors',
                tab === t ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-400 hover:text-white',
              )}
            >
              {t === 'deposit' ? '📥 Depositar' : '📤 Retirar'}
            </button>
          ))}
        </div>

        {tab === 'deposit' && (
          <form onSubmit={handleDeposit} className="space-y-4">
            <p className="text-slate-400 text-sm">
              Realiza una transferencia bancaria y sube el comprobante. El admin aprobará tu depósito.
            </p>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Monto a depositar ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.10"
                value={depositForm.amount}
                onChange={(e) => setDepositForm({ ...depositForm, amount: e.target.value })}
                required
                placeholder="1.00"
                className="w-full bg-slate-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Comprobante de transferencia</label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setDepositForm({ ...depositForm, file: e.target.files?.[0] ?? null })}
                required
                className="w-full bg-slate-700 text-white rounded-xl px-4 py-3 text-sm outline-none file:mr-3 file:bg-slate-600 file:text-white file:border-0 file:rounded-lg file:px-3 file:py-1"
              />
            </div>
            {msg && <p className="text-sm text-green-400">{msg}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {loading ? 'Enviando...' : 'Solicitar depósito'}
            </button>
          </form>
        )}

        {tab === 'withdraw' && (
          <form onSubmit={handleWithdraw} className="space-y-4">
            <p className="text-slate-400 text-sm">
              Se aplica comisión del 10% sobre el monto retirado.
            </p>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Monto a retirar ($)</label>
              <input
                type="number"
                step="0.01"
                min="1"
                max={coins}
                value={withdrawForm.amount}
                onChange={(e) => setWithdrawForm({ ...withdrawForm, amount: e.target.value })}
                required
                placeholder="10.00"
                className="w-full bg-slate-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
              />
              {withdrawForm.amount && (
                <p className="text-xs text-slate-400 mt-1">
                  Recibirás: <span className="text-green-400">${(parseFloat(withdrawForm.amount || '0') * 0.9).toFixed(2)}</span>
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Número de cuenta bancaria</label>
              <input
                type="text"
                value={withdrawForm.bankAccount}
                onChange={(e) => setWithdrawForm({ ...withdrawForm, bankAccount: e.target.value })}
                required
                placeholder="0987654321"
                className="w-full bg-slate-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            {msg && <p className="text-sm text-green-400">{msg}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
            >
              {loading ? 'Enviando...' : 'Solicitar retiro'}
            </button>
          </form>
        )}
      </div>

      {/* Transaction history */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">Historial de transacciones</h2>
        {transactions.length === 0 ? (
          <p className="text-slate-400 text-sm">Sin transacciones aún</p>
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-3 border-b border-slate-700 last:border-0">
                <div>
                  <p className="text-sm font-medium text-white">{typeLabel[tx.type]}</p>
                  <p className="text-xs text-slate-400">{new Date(tx.createdAt).toLocaleDateString('es')}</p>
                  {tx.notes && <p className="text-xs text-slate-500">{tx.notes}</p>}
                </div>
                <div className="text-right">
                  <p className={clsx('font-semibold', ['win', 'deposit'].includes(tx.type) ? 'text-green-400' : 'text-red-400')}>
                    {['win', 'deposit'].includes(tx.type) ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                  </p>
                  <p className={clsx('text-xs', statusColor[tx.status])}>
                    {statusLabel[tx.status]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
