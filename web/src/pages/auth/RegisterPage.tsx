import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authService } from '../../services/authService';
import { setCredentials } from '../../store/authSlice';
import { FormField } from '../../components/molecules/FormField/FormField';
import { Button } from '../../components/atoms/Button/Button';

export function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authService.register(form);
      dispatch(setCredentials(data));
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="mb-2">
        <h2 className="text-2xl font-bold text-text-primary">Create Account</h2>
        <p className="text-text-muted text-sm mt-1">Start transcribing your meetings today</p>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/30 text-error text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <FormField label="First Name" name="firstName" value={form.firstName} onChange={set('firstName')} placeholder="John" required />
        <FormField label="Last Name" name="lastName" value={form.lastName} onChange={set('lastName')} placeholder="Doe" required />
      </div>

      <FormField label="Email" name="email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" required autoComplete="email" />
      <FormField label="Password" name="password" type="password" value={form.password} onChange={set('password')} placeholder="Min 8 characters" required autoComplete="new-password" />

      <Button type="submit" loading={loading} className="w-full justify-center mt-2">
        Create Account
      </Button>

      <p className="text-center text-sm text-text-muted">
        Already have an account?{' '}
        <Link to="/login" className="text-primary hover:text-primary-light">
          Sign in
        </Link>
      </p>
    </form>
  );
}
