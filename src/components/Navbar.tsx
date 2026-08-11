import React from 'react';
import { 
  Flame, 
  BarChart3, 
  CalendarDays, 
  Plus, 
  Download, 
  User, 
  Wifi, 
  WifiOff, 
  Layers,
  LogOut
} from 'lucide-react';
import { UserProfile } from '../types/habit';
import { logoutUser } from '../lib/firebase';

interface NavbarProps {
  currentTab: 'daily' | 'stats' | 'manage';
  onSelectTab: (tab: 'daily' | 'stats' | 'manage') => void;
  onOpenAddModal: () => void;
  user: UserProfile | null;
  onOpenAuthModal: () => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  isOnline: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenAddModal,
  user,
  onOpenAuthModal,
  canInstallPwa,
  onInstallPwa,
  isOnline
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#F8F5F2]/90 backdrop-blur-md border-b border-[#E0DBCF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Realtime Badge */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#8BA888] rounded-full shadow-sm flex items-center justify-center text-white">
            <Flame className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-serif font-bold text-xl tracking-tight text-[#5A5A40] uppercase">
                Habit<span className="text-[#8BA888] font-sans">Pulse</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#E9E4DB] text-[#5A5A40] border border-[#E0DBCF]">
                PWA
              </span>
            </div>
            
            <div className="flex items-center space-x-1.5 text-[11px] text-[#8C8C7A]">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-[#8BA888] animate-pulse' : 'bg-[#D98C71]'}`} />
              <span>{isOnline ? 'Realtime Firestore' : 'Modo Offline (Caché)'}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center space-x-1 bg-[#E9E4DB]/70 p-1.5 rounded-full border border-[#E0DBCF]">
          <button
            onClick={() => onSelectTab('daily')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              currentTab === 'daily'
                ? 'bg-[#8BA888] text-white shadow-sm'
                : 'text-[#8C8C7A] hover:text-[#5A5A40] hover:bg-[#F8F5F2]/60'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Vista Diaria</span>
          </button>

          <button
            onClick={() => onSelectTab('stats')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              currentTab === 'stats'
                ? 'bg-[#8BA888] text-white shadow-sm'
                : 'text-[#8C8C7A] hover:text-[#5A5A40] hover:bg-[#F8F5F2]/60'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Estadísticas</span>
          </button>

          <button
            onClick={() => onSelectTab('manage')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              currentTab === 'manage'
                ? 'bg-[#8BA888] text-white shadow-sm'
                : 'text-[#8C8C7A] hover:text-[#5A5A40] hover:bg-[#F8F5F2]/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Gestionar</span>
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center space-x-2.5">
          {/* Add Habit Button */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center space-x-1.5 bg-[#5A5A40] hover:bg-[#4A4A30] text-white px-4 py-2 rounded-full text-xs font-semibold shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Nuevo Hábito</span>
          </button>

          {/* PWA Install Button */}
          {canInstallPwa && (
            <button
              onClick={onInstallPwa}
              className="flex items-center space-x-1.5 bg-[#E9E4DB] hover:bg-[#E0DBCF] text-[#5A5A40] border border-[#E0DBCF] px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              title="Instalar como App PWA"
            >
              <Download className="w-4 h-4 text-[#8BA888]" />
              <span className="hidden lg:inline">Instalar App</span>
            </button>
          )}

          {/* User Auth Profile Button & Logout */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={onOpenAuthModal}
              className="flex items-center space-x-2 bg-white hover:bg-[#E9E4DB] border border-[#E0DBCF] px-3 py-1.5 rounded-full text-xs font-medium text-[#5A5A40] transition-all shadow-sm"
              title="Ver perfil o gestionar sesión"
            >
              <div className="w-5 h-5 rounded-full bg-[#8BA888] text-white flex items-center justify-center font-bold text-[10px]">
                {user?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:inline max-w-[100px] truncate font-semibold">
                {user?.isAnonymous ? 'Invitado' : user?.displayName || user?.email || 'Usuario'}
              </span>
            </button>

            {user && !user.isAnonymous && (
              <button
                onClick={() => logoutUser()}
                className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-700 border border-red-500/20 rounded-full transition-all"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden flex justify-around items-center border-t border-[#E0DBCF] bg-[#F8F5F2] px-2 py-2">
        <button
          onClick={() => onSelectTab('daily')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-xs font-medium ${
            currentTab === 'daily' ? 'text-[#8BA888] font-bold' : 'text-[#8C8C7A]'
          }`}
        >
          <CalendarDays className="w-5 h-5 mb-0.5" />
          <span>Hoy</span>
        </button>

        <button
          onClick={() => onSelectTab('stats')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-xs font-medium ${
            currentTab === 'stats' ? 'text-[#8BA888] font-bold' : 'text-[#8C8C7A]'
          }`}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          <span>Stats</span>
        </button>

        <button
          onClick={() => onSelectTab('manage')}
          className={`flex flex-col items-center py-1 px-3 rounded-lg text-xs font-medium ${
            currentTab === 'manage' ? 'text-[#8BA888] font-bold' : 'text-[#8C8C7A]'
          }`}
        >
          <Layers className="w-5 h-5 mb-0.5" />
          <span>Hábitos</span>
        </button>
      </div>
    </header>
  );
};
