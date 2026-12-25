'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle, FileText, Loader2, Send, X } from 'lucide-react';
import { apiFetch, extractArray } from '@/lib/api';
import type { Listing } from './offers';

type CV = {id: number; title: string; is_main: boolean};
type Props = {offer: Listing; onClose: () => void; onSuccess: () => void};

export default function ApplicationDialog({offer, onClose, onSuccess}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cvs, setCvs] = useState<CV[] | null>(null);
  const [cvError, setCvError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selectedCv, setSelectedCv] = useState<number>();
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCVs() {
      setCvError(false);
      try {
        const response = await apiFetch('/cvs', {signal: controller.signal});
        if (!response.ok) throw new Error();
        const data: CV[] = extractArray(await response.json());
        setCvs(data);
        setSelectedCv(data.find(cv => cv.is_main)?.id);
      } catch {
        if (!controller.signal.aborted) setCvError(true);
      }
    }
    loadCVs();
    return () => controller.abort();
  }, [attempt]);

  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedCv || pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError('');
    try {
      const response = await apiFetch('/candidatures', {
        method: 'POST',
        body: JSON.stringify({
          offre_stage_id: offer.id,
          cv_id: selectedCv,
          lettre_motivation: form.get('motivation')
        })
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.message || 'Envoi impossible. Veuillez réessayer.');
        return;
      }
      setSuccess(true);
      onSuccess();
    } catch {
      setError('Connexion interrompue. Vérifiez vos candidatures avant de réessayer.');
    } finally {
      setPending(false);
    }
  }

  return <dialog ref={dialog} className="sheet application-dialog" aria-labelledby="apply-title"
    onCancel={event => { event.preventDefault(); if (!pending) onClose(); }}>
    <button className="icon-action" disabled={pending} aria-label="Fermer" onClick={onClose}><X size={18}/></button>
    {success ? <div role="status" className="application-success">
      <CheckCircle size={44}/>
      <h2 id="apply-title">Candidature envoyée !</h2>
      <p>Votre candidature pour <strong>{offer.titre}</strong> a été soumise avec succès.</p>
      <Link className="action" href="/etudiant/applications">Suivre ma candidature</Link>
    </div> : <form onSubmit={apply}>
      <h2 id="apply-title">Postuler</h2>
      <p>{offer.titre} · {offer.entreprise?.nom}</p>
      <fieldset disabled={pending}>
        <legend>Choisir un CV *</legend>
        {cvError ? <div role="alert">
          <p>Impossible de récupérer vos CV.</p>
          <button type="button" onClick={() => setAttempt(attempt + 1)}>Réessayer</button>
        </div> : !cvs ? <p role="status">Chargement des CV…</p>
          : !cvs.length ? <div className="cv-empty">
            <FileText size={28}/>
            <p>Aucun CV disponible.</p>
            <Link href="/etudiant/cv">Ajouter un CV</Link>
          </div> : cvs.map(cv =>
            <label key={cv.id} data-active={cv.id === selectedCv}>
              <input type="radio" name="cv" value={cv.id} required checked={cv.id === selectedCv}
                onChange={() => setSelectedCv(cv.id)}/>
              <span>{cv.title}</span>
              {cv.is_main && <small>CV principal</small>}
            </label>)}
      </fieldset>
      <label htmlFor="motivation">Lettre de motivation <span>(facultatif)</span></label>
      <textarea id="motivation" name="motivation" rows={4} disabled={pending}
        placeholder="Décrivez votre motivation pour ce poste…"/>
      {error && <div role="alert" className="application-error"><AlertCircle size={18}/>{error}</div>}
      <button type="submit" className="action" disabled={pending || !selectedCv}>
        {pending ? <><Loader2 className="motion-safe:animate-spin" size={18}/>Envoi en cours…</>
          : <><Send size={18}/>Envoyer ma candidature</>}
      </button>
    </form>}
  </dialog>;
}
