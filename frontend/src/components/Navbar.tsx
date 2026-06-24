'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { connectSocket } from '@/lib/socket';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700 px-4 py-3 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <span className="text-2xl">🪙</span>
        <span className="text-xl font-bold text-green-400">El Centavito</span>
      </Link>

      {user ? (
        <div className="flex items-center gap-4">
          <Link href="/wallet" className="flex items-center gap-1 text-yellow-400 font-semibold hover:text-yellow-300">
            <span>💰</span>
            <span>${Number(user.coins).toFixed(2)}</span>
          </Link>
          <span className="text-slate-400 text-sm hidden sm:block">
            {user.username}
          </span>
          {user.role === 'admin' && (
            <Link href="/admin" className="text-purple-400 text-sm hover:text-purple-300">
              Admin
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="bg-slate-700 hover:bg-slate-600 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
          >
            Salir
          </button>
        </div>
      ) : (
        <div className="flex gap-3">
          <Link href="/login" className="text-slate-300 hover:text-white text-sm">
            Ingresar
          </Link>
          <Link
            href="/register"
            className="bg-green-600 hover:bg-green-500 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
          >
            Registrarse
          </Link>
        </div>
      )}
    </nav>
  );
}
