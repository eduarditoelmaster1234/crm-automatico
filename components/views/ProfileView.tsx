'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  AlertCircle,
  Mail,
  Lock,
  Smartphone,
} from 'lucide-react';
import { UserProfile } from '@/lib/types';

interface ProfileViewProps {
  userProfile: UserProfile;
  onBack: () => void;
  onUpdateName: (name: string) => void;
  onUpdateWhatsApp: (whatsapp: string) => void;
  onUpdateEmail: (email: string) => void;
  onResendConfirmation: () => void;
  onChangePassword: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'VC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileView({
  userProfile,
  onBack,
  onUpdateName,
  onUpdateWhatsApp,
  onUpdateEmail,
  onResendConfirmation,
  onChangePassword,
}: ProfileViewProps) {
  // Name editing
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(userProfile.name);

  // WhatsApp editing
  const [whatsappInput, setWhatsappInput] = useState(userProfile.whatsapp);

  // Email editing
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailInput, setEmailInput] = useState(userProfile.email);
  const [confirmationSent, setConfirmationSent] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const initials = getInitials(userProfile.name);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    onUpdateName(cleaned);
    setEditingName(false);
  };

  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = whatsappInput.replace(/\D/g, '');
    if (!cleaned) return;
    setWhatsappInput(cleaned);
    onUpdateWhatsApp(cleaned);
  };

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim();
    if (!cleaned || !cleaned.includes('@')) return;
    onUpdateEmail(cleaned);
    setEditingEmail(false);
    setConfirmationSent(false);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (!currentPassword.trim()) {
      setPasswordError('Ingresá tu contraseña actual.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('La contraseña nueva debe tener al menos 8 caracteres.');
      return;
    }
    if (newPassword !== repeatPassword) {
      setPasswordError('Las contraseñas nuevas no coinciden.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setRepeatPassword('');
    setPasswordSuccess(true);
    onChangePassword();
  };

  return (
    <main className="flex-1 h-screen overflow-y-auto p-6">
      <div className="max-w-2xl flex flex-col gap-5 pb-8">
        {/* Header */}
        <header className="flex flex-col items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="h-8 px-3 rounded-lg border border-white/[0.08] bg-surface-1 hover:bg-surface-2 hover:border-gold/30 text-[12px] font-medium text-text-1 inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver
          </button>

          <div>
            <h1 className="font-headline text-[22px] font-semibold tracking-tight text-text-1">
              Editar datos
            </h1>
            <p className="text-[13px] text-text-2 mt-0.5">
              Los datos de tu cuenta y tu contraseña de acceso.
            </p>
          </div>
        </header>

        {/* Tarjeta superior de cuenta */}
        <section className="rounded-xl border border-gold/25 bg-surface-1 p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="h-11 w-11 shrink-0 rounded-full bg-surface-3 border border-gold/35 flex items-center justify-center font-headline text-[14px] font-semibold text-gold">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="font-headline text-[15px] font-semibold text-text-1 truncate">
                  {userProfile.name}
                </p>
                <p className="text-[12px] text-text-2 truncate">
                  {userProfile.email}
                </p>
              </div>
            </div>

            {!editingName && (
              <button
                type="button"
                onClick={() => {
                  setNameInput(userProfile.name);
                  setEditingName(true);
                }}
                className="h-8 px-3 rounded-lg border border-white/[0.1] bg-surface-2 hover:bg-surface-3 hover:border-gold/30 text-[12px] font-medium text-text-1 transition-colors shrink-0"
              >
                Cambiar mi nombre
              </button>
            )}
          </div>

          {editingName && (
            <form
              onSubmit={handleSaveName}
              className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Tu nombre completo"
                autoFocus
                className="flex-1 min-w-[200px] h-9 px-3 rounded-lg border border-gold/40 bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-gold"
              />
              <button
                type="button"
                onClick={() => setEditingName(false)}
                className="h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 text-[12px] text-text-2 hover:text-text-1"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-9 px-3.5 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold inline-flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Guardar
              </button>
            </form>
          )}
        </section>

        {/* Tarjeta Cómo te contactamos */}
        <section className="rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-[15px] font-semibold text-text-1">
              Cómo te contactamos
            </h2>
            <p className="text-[12px] text-text-2 mt-0.5">
              Los usamos para avisarte si tu WhatsApp se desconecta o si se te
              terminan los días. Nada más.
            </p>
          </div>

          {/* Tu WhatsApp */}
          <form onSubmit={handleSaveWhatsApp} className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-whatsapp"
              className="text-[12px] font-medium text-text-1 flex items-center gap-1.5"
            >
              <Smartphone className="w-3.5 h-3.5 text-gold" />
              Tu WhatsApp
            </label>
            <div className="flex items-center gap-2">
              <input
                id="profile-whatsapp"
                type="text"
                value={whatsappInput}
                onChange={(e) => setWhatsappInput(e.target.value)}
                placeholder="5491130539854"
                className="flex-1 h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 font-mono text-[13px] text-text-1 tabular-nums focus:outline-none focus:border-gold"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold shrink-0"
              >
                Guardar
              </button>
            </div>
            <p className="text-[11px] text-text-3">
              Con código de país, sin el + ni el 0 ni el 15.
            </p>
          </form>

          {/* Tu email */}
          <div className="pt-4 border-t border-white/[0.06] flex flex-col gap-2.5">
            <span className="text-[12px] font-medium text-text-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gold" />
              Tu email
            </span>

            {editingEmail ? (
              <form
                onSubmit={handleSaveEmail}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  autoFocus
                  className="flex-1 min-w-[220px] h-9 px-3 rounded-lg border border-gold/40 bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-gold"
                />
                <button
                  type="button"
                  onClick={() => setEditingEmail(false)}
                  className="h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 text-[12px] text-text-2 hover:text-text-1"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
                >
                  Guardar email
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[13px] font-medium text-text-1">
                  {userProfile.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmailInput(userProfile.email);
                    setEditingEmail(true);
                  }}
                  className="h-7 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 hover:bg-surface-3 text-[11px] font-medium text-text-1 transition-colors"
                >
                  Cambiar email
                </button>

                {userProfile.emailConfirmed ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/35 bg-emerald/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
                    Confirmado
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-ruby/35 bg-ruby/10 px-2.5 py-0.5 text-[11px] font-medium text-ruby">
                    <span className="h-1.5 w-1.5 rounded-full bg-ruby" />
                    Sin confirmar
                  </span>
                )}

                {!userProfile.emailConfirmed && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationSent(true);
                      onResendConfirmation();
                    }}
                    className="h-7 px-2.5 rounded-md border border-white/[0.08] bg-surface-2 hover:border-gold/30 hover:text-gold text-[11px] font-medium text-text-2 transition-colors"
                  >
                    {confirmationSent
                      ? 'Correo reenviado ✓'
                      : 'Reenviar correo de confirmación'}
                  </button>
                )}
              </div>
            )}

            <p className="text-[11px] text-text-3">
              Te mandamos un correo con un link. Si no lo ves, revisá la carpeta
              de spam. El link vence a las 48 horas.
            </p>
          </div>
        </section>

        {/* Tarjeta Cambiar contraseña */}
        <section className="rounded-xl border border-white/[0.06] bg-surface-1 p-5 flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-[15px] font-semibold text-text-1 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gold" />
              Cambiar contraseña
            </h2>
            <p className="text-[12px] text-text-2 mt-0.5">
              Mínimo 8 caracteres. Usá algo que no uses en otro lado.
            </p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3">
            <div>
              <label
                htmlFor="pwd-current"
                className="block text-[12px] font-medium text-text-2 mb-1"
              >
                Contraseña actual
              </label>
              <input
                id="pwd-current"
                type="password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setPasswordError(null);
                }}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label
                htmlFor="pwd-new"
                className="block text-[12px] font-medium text-text-2 mb-1"
              >
                Contraseña nueva
              </label>
              <input
                id="pwd-new"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError(null);
                }}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label
                htmlFor="pwd-repeat"
                className="block text-[12px] font-medium text-text-2 mb-1"
              >
                Repetir contraseña nueva
              </label>
              <input
                id="pwd-repeat"
                type="password"
                value={repeatPassword}
                onChange={(e) => {
                  setRepeatPassword(e.target.value);
                  setPasswordError(null);
                }}
                className="w-full h-9 px-3 rounded-lg border border-white/[0.08] bg-surface-2 text-[13px] text-text-1 focus:outline-none focus:border-gold"
              />
            </div>

            {passwordError && (
              <div className="rounded-lg border border-ruby/35 bg-ruby/10 px-3 py-2 text-[12px] text-ruby flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="rounded-lg border border-emerald/35 bg-emerald/15 px-3 py-2 text-[12px] text-emerald flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Contraseña actualizada correctamente.</span>
              </div>
            )}

            <div className="pt-1">
              <button
                type="submit"
                className="h-9 px-4 rounded-lg gold-gradient text-on-gold text-[12px] font-semibold"
              >
                Cambiar contraseña
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
