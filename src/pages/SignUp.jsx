import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SignupForm from '../components/SignupForm';
import { createUser } from '../services/userService';
import {
  validateEmail,
  validatePassword,
  validateName
} from '../utils/validators';

export default function Signup() {
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    profileImage: '',
    role: ''
  });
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

    const nameValidation = validateName(values.name);
    if (!nameValidation.valid) newErrors.name = nameValidation.message;

    const emailValidation = validateEmail(values.email);
    if (!emailValidation.valid) newErrors.email = emailValidation.message;

    const passwordValidation = validatePassword(values.password);
    if (!passwordValidation.valid)
      newErrors.password = passwordValidation.message;

    if (!values.role) newErrors.role = 'Please select a role';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    try {
      setIsLoading(true);
      setErrors({});
      const payload = { ...values };
      const response = await createUser(payload);

      if (response.status === 200 || response.status === 201) {
        navigate('/');
      } else {
        setErrors({ general: 'Signup failed' });
      }
    } catch (e) {
      setErrors({
        general: e.response?.data?.message || 'Signup failed'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SignupForm
      values={values}
      errors={errors}
      isLoading={isLoading}
      onChange={handleChange}
      onSubmit={handleSignup}
    />
  );
}