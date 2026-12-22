import React from 'react';
import { Home, BookOpen, Award, ShieldCheck, LogIn, LogOut, Sparkles } from 'lucide-react';
import { BRAND_CONFIG } from '../data/content';

export default function Navbar({
  activeTab,
  setActiveTab,
  user,
  isDemoMode,
  onOpenAuth,
  onLogout,
}) {
  const isAdmin = isDemoMode || user?.rol === 'admin';

  const navItems = [
    { id: 'landing', label: 'Inicio', icon: Home },
    { id: 'manual', label: 'Manual', icon: BookOpen },
    { id: 'loyalty', label: 'Mi Tarjeta', icon: Award },
    ...(isAdmin ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-stone-200/80 glass-card">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-10 h-10 rounded-2xl eco-gradient flex items-center justify-center text-white text-xl shadow-md shadow-eco-600/20 group-hover:scale-105 transition-transform">
              🐾
            </div>
            <div className="text-left">
              <div className="font-extrabold text-lg leading-tight text-stone-900 tracking-tight">
                {BRAND_CONFIG.name}
              </div>
              <div className="text-[11px] font-medium text-eco-700 leading-none">
                Baños Ecológicos
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1 bg-stone-100/90 p-1 rounded-2xl border border-stone-200/70">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-eco-700 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {isDemoMode && (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                <Sparkles className="w-3 h-3" /> Modo Demo
              </span>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('loyalty')}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-eco-50 border border-eco-200 hover:bg-eco-100 transition-colors"
                >
                  {user.pet_photo_url ? (
                    <img
                      src={user.pet_photo_url}
                      alt={user.pet_name || 'Perrito'}
                      className="w-7 h-7 rounded-full object-cover border border-white shadow-sm"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-base">
                      {user.pet_avatar || '🐶'}
                    </span>
                  )}
                  <span className="text-xs font-bold text-eco-900 max-w-[90px] truncate">
                    {user.pet_name || user.nombre}
                  </span>
                </button>
                {!isDemoMode && (
                  <button
                    onClick={onLogout}
                    title="Cerrar sesión"
                    className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl eco-gradient text-white text-sm font-semibold shadow-sm hover:opacity-95 transition-opacity"
              >
                <LogIn className="w-4 h-4" />
                Entrar
              </button>
            )}
          </div>
        </div>
      </header>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 pb-safe">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors ${
                  isActive ? 'text-eco-600' : 'text-stone-400'
                }`}
              >
                <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-eco-50 scale-105' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
