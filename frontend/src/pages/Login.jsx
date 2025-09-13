import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // <-- import this
import { loginUser, getCurrentUser, checkAdminStatus } from '../endpoints/auth';
import { useUser } from '../contexts/UserContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState('');
  const navigate = useNavigate(); // <-- create navigate function
  const { setUser } = useUser();

  const [loginSuccess, setLoginSuccess] = useState(false);
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoginSuccess(false);  // Reset login success state
    let newErrors = {};
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Valid email required.';
    if (!password) newErrors.password = 'Password is required.';
    setFieldErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const loginData = { email, password };

    try {
      const result = await loginUser(loginData);
      console.log('Login successful:', result);
      // Ensure tokens are properly set in localStorage
      if (result.access && result.refresh) {
        localStorage.setItem('access_token', result.access);
        localStorage.setItem('refresh_token', result.refresh);
        // Fetch user and update context immediately
        const user = await getCurrentUser();
        setUser(user);
        setSuccess('Login successful! Redirecting...');
        setLoginSuccess(true);  // This will trigger the useEffect for redirection
      } else {
        throw new Error('Invalid token data received');
      }
    } catch (err) {
      console.error('Login failed:', err);
      if (err.response?.status === 401) {
        setError('Invalid email or password.');
      } else {
        setError('Login failed. Please try again later.');
      }
      setLoginSuccess(false);
    }
  };

  React.useEffect(() => {
    const checkUserAndRedirect = async () => {
      if (loginSuccess) {
        try {
          // Get user data and admin status in parallel
          const [user, isAdmin] = await Promise.all([
            getCurrentUser(),
            checkAdminStatus()
          ]);
          
          console.log('Login - User data:', user);
          console.log('Login - Admin status check:', isAdmin);
          
          // Use either the is_staff from user data or the dedicated admin check
          const isStaff = user.is_staff || isAdmin;
          
          if (isStaff) {
            console.log('Login - User is admin, redirecting to admin dashboard');
            navigate('/admin/dashboard');
          } else {
            console.log('Login - User is not admin, redirecting to homepage');
            navigate('/');
          }
        } catch (error) {
          console.error('Login - Error:', error);
          setError('Error verifying user permissions');
          navigate('/login');
        }
      }
    };

    checkUserAndRedirect();
  }, [loginSuccess, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4 overflow-hidden">
      <div className="bg-white shadow-lg rounded-lg p-6 sm:p-8 w-full max-w-sm sm:max-w-md">
        <h2 className="text-xl sm:text-2xl font-bold text-center mb-4 sm:mb-6">Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email:</label>
            <input
              type="email"
              value={email}
                onChange={(e) => { setEmail(e.target.value); setFieldErrors({ ...fieldErrors, email: '' }); }}
              required
              className="w-full px-3 py-2 border border-black rounded outline-none focus:ring-2 focus:ring-gray-500"
                aria-invalid={!!fieldErrors.email}
                aria-describedby="login-email-error"
            />
              {fieldErrors.email && <span id="login-email-error" className="text-red-500 text-xs">{fieldErrors.email}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password:</label>
            <input
              type="password"
              value={password}
                onChange={(e) => { setPassword(e.target.value); setFieldErrors({ ...fieldErrors, password: '' }); }}
              required
              className="w-full px-3 py-2 border border-black rounded outline-none focus:ring-2 focus:ring-gray-500"
                aria-invalid={!!fieldErrors.password}
                aria-describedby="login-password-error"
            />
              {fieldErrors.password && <span id="login-password-error" className="text-red-500 text-xs">{fieldErrors.password}</span>}
          </div>
          <button
            type="submit"
            className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 transition"
          >
            Login
          </button>
        </form>
        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
        {success && <p className="text-green-500 text-sm mt-4">{success}</p>}
        <p className="text-bold m-3">
                  Do not have an account?{' '}
                  <Link className="color-blue" to="/signup">
                    Register
                  </Link>
                </p>
      </div>
    </div>
  );
};

export default Login;
