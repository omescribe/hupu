import React, { useState } from 'react';
import { Download, Smartphone, X, CheckCircle2 } from 'lucide-react';

interface PwaInstallBannerProps {
  onInstall: () => void;
  canInstall: boolean;
}

export const PwaInstallBanner: React.FC<PwaInstallBannerProps> = ({ onInstall, canInstall }) => {
  const [dismissed, setDismissed] = useState(false);

  if (!canInstall || dismissed) return null;

  return (
    <div className="bg-white border border-[#E0DBCF] rounded-2xl p-4 sm:p-5 shadow-sm mb-6 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        <div className="flex items-start space-x-3.5">
          <div className="p-3 bg-[#8BA888]/15 text-[#8BA888] rounded-2xl border border-[#8BA888]/30 shrink-0">
            <Smartphone className="w-6 h-6" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h4 className="text-sm sm:text-base font-serif font-bold text-[#5A5A40]">
                ¡Instala HabitPulse en tu pantalla de inicio!
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E9E4DB] text-[#5A5A40] border border-[#E0DBCF]">
                PWA
              </span>
            </div>
            <p className="text-xs text-[#8C8C7A] mt-0.5">
              Acceso rápido sin descargas de app store, funciona offline y sincroniza con tu base de datos Firestore.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={onInstall}
            className="flex items-center space-x-2 bg-[#5A5A40] hover:bg-[#4A4A30] text-white px-4 py-2 rounded-full text-xs font-bold shadow-sm transition-all hover:scale-[1.02]"
          >
            <Download className="w-4 h-4" />
            <span>Instalar App PWA</span>
          </button>

          <button
            onClick={() => setDismissed(true)}
            className="p-2 text-[#8C8C7A] hover:text-[#5A5A40] rounded-full hover:bg-[#E9E4DB] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
