import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import LoginForm from '../components/LoginForm';
import { validateEmail, validatePassword } from '../utils/validators';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [values, setValues] = useState({ email: '', password: '', role: '' });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    const emailValidation = validateEmail(values.email);
    if (!emailValidation.valid) newErrors.email = emailValidation.message;

    const passwordValidation = validatePassword(values.password);
    if (!passwordValidation.valid)
      newErrors.password = passwordValidation.message;

    if (!values.role) newErrors.role = 'Please select a role';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      setErrors({});
      const result = await login(values.email, values.password, values.role);
      console.log('Login result:', result);
      if (result.status === 'success') {
        const userRole = result.data.role;
        if (userRole === 'PROJECT_OWNER') {
          navigate('/owner');
        } else if (userRole === 'ASSIGNEE') {
          navigate('/assignee');
        } else {
          setErrors({ general: 'Invalid role' });
        }
      } else {
        setErrors({ general: result.message || 'Login failed' });
      }
    } catch (error) {
      setErrors({
        general: error.response?.data?.message || 'Login failed'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LoginForm
      values={values}
      errors={errors}
      isLoading={isLoading}
      onChange={handleChange}
      onSubmit={handleLogin}
    />
  );
}