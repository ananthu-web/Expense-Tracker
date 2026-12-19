'use client';

import axios from 'axios';
import { animate, motion, useMotionValue } from 'framer-motion';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { useSize } from '../lib/useSize';
import { useAppStore } from '../store/useAppStore';
import { Brand } from '../ui/Brand';
import { Field } from '../ui/AuthUI';
import { Glow } from '../ui/Glow';
import { HeroScene } from '../ui/HeroScene';
import { PrimaryButton } from '../ui/PrimaryButton';
import { Spinner } from '../ui/Spinner';

const HERO_RATIO = 1920 / 1600;
const SLOW_AFTER_MS = 4000; // show the "waking up the server" note after this long

export default function Login() {
  const router = useRouter();
  const [ref, { w }] = useSize<HTMLDivElement>();
  const heroWidth = Math.min(w * 0.6, 260);
  const heroHeight = heroWidth / HERO_RATIO;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const passwordRef = useRef<HTMLInputElement>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shake = useMotionValue(0);

  // First-time visitors go through onboarding first
  useEffect(() => {
    if (!localStorage.getItem('hasSeenOnboarding')) router.replace('/onboarding');
    return () => {
      if (slowTimer.current) clearTimeout(slowTimer.current);
    };
  }, [router]);

  const fail = (message: string) => {
    setError(message);
    animate(shake, [0, -10, 10, -10, 10, -10, 10, -10, 0], { duration: 0.6 });
  };

  const submit = async () => {
    if (loading) return;
    if (!email.trim() || !password) return fail('Please enter email and password');
    setError('');
    setLoading(true);
    slowTimer.current = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    try {
      const { data } = await axios.post('/api/auth/login', { email: email.trim().toLowerCase(), password });
      useAppStore.getState().setAuth({ name: data.name, email: data.email }, data.token);
      router.replace('/');
    } catch (e) {
      fail(getErrorMessage(e, 'Login failed'));
    } finally {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setSlow(false);
      setLoading(false);
    }
  };

  return (
    <div ref={ref} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      <Brand />
      <div
        className="no-scrollbar"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflowY: 'auto',
          paddingTop: 'calc(env(safe-area-inset-top, 0px) + 64px)',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)',
          paddingLeft: 'max(24px, calc((100% - 460px) / 2))',
          paddingRight: 'max(24px, calc((100% - 460px) / 2))',
        }}
      >
        {/* Illustration */}
        <div style={{ alignItems: 'center', justifyContent: 'center', height: heroHeight + 8 }}>
          <Glow size={heroWidth * 0.8} />
          {w > 0 && <HeroScene key={heroWidth} width={heroWidth} height={heroHeight} />}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, type: 'spring', damping: 14, stiffness: 100 }}
          style={{ marginTop: 8, textAlign: 'center', fontSize: 30, fontWeight: 700, color: '#fff' }}
        >
          Welcome Back
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          style={{ marginBottom: 24, marginTop: 4, textAlign: 'center', fontSize: 16, color: 'rgba(255,255,255,0.8)' }}
        >
          Sign in to continue to your dashboard
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, type: 'spring', damping: 15, stiffness: 100 }}
        >
          <motion.div
            style={{
              borderRadius: 28,
              padding: 20,
              backgroundColor: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.14)',
              x: shake,
            }}
          >
            <Field
              label="Email"
              icon={Mail}
              type="email"
              value={email}
              onChange={(t) => {
                setEmail(t);
                if (error) setError('');
              }}
              placeholder="name@example.com"
              autoComplete="email"
              onEnter={() => passwordRef.current?.focus()}
            />
            <Field
              label="Password"
              icon={Lock}
              value={password}
              onChange={(t) => {
                setPassword(t);
                if (error) setError('');
              }}
              placeholder="••••••••"
              secure
              autoComplete="current-password"
              inputRef={passwordRef}
              onEnter={submit}
            />

            {!!error && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                style={{ marginBottom: 12, borderRadius: 12, padding: '12px 16px', backgroundColor: 'rgba(255,90,100,0.18)' }}
              >
                <div style={{ fontSize: 14, fontWeight: 600, color: '#ffb3b8' }}>{error}</div>
              </motion.div>
            )}

            <PrimaryButton onClick={submit} disabled={loading}>
              {loading ? (
                <Spinner />
              ) : (
                <>
                  Sign In
                  <ArrowRight size={20} color="#ffffff" />
                </>
              )}
            </PrimaryButton>

            {slow && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                style={{ marginTop: 12, textAlign: 'center', fontSize: 14, color: 'rgba(255,255,255,0.7)' }}
              >
                Waking up the server, this can take up to a minute…
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
        >
          <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.75)', whiteSpace: 'pre' }}>Don&apos;t have an account? </div>
          <button onClick={() => router.push('/register')} style={{ fontSize: 16, fontWeight: 700, color: '#8ecbff' }}>
            Create one free
          </button>
        </motion.div>
      </div>
    </div>
  );
}
