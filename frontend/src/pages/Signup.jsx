import React, { useState } from 'react';
import { Link, useNavigate,useLocation } from 'react-router-dom'; // Import useNavigate
import { registerUser } from '../endpoints/auth';

const Signup = () => {
  const location = useLocation();
  const from = location.state?.from || '/';
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const navigate = useNavigate(); // Initialize useNavigate

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simple validation
    let newErrors = {};
    if (!firstName.trim()) newErrors.firstName = 'First name is required.';
    if (!lastName.trim()) newErrors.lastName = 'Last name is required.';
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Valid email required.';
    if (!password || password.length < 6) newErrors.password = 'Password must be at least 6 characters.';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const userData = {
      email,
      first_name: firstName,
      last_name: lastName,
      password,
    };

    try {
      const response = await registerUser(userData);
  setSuccessMessage(response.message || 'Account created successfully!');
      setEmail('');
      setFirstName('');
      setLastName('');
      setPassword('');

      // Redirect to the homepage after a short delay
      setTimeout(() => {
        navigate(from);
      }, 1000);
    } catch (err) {
      let message = 'Email alreay used. Please try new email.';
      if (err.message) {
        try {
          const parsed = JSON.parse(err.message.split(' - ')[1]);
          message = parsed.error || parsed.detail || message;
        } catch (parseError) {
          // Log parse errors to help debugging server error formats
          console.error('Failed to parse error message from server:', parseError);
        }
      }
  setServerError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4 overflow-hidden">
      <div className="bg-white shadow-lg rounded-lg p-6 sm:p-8 w-full max-w-sm sm:max-w-md">
        <h2 className="text-xl sm:text-2xl font-bold text-center mb-4 sm:mb-6">Sign Up</h2>
        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">First Name:</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              disabled={isSubmitting}
              className="w-full px-3 py-2 border border-black rounded outline-none focus:ring-2 focus:ring-gray-500"
            />
            {errors.firstName && <span id="firstName-error" className="text-red-500 text-xs">{errors.firstName}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Last Name:</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              disabled={isSubmitting}
              className="w-full px-3 py-2 border border-black rounded outline-none focus:ring-2 focus:ring-gray-500"
            />
            {errors.lastName && <span id="lastName-error" className="text-red-500 text-xs">{errors.lastName}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
              className="w-full px-3 py-2 border border-black rounded outline-none focus:ring-2 focus:ring-gray-500"
            />
            {errors.email && <span id="email-error" className="text-red-500 text-xs">{errors.email}</span>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isSubmitting}
              className="w-full px-3 py-2 border border-black rounded outline-none focus:ring-2 focus:ring-gray-500"
            />
            {errors.password && <span id="password-error" className="text-red-500 text-xs">{errors.password}</span>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full text-white py-2 rounded transition ${
              isSubmitting ? 'bg-gray-500 cursor-not-allowed' : 'bg-black hover:bg-gray-800'
            }`}
          >
            {isSubmitting ? 'Signing Up...' : 'Sign Up'}
          </button>
        </form>
    {serverError && <div className="text-red-500 text-sm mt-2 text-center">{serverError}</div>}
  {successMessage && <div className="text-green-600 text-sm mt-2 text-center">{successMessage}</div>}
        <p className="text-bold m-3">
          Already have an account?
          <Link className="color-blue" to="/login">
      Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
