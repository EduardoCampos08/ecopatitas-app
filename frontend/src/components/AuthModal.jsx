import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Phone, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = 'login',
  onRecoveryComplete,
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot' | 'reset' | 'reset_done'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [petName, setPetName] = useState('');
  const [petSize, setPetSize] = useState('mediano');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode || 'login');
      setError('');
      setInfoMsg('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPassword(false);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfoMsg('');
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) {
      setError('Conecta tus llaves de Supabase en el archivo .env para usar cuentas reales.');
      return;
    }

    setLoading(true);
    setError('');
    setInfoMsg('');

    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
        onAuthSuccess?.();
        onClose();
      } else if (mode === 'register') {
        const { data, error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              nombre: nombre.trim(),
              telefono: telefono.trim(),
              pet_name: petName.trim() || 'Mi Perrito',
              pet_size: petSize,
            },
          },
        });
        if (err) throw err;
        if (data?.session) {
          onAuthSuccess?.();
          onClose();
        } else {
          setInfoMsg('¡Cuenta creada! Revisa tu correo para confirmar y luego inicia sesión.');
          setMode('login');
        }
      } else if (mode === 'forgot') {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin,
        });
        if (err) throw err;
        setInfoMsg(
          '¡Listo! Si ese correo tiene cuenta, te enviamos un enlace para cambiar tu contraseña. Revisa también tu carpeta de spam.'
        );
      } else if (mode === 'reset') {
        if (newPassword.length < 6) {
          setError('La nueva contraseña debe tener al menos 6 caracteres.');
          setLoading(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          setError('Las contraseñas no coinciden. Revísalas e intenta de nuevo.');
          setLoading(false);
          return;
        }
        const { error: err } = await supabase.auth.updateUser({ password: newPassword });
        if (err) throw err;

        // Limpia los parámetros temporales de recuperación en la barra de direcciones
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        setNewPassword('');
        setConfirmPassword('');
        setMode('reset_done');
        onAuthSuccess?.();
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error al autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const titleByMode = {
    login: 'Bienvenido de vuelta',
    register: 'Crea tu Tarjeta Digital',
    forgot: 'Recupera tu contraseña',
    reset: 'Crea tu nueva contraseña',
    reset_done: '¡Contraseña actualizada!',
  };

  const subtitleByMode = {
    login: 'Accede a tus huellitas y al medidor de tu perrito',
    register: 'Registra a tu perrito y empieza a acumular sellos',
    forgot: 'Te enviaremos un enlace seguro a tu correo',
    reset: 'Elige una contraseña nueva (mínimo 6 caracteres)',
    reset_done: 'Ya puedes seguir usando tu tarjeta digital sin problemas',
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-4 right-4 p-2 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="text-3xl mb-1 flex justify-center">
            {mode === 'reset_done' ? (
              <CheckCircle2 className="w-10 h-10 text-eco-600" />
            ) : (
              '🐾'
            )}
          </div>
          <h2 className="text-2xl font-extrabold text-stone-900">{titleByMode[mode]}</h2>
          <p className="text-xs text-stone-500 mt-1">{subtitleByMode[mode]}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3 rounded-xl bg-eco-50 border border-eco-200 text-eco-800 text-xs font-semibold">
            {infoMsg}
          </div>
        )}

        {mode === 'reset_done' ? (
          <button
            type="button"
            onClick={() => {
              onRecoveryComplete?.();
              onClose();
            }}
            className="w-full py-3 rounded-xl eco-gradient text-white font-bold text-sm shadow-md"
          >
            Ir a mi tarjeta
          </button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">Tu nombre</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Sofía"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">WhatsApp</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        placeholder="55 1234 5678"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">Nombre del perrito</label>
                    <input
                      type="text"
                      required
                      value={petName}
                      onChange={(e) => setPetName(e.target.value)}
                      placeholder="Toby"
                      className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-600 mb-1">Tamaño</label>
                    <select
                      value={petSize}
                      onChange={(e) => setPetSize(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-eco-500"
                    >
                      <option value="chico">Chico</option>
                      <option value="mediano">Mediano</option>
                      <option value="grande">Grande</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">Correo electrónico</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                  />
                </div>
              </div>
            )}

            {(mode === 'login' || mode === 'register') && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-stone-600">Contraseña</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-eco-700 hover:underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'reset' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">Nueva contraseña</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-600 mb-1">Confirmar contraseña</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repite la nueva contraseña"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-eco-500"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl eco-gradient text-white font-bold text-sm shadow-md disabled:opacity-60"
            >
              {loading
                ? 'Procesando...'
                : mode === 'login'
                ? 'Iniciar Sesión'
                : mode === 'register'
                ? 'Registrarme'
                : mode === 'forgot'
                ? 'Enviar enlace de recuperación'
                : 'Guardar nueva contraseña'}
            </button>
          </form>
        )}

        {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
          <div className="mt-5 text-center text-xs text-stone-600">
            {mode === 'login' && (
              <>
                ¿Primera vez aquí?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold text-eco-700 hover:underline"
                >
                  Crear tarjeta gratis
                </button>
              </>
            )}
            {mode === 'register' && (
              <>
                ¿Ya tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold text-eco-700 hover:underline"
                >
                  Iniciar sesión
                </button>
              </>
            )}
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1 font-bold text-eco-700 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Volver a iniciar sesión
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
