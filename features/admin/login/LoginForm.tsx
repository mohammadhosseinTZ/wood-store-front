'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { startAdminSession } from '@/components/admin/auth/session';
import styles from './styles.module.css';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError('لطفاً ایمیل و رمز عبور را وارد کنید.');
      return;
    }

    setError('');
    startAdminSession(email.trim());
    router.push('/admin/home');
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h1 className={styles.title}>ورود به پنل ادمین</h1>
        <p className={styles.subtitle}>برای دسترسی به داشبورد وارد شوید.</p>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <div className={styles.field}>
          <label className={styles.label} htmlFor="admin-email">ایمیل</label>
          <input
            className={styles.input}
            id="admin-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="admin-password">رمز عبور</label>
          <input
            className={styles.input}
            id="admin-password"
            name="password"
            type="password"
            dir="ltr"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <button className={styles.submit} type="submit">ورود</button>
      </form>
    </div>
  );
}
