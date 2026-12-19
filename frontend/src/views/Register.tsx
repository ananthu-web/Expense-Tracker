'use client';

import axios from 'axios';
import { animate, motion, useMotionValue } from 'framer-motion';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../lib/api';
import { useAppStore } from '../store/useAppStore';
import { Brand } from '../ui/Brand';
import { Field } from '../ui/AuthUI';
import { PrimaryButton } from '../ui/PrimaryButton';
import { Spinner } from '../ui/Spinner';

const SLOW_AFTER_MS = 4000;
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shake = useMotionValue(0);

  useEffect(() => {
    if (!localStorage.getItem('hasSeenOnboarding')) router.replace('/onboarding');
    return () => {
      if (slowTimer.current) clearTimeout(slowTimer.current);
    };
  }, [router]);

  const clearError = () => {
    if (error) setError('');
  };
  const fail = (message: string) => {
    setError(message);
    animate(shake, [0, -10, 10, -10, 10, -10, 10, -10, 0], { duration: 0.6 });
  };

  const submit = async () => {
    if (loading) return;
    if (!name.trim()) return fail('Please enter your name');
    if (!EMAIL_OK.test(email.trim())) return fail('Please enter a valid email');
    if (password.length < 6) return fail('Password must be at least 6 characters');
    if (password !== confirm) return fail('Passwords don’t match');
    setError('');
    setLoading(true);
    slowTimer.current = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    try {
      const { data } = await axios.post('/api/auth/register', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      useAppStore.getState().setAuth({ name: data.name, email: data.email }, data.token);
      router.replace('/');
    } catch (e) {
      fail(getErrorMessage(e, 'Could not create your account'));
    } finally {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setSlow(false);
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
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
          justifyContent: 'center',
          minHeight: '100%',
        }}
      >
        <div
          style={{
            minHeight: '100%',
            justifyContent: 'center',
            paddingTop: 'calc(env(safe-area-inset-top, 0px) + 72px)',
            paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)',
            paddingLeft: 'max(24px, calc((100% - 460px) / 2))',
            paddingRight: 'max(24px, calc((100% - 460px) / 2))',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring', damping: 14, stiffness: 100 }}
            style={{ textAlign: 'center', fontSize: 30, fontWeight: 700, color: '#fff' }}
          >
            Create Account
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            style={{ marginBottom: 24, marginTop: 4, textAlign: 'center', fontSize: 16, color: 'rgba(255,255,255,0.8)' }}
          >
            Start tracking your spending in minutes
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, type: 'spring', damping: 15, stiffness: 100 }}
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
                label="Full name"
                icon={User}
                value={name}
                onChange={(t) => {
                  setName(t);
                  clearError();
                }}
                placeholder="Your name"
                autoComplete="name"
                onEnter={() => emailRef.current?.focus()}
              />
              <Field
                label="Email"
                icon={Mail}
                type="email"
                value={email}
                onChange={(t) => {
                  setEmail(t);
                  clearError();
                }}
                placeholder="name@example.com"
                autoComplete="email"
                inputRef={emailRef}
                onEnter={() => passRef.current?.focus()}
              />
              <Field
                label="Password"
                icon={Lock}
                value={password}
                onChange={(t) => {
                  setPassword(t);
                  clearError();
                }}
                placeholder="At least 6 characters"
                secure
                autoComplete="new-password"
                inputRef={passRef}
                onEnter={() => confirmRef.current?.focus()}
              />
              <Field
                label="Confirm password"
                icon={Lock}
                value={confirm}
                onChange={(t) => {
                  setConfirm(t);
                  clearError();
                }}
                placeholder="Repeat your password"
                secure
                autoComplete="new-password"
                inputRef={confirmRef}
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
                    Create Account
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
            transition={{ delay: 0.7, duration: 0.5 }}
            style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
          >
            <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.75)', whiteSpace: 'pre' }}>Already have an account? </div>
            <button onClick={() => router.replace('/login')} style={{ fontSize: 16, fontWeight: 700, color: '#8ecbff' }}>
              Sign in
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
