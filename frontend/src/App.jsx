import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AnimatedManual from './components/AnimatedManual';
import LoyaltyDashboard from './components/LoyaltyDashboard';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import { supabase, IS_SUPABASE_CONFIGURED, API_URL } from './lib/supabase';
import { DEMO_CUSTOMERS, BRAND_CONFIG } from './data/content';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);

  // Live Supabase states
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loyaltyCard, setLoyaltyCard] = useState(null);
  const [adminCustomers, setAdminCustomers] = useState([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  // Demo Mode state (active automatically when .env keys are not yet configured)
  const isDemoMode = !IS_SUPABASE_CONFIGURED;
  const [demoCustomers, setDemoCustomers] = useState(DEMO_CUSTOMERS);

  const activeUser = isDemoMode ? demoCustomers[0] : profile;
  const activeCard = isDemoMode ? demoCustomers[0]?.loyalty_cards?.[0] : loyaltyCard;

  const fetchUserData = useCallback(async (userId) => {
    if (!supabase || !userId) return;
    const { data: prof } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    const { data: card } = await supabase
      .from('loyalty_cards')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (prof) setProfile(prof);
    if (card) setLoyaltyCard(card);
  }, []);

  const fetchAdminCustomers = useCallback(async (accessToken) => {
    if (!accessToken) return;
    setLoadingAdmin(true);
    try {
      const res = await fetch(`${API_URL}/api/loyalty/customers`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAdminCustomers(data.customers || []);
      }
    } catch (err) {
      console.error('Error cargando clientes del backend:', err);
    } finally {
      setLoadingAdmin(false);
    }
  }, []);

  useEffect(() => {
    if (isDemoMode || !supabase) return;

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (s?.user) fetchUserData(s.user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setAuthModalOpen(true);
      }
      if (s?.user) {
        fetchUserData(s.user.id);
      } else {
        setProfile(null);
        setLoyaltyCard(null);
      }
    });

    return () => listener?.subscription?.unsubscribe();
  }, [isDemoMode, fetchUserData]);

  useEffect(() => {
    if (!isDemoMode && activeTab === 'admin' && session?.access_token && profile?.rol === 'admin') {
      fetchAdminCustomers(session.access_token);
    }
  }, [isDemoMode, activeTab, session, profile, fetchAdminCustomers]);

  const handleUpdatePet = async (updates) => {
    if (isDemoMode) {
      setDemoCustomers((prev) =>
        prev.map((c, idx) => (idx === 0 ? { ...c, ...updates } : c))
      );
      return;
    }
    if (!supabase || !profile) return;
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profile.id)
      .select()
      .single();
    if (error) throw error;
    if (data) setProfile(data);
  };

  const handleAddStamp = async (customerId) => {
    if (isDemoMode) {
      let premioDesbloqueado = false;
      setDemoCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== customerId) return c;
          const card = c.loyalty_cards[0];
          let nextStamps = card.sellos_actuales + 1;
          let nextRewards = card.premios_disponibles;
          if (nextStamps >= card.meta_sellos) {
            nextStamps = 0;
            nextRewards += 1;
            premioDesbloqueado = true;
          }
          return {
            ...c,
            loyalty_cards: [
              {
                ...card,
                sellos_actuales: nextStamps,
                premios_disponibles: nextRewards,
                total_compras: card.total_compras + 1,
                last_grass_renewal: new Date().toISOString(),
              },
            ],
          };
        })
      );
      return { ok: true, premioDesbloqueado };
    }

    try {
      const res = await fetch(`${API_URL}/api/loyalty/add-stamp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ userId: customerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await fetchAdminCustomers(session?.access_token);
      if (customerId === profile?.id) await fetchUserData(profile.id);
      return { ok: true, premioDesbloqueado: data.premioDesbloqueado };
    } catch (err) {
      alert(err.message || 'Error al sumar sello');
      return { ok: false };
    }
  };

  const handleRedeemReward = async (customerId) => {
    if (isDemoMode) {
      setDemoCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== customerId) return c;
          const card = c.loyalty_cards[0];
          if (card.premios_disponibles < 1) return c;
          return {
            ...c,
            loyalty_cards: [
              {
                ...card,
                premios_disponibles: card.premios_disponibles - 1,
                last_grass_renewal: new Date().toISOString(),
              },
            ],
          };
        })
      );
      return { ok: true };
    }

    try {
      const res = await fetch(`${API_URL}/api/loyalty/redeem`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({ userId: customerId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await fetchAdminCustomers(session?.access_token);
      if (customerId === profile?.id) await fetchUserData(profile.id);
      return { ok: true };
    } catch (err) {
      alert(err.message || 'Error al canjear premio');
      return { ok: false };
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setActiveTab('landing');
  };

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        user={activeUser}
        isDemoMode={isDemoMode}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activeTab === 'landing' && <LandingPage onNavigate={handleNavigate} />}
        {activeTab === 'manual' && <AnimatedManual />}
        {activeTab === 'loyalty' && (
          <LoyaltyDashboard
            user={activeUser}
            card={activeCard}
            isDemoMode={isDemoMode}
            onUpdatePet={handleUpdatePet}
            onSimulateDemoStamp={() => handleAddStamp(demoCustomers[0].id)}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}
        {activeTab === 'admin' && (
          <AdminPanel
            customers={isDemoMode ? demoCustomers : adminCustomers}
            isDemoMode={isDemoMode}
            onAddStamp={handleAddStamp}
            onRedeemReward={handleRedeemReward}
            onRefresh={() => fetchAdminCustomers(session?.access_token)}
            loading={loadingAdmin}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-stone-200 bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 flex items-center justify-between text-xs text-stone-500">
          <span>© {new Date().getFullYear()} {BRAND_CONFIG.name} · Baños ecológicos de pasto natural</span>
          <span>Hecho con amor por los perritos 🐾🌱</span>
        </div>
      </footer>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={recoveryMode ? 'reset' : 'login'}
        onClose={() => {
          setAuthModalOpen(false);
          setRecoveryMode(false);
        }}
        onAuthSuccess={() => session?.user && fetchUserData(session.user.id)}
        onRecoveryComplete={() => {
          setRecoveryMode(false);
          setActiveTab('loyalty');
        }}
      />
    </div>
  );
}
