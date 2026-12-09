'use client';
import { useState, useEffect } from 'react';

const API = `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/api/v1`;

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function EnableAlertsButton({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'subscribed' | 'unsupported' | 'denied'>('idle');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      setStatus('unsupported');
      return;
    }
    if (Notification.permission === 'denied') {
      setStatus('denied');
      return;
    }
    navigator.serviceWorker.getRegistration('/sw.js').then((reg) => {
      if (!reg) return;
      reg.pushManager.getSubscription().then((sub) => {
        if (sub) setStatus('subscribed');
      });
    });
  }, []);

  const handleSubscribe = async () => {
    setStatus('loading');
    setMsg('');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus('denied');
        setMsg('Browser permission denied.');
        return;
      }

      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      const keyRes = await fetch(`${API}/notifications/vapid-key/`);
      const { public_key } = await keyRes.json();

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(public_key),
      });

      const subRes = await fetch(`${API}/notifications/subscribe/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub.toJSON()),
      });

      if (!subRes.ok) throw new Error('Failed to register subscription on server');
      setStatus('subscribed');
      setMsg('Free browser & lock-screen alerts enabled!');
    } catch (e: unknown) {
      setStatus('idle');
      setMsg(e instanceof Error ? e.message : 'Could not enable alerts');
    }
  };

  if (status === 'unsupported') return null;

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleSubscribe}
        disabled={status === 'loading' || status === 'subscribed'}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${status === 'subscribed'
            ? 'bg-cyan-50 text-cyan-700 border border-cyan-200 cursor-default'
            : 'bg-white hover:border-cyan-500 text-slate-800 border border-slate-200 cursor-pointer'
          }`}
        title={msg || 'Enable free instant recall push alerts'}
      >
        <span className={`w-2 h-2 rounded-full ${status === 'subscribed' ? 'bg-cyan-600' : 'bg-slate-400'}`} />
        {status === 'subscribed' ? 'Alerts On' : status === 'loading' ? 'Enabling...' : 'Enable Alerts'}
      </button>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleSubscribe}
        disabled={status === 'loading' || status === 'subscribed'}
        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${status === 'subscribed'
            ? 'bg-cyan-50 text-cyan-700 border border-cyan-200 cursor-default'
            : status === 'denied'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-cyan-600 hover:bg-cyan-700 text-white'
          }`}
      >
        <span className={`w-2 h-2 rounded-full ${status === 'subscribed' ? 'bg-cyan-600' : status === 'denied' ? 'bg-red-500' : 'bg-white'}`} />
        {status === 'subscribed'
          ? 'Free Push Alerts Enabled'
          : status === 'loading'
            ? 'Enabling...'
            : status === 'denied'
              ? 'Notifications Blocked in Browser'
              : 'Enable Free Push Alerts'}
      </button>
      {msg && <span className="text-xs text-cyan-700 font-semibold">{msg}</span>}
    </div>
  );
}
