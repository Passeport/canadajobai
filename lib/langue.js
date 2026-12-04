'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const Contexte = createContext(null);

export function FournisseurLangue({ children }) {
  const [langue, setLangue] = useState('fr');

  // Retrouve le choix du visiteur
  useEffect(() => {
    try {
      if (localStorage.getItem('langue') === 'en') setLangue('en');
    } catch {}
  }, []);

  useEffect(() => { document.documentElement.lang = langue; }, [langue]);

  function changer(l) {
    setLangue(l);
    try { localStorage.setItem('langue', l); } catch {}
  }

  // t('texte français', 'english text')
  const t = (fr, en) => (langue === 'en' ? en : fr);

  return <Contexte.Provider value={{ langue, changer, t }}>{children}</Contexte.Provider>;
}

export const useLangue = () => useContext(Contexte);
