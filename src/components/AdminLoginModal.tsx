import React from 'react';
import { Lock, X } from 'lucide-react';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  open,
  onClose,
  onLoginSuccess,
}) => {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === 'admin' && password === 'Rare@123') {
      setError('');
      setUsername('');
      setPassword('');
      onLoginSuccess();
    } else {
      setError('Invalid credentials. Please verify your admin username and password.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-title"
        className="relative z-10 w-full max-w-md bg-white border border-[#C59B27] rounded-md p-6 sm:p-7 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#9E7B23]" />
            <h2 id="admin-login-title" className="font-serif text-xl font-semibold text-[#141416]">
              Rare Cabinet Admin Suite
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login dialog"
            className="p-1 text-[#57534E] hover:text-[#141416] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded border border-[#991B1B]/30 bg-[#FEF2F2] text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-user" className="block text-xs font-semibold text-[#57534E] mb-1">
              Username
            </label>
            <input
              id="admin-user"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
            />
          </div>
          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#57534E] mb-1">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E5E0D5] rounded focus:outline-none focus:border-[#9E7B23]"
            />
          </div>
          <p className="text-[11px] text-[#78716C]">
            Default vault credentials: <span className="font-mono">admin</span> /{' '}
            <span className="font-mono">Rare@123</span>
          </p>
          <button
            type="submit"
            className="w-full py-3 bg-[#141416] hover:bg-[#6E0D25] text-[#E4C773] hover:text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors cursor-pointer"
          >
            Unlock Admin Suite
          </button>
        </form>
      </div>
    </div>
  );
};
