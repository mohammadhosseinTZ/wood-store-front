import type { Metadata } from 'next';
import LoginForm from '@/features/admin/login/LoginForm';

export const metadata: Metadata = {
  title: 'ورود به پنل ادمین',
};

export default function AdminLoginPage() {
  return <LoginForm />;
}
