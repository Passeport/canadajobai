'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';

export default function Connexion() {
  const router = useRouter();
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
    if (error) return setMessage('Erreur : ' + error.message);
    if (!data.session) return setMessage('Compte créé. Ouvrez votre email et cliquez sur le lien de confirmation.');
    router.push('/cv');
  }

  return (
    <div className="carte" style={{ maxWidth: 420, margin: '0 auto' }}>
      <h1>{inscription ? 'Créer un compte' : 'Se connecter'}</h1>
      <form onSubmit={envoyer}>
        <label>Email<input name="email" type="email" required /></label>
        <label>Mot de passe (8 caractères minimum)<input name="password" type="password" minLength={8} required /></label>
        {inscription && <label>Numéro WhatsApp<input name="whatsapp" type="tel" placeholder="+225 07 00 00 00 00" required /></label>}
        <button className="btn" disabled={attente}>{attente ? 'Patientez…' : inscription ? "M'inscrire" : 'Me connecter'}</button>
      </form>
      {message && <p className="message">{message}</p>}
      <button className="lien" onClick={() => setInscription(!inscription)}>
        {inscription ? "J'ai déjà un compte" : 'Créer un nouveau compte'}
      </button>
    </div>
  );
}
