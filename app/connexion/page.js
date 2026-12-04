'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { useLangue } from '../../lib/langue';

export default function Connexion() {
  const router = useRouter();
  const { t } = useLangue();
  const [inscription, setInscription] = useState(true);
  const [message, setMessage] = useState('');
  const [attente, setAttente] = useState(false);

  async function envoyer(e) {
    e.preventDefault();
    setAttente(true);
    setMessage('');
    const f = Object.fromEntries(new FormData(e.target));
    const { data, error } = inscription
      ? await supabase.auth.signUp({
          email: f.email,
          password: f.password,
          options: { data: { whatsapp: f.whatsapp }, emailRedirectTo: window.location.origin + '/tableau-de-bord' },
        })
      : await supabase.auth.signInWithPassword({ email: f.email, password: f.password });
    setAttente(false);
    if (error) return setMessage(t('Erreur : ', 'Error: ') + error.message);
    if (!data.session) return setMessage(t('Compte créé. Ouvrez votre email et cliquez sur le lien de confirmation.', 'Account created. Open your email and click the confirmation link.'));
    router.push('/cv');
  }

  return (
    <div className="carte" style={{ maxWidth: 420, margin: '0 auto' }}>
      <h1>{inscription ? t('Créer un compte', 'Create an account') : t('Se connecter', 'Sign in')}</h1>
      <form onSubmit={envoyer}>
        <label>Email<input name="email" type="email" required /></label>
        <label>{t('Mot de passe (8 caractères minimum)', 'Password (at least 8 characters)')}<input name="password" type="password" minLength={8} required /></label>
        {inscription && <label>{t('Numéro WhatsApp', 'WhatsApp number')}<input name="whatsapp" type="tel" placeholder="+225 07 00 00 00 00" required /></label>}
        <button className="btn" disabled={attente}>{attente ? t('Patientez…', 'Please wait…') : inscription ? t("M'inscrire", 'Sign up') : t('Me connecter', 'Sign in')}</button>
      </form>
      {message && <p className="message">{message}</p>}
      <button className="lien" onClick={() => setInscription(!inscription)}>
        {inscription ? t("J'ai déjà un compte", 'I already have an account') : t('Créer un nouveau compte', 'Create a new account')}
      </button>
    </div>
  );
}
