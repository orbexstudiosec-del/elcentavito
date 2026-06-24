'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { adminApi } from '@/lib/api';
import { Transaction, User } from '@/types';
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

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<'users' | 'transactions'>('transactions');
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<(Transaction & { user?: User })[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (user && user.role !== 'admin') router.push('/');
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [u, t] = await Promise.all([adminApi.users(), adminApi.transactions()]);
      setUsers(u.data);
      setTransactions(t.data);
    } finally {
      setLoading(false);
    }
  };

  const action = async (fn: () => Promise<any>, successMsg: string) => {
    try {
      await fn();
      setMsg(successMsg);
      await loadData();
    } catch (e: any) {
      setMsg(e?.response?.data?.message || 'Error');
    }
    setTimeout(() => setMsg(''), 3000);
  };

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Panel de Administración</h1>
        {msg && <div className="bg-green-900/30 border border-green-700 text-green-400 text-sm px-4 py-2 rounded-xl">{msg}</div>}
      </div>

      <div className="flex gap-2">
        {(['transactions', 'users'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={clsx(
              'px-4 py-2 rounded-xl text-sm font-semibold transition-colors',
              tab === t ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-400 hover:text-white',
            )}
          >
            {t === 'transactions' ? '💳 Transacciones' : '👥 Usuarios'}
          </button>
        ))}
      </div>

      {tab === 'transactions' && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="text-left px-4 py-3">Usuario</th>
                <th className="text-left px-4 py-3">Tipo</th>
                <th className="text-right px-4 py-3">Monto</th>
                <th className="text-left px-4 py-3">Estado</th>
                <th className="text-left px-4 py-3">Info</th>
                <th className="text-left px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                  <td className="px-4 py-3 text-white">{(tx as any).user?.username ?? `#${tx.userId}`}</td>
                  <td className="px-4 py-3 text-slate-300">{typeLabel[tx.type]}</td>
                  <td className="px-4 py-3 text-right font-semibold text-yellow-400">
                    ${Number(tx.amount).toFixed(2)}
                  </td>
                  <td className={clsx('px-4 py-3', statusColor[tx.status])}>
                    {statusLabel[tx.status]}
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {tx.proofUrl && (
                      <a href={`${apiUrl}${tx.proofUrl}`} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">
                        Ver comprobante
                      </a>
                    )}
                    {tx.bankAccount && <span>Cuenta: {tx.bankAccount}</span>}
                    {tx.notes && <div>{tx.notes}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 flex-wrap">
                      {tx.type === 'deposit' && tx.status === 'pending' && (
                        <>
                          <button
                            onClick={() => action(() => adminApi.approveDeposit(tx.id), 'Depósito aprobado')}
                            className="bg-green-700 hover:bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg"
                          >
                            Aprobar
                          </button>
                          <button
                            onClick={() => action(() => adminApi.rejectTransaction(tx.id), 'Transacción rechazada')}
                            className="bg-red-800 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded-lg"
                          >
                            Rechazar
                          </button>
                        </>
                      )}
                      {tx.type === 'withdrawal' && tx.status === 'pending' && (
                        <>
                          <button
                            onClick={() => action(() => adminApi.completeWithdrawal(tx.id), 'Retiro completado')}
                            className="bg-blue-700 hover:bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg"
                          >
                            Marcar completado
                          </button>
                          <button
                            onClick={() => action(() => adminApi.rejectTransaction(tx.id), 'Retiro rechazado')}
                            className="bg-red-800 hover:bg-red-700 text-white text-xs px-3 py-1.5 rounded-lg"
                          >
                            Rechazar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {transactions.length === 0 && (
            <div className="text-center py-12 text-slate-400">Sin transacciones</div>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="text-left px-4 py-3">Usuario</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-right px-4 py-3">Saldo</th>
                <th className="text-left px-4 py-3">Rol</th>
                <th className="text-left px-4 py-3">Estado</th>
                <th className="text-left px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                  <td className="px-4 py-3 font-semibold text-white">{u.username}</td>
                  <td className="px-4 py-3 text-slate-400">{u.email}</td>
                  <td className="px-4 py-3 text-right text-yellow-400 font-semibold">
                    ${Number(u.coins).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={clsx('px-2 py-0.5 rounded-full text-xs', u.role === 'admin' ? 'bg-purple-900 text-purple-300' : 'bg-slate-700 text-slate-300')}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={clsx('text-xs', (u as any).isActive ? 'text-green-400' : 'text-red-400')}>
                      {(u as any).isActive ? 'Activo' : 'Bloqueado'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => action(() => adminApi.setUserActive(u.id, !(u as any).isActive), 'Usuario actualizado')}
                        className={clsx(
                          'text-xs px-3 py-1.5 rounded-lg text-white',
                          (u as any).isActive ? 'bg-red-800 hover:bg-red-700' : 'bg-green-700 hover:bg-green-600',
                        )}
                      >
                        {(u as any).isActive ? 'Bloquear' : 'Activar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
