import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { logout } from '../store/authSlice';

export function useAuth() {
  const dispatch = useDispatch();
  const { user, accessToken } = useSelector((s: RootState) => s.auth);
  const isAuthenticated = !!accessToken;

  const handleLogout = () => dispatch(logout());

  return { user, isAuthenticated, logout: handleLogout };
}
