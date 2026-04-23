import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authService } from '../../services/authService';
import { setCredentials } from '../../store/authSlice';
import { FormField } from '../../components/molecules/FormField/FormField';
import { Button } from '../../components/atoms/Button/Button';

export function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authService.login({ email, password });
      dispatch(setCredentials(data));
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="mb-2">
        <h2 className="text-2xl font-bold text-text-primary">Sign In</h2>
        <p className="text-text-muted text-sm mt-1">Welcome back to DoubleChief</p>
      </div>

      {error && (
        <div className="bg-error/10 border border-error/30 text-error text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <FormField
        label="Email"
        name="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
        autoComplete="email"
      />

      <FormField
        label="Password"
        name="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        required
        autoComplete="current-password"
      />

      <Button type="submit" loading={loading} className="w-full justify-center mt-2">
        Sign In
      </Button>

      <p className="text-center text-sm text-text-muted">
        Don't have an account?{' '}
        <Link to="/register" className="text-primary hover:text-primary-light">
          Sign up
        </Link>
      </p>
    </form>
  );
}
