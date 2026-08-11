import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Database, 
  User, 
  CheckCircle2, 
  LogOut, 
  Mail, 
  Lock, 
  UserPlus, 
  LogIn, 
  KeyRound, 
  AlertCircle, 
  Loader2 
} from 'lucide-react';
import { UserProfile } from '../types/habit';
import { 
  loginWithEmailPassword, 
  registerWithEmailPassword, 
  logoutUser, 
  resetPassword 
} from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile | null;
}

type AuthTab = 'login' | 'register' | 'profile' | 'reset';

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, user }) => {
  const [tab, setTab] = useState<AuthTab>(
    user && !user.isAnonymous ? 'profile' : 'login'
  );
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setSuccessMsg(null);
      if (user && !user.isAnonymous) {
        setTab('profile');
      } else {
        setTab('login');
      }
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const clearMessages = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!email || !password) {
      setErrorMsg('Por favor completa todos los campos.');
      return;
    }

    setLoading(true);
    try {
      await loginWithEmailPassword(email, password);
      setSuccessMsg('Sesión iniciada correctamente.');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!email || !password) {
      setErrorMsg('Por favor completa correo y contraseña.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      await registerWithEmailPassword(email, password, displayName);
      setSuccessMsg('¡Cuenta registrada con éxito!');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!email) {
      setErrorMsg('Ingresa tu correo electrónico para enviar el enlace.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email);
      setSuccessMsg('Se ha enviado un correo para restablecer tu contraseña. Revisa tu bandeja.');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al enviar enlace de recuperación.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    clearMessages();
    setLoading(true);
    try {
      await logoutUser();
      setSuccessMsg('Has cerrado sesión.');
      setTab('login');
    } catch (err: any) {
      setErrorMsg('Error al cerrar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-[#F8F5F2] border border-[#E0DBCF] rounded-3xl shadow-xl p-6 sm:p-7">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E0DBCF]">
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-[#8BA888]/15 text-[#8BA888] rounded-full border border-[#8BA888]/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold text-[#5A5A40]">
                Autenticación & Perfil
              </h3>
              <p className="text-[11px] text-[#8C8C7A]">
                Sincroniza tus hábitos con Firebase Cloud
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8C8C7A] hover:text-[#5A5A40] hover:bg-[#E9E4DB] rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center bg-[#E9E4DB] p-1 rounded-full border border-[#E0DBCF] my-4 text-xs font-semibold">
          <button
            onClick={() => { setTab('login'); clearMessages(); }}
            className={`flex-1 py-1.5 rounded-full transition-all flex items-center justify-center space-x-1.5 ${
              tab === 'login' ? 'bg-[#8BA888] text-white shadow-sm' : 'text-[#8C8C7A] hover:text-[#5A5A40]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Ingresar</span>
          </button>
          
          <button
            onClick={() => { setTab('register'); clearMessages(); }}
            className={`flex-1 py-1.5 rounded-full transition-all flex items-center justify-center space-x-1.5 ${
              tab === 'register' ? 'bg-[#8BA888] text-white shadow-sm' : 'text-[#8C8C7A] hover:text-[#5A5A40]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Registrarse</span>
          </button>

          <button
            onClick={() => { setTab('profile'); clearMessages(); }}
            className={`flex-1 py-1.5 rounded-full transition-all flex items-center justify-center space-x-1.5 ${
              tab === 'profile' ? 'bg-[#8BA888] text-white shadow-sm' : 'text-[#8C8C7A] hover:text-[#5A5A40]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Mi Estado</span>
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-700 text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#8BA888]/20 border border-[#8BA888]/30 text-[#5A5A40] text-xs flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#8BA888] mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* FORM: INICIAR SESIÓN */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-[#8C8C7A]" />
                <input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-[#E0DBCF] rounded-xl pl-9 pr-3 py-2 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-[#8C8C7A]" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-[#E0DBCF] rounded-xl pl-9 pr-3 py-2 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => { setTab('reset'); clearMessages(); }}
                className="text-[11px] text-[#8BA888] hover:underline font-medium"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A30] text-white py-2.5 rounded-full text-xs font-bold shadow-sm transition-all disabled:opacity-50 mt-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              <span>Iniciar Sesión</span>
            </button>
          </form>
        )}

        {/* FORM: REGISTRARSE */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Nombre Completo (Opcional)
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-[#8C8C7A]" />
                <input
                  type="text"
                  placeholder="Ej. Ana García"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-white border border-[#E0DBCF] rounded-xl pl-9 pr-3 py-2 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Correo Electrónico *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-[#8C8C7A]" />
                <input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-[#E0DBCF] rounded-xl pl-9 pr-3 py-2 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Contraseña *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-[#8C8C7A]" />
                <input
                  type="password"
                  required
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-[#E0DBCF] rounded-xl pl-9 pr-3 py-2 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 bg-[#8BA888] hover:bg-[#7A9777] text-white py-2.5 rounded-full text-xs font-bold shadow-sm transition-all disabled:opacity-50 mt-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              <span>Crear Cuenta con Correo</span>
            </button>
          </form>
        )}

        {/* FORM: RECUPERAR CONTRASEÑA */}
        {tab === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <p className="text-xs text-[#8C8C7A] mb-2">
              Ingresa el correo asociado a tu cuenta para enviarte un enlace de recuperación.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#5A5A40] mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-[#8C8C7A]" />
                <input
                  type="email"
                  required
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-[#E0DBCF] rounded-xl pl-9 pr-3 py-2 text-xs text-[#5A5A40] placeholder-[#8C8C7A] focus:outline-none focus:border-[#8BA888]"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setTab('login')}
                className="flex-1 py-2 rounded-full border border-[#E0DBCF] text-xs font-semibold text-[#8C8C7A] hover:bg-[#E9E4DB]"
              >
                Volver
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 flex items-center justify-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A30] text-white py-2 rounded-full text-xs font-bold shadow-sm disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                <span>Enviar Enlace</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB: PERFIL Y ESTADO */}
        {tab === 'profile' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-[#E0DBCF]">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-[#8BA888]/20 text-[#8BA888] font-bold flex items-center justify-center text-base border border-[#8BA888]/30 shrink-0">
                  {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || <User className="w-6 h-6" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-[#5A5A40] truncate">
                    {user?.isAnonymous 
                      ? 'Usuario Invitado (Sesión Anónima)' 
                      : user?.displayName || 'Usuario Registrado'}
                  </h4>
                  <p className="text-xs text-[#8C8C7A] truncate">
                    {user?.email || 'Sin correo vinculado'}
                  </p>
                  <p className="text-[10px] text-[#8C8C7A] font-mono truncate mt-0.5">
                    UID: {user?.uid || 'No conectado'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#5A5A40] bg-[#E9E4DB]/50 p-3.5 rounded-2xl border border-[#E0DBCF]">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-[#8BA888] shrink-0" />
                <span>Colecciones: <code className="font-bold text-[#5A5A40]">users</code>, <code className="font-bold text-[#5A5A40]">habits</code>, <code className="font-bold text-[#5A5A40]">logs</code></span>
              </div>
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-[#8BA888] shrink-0" />
                <span>Base de datos: Cloud Firestore activado</span>
              </div>
            </div>

            {user && !user.isAnonymous && (
              <button
                onClick={handleLogout}
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-700 border border-red-500/20 py-2.5 rounded-full text-xs font-bold transition-all disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                <span>Cerrar Sesión</span>
              </button>
            )}

            {user?.isAnonymous && (
              <div className="text-center pt-1">
                <p className="text-xs text-[#8C8C7A] mb-2">
                  Estás navegado como invitado. Registra tu correo para no perder tus hábitos.
                </p>
                <button
                  onClick={() => setTab('register')}
                  className="px-4 py-2 bg-[#8BA888] hover:bg-[#7A9777] text-white text-xs font-bold rounded-full shadow-sm"
                >
                  Crear Cuenta Ahora
                </button>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-4 mt-4 border-t border-[#E0DBCF] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#E9E4DB] hover:bg-[#E0DBCF] text-[#5A5A40] text-xs font-bold rounded-full transition-all"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

