import { ArrowLeft, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [searchParams] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(searchParams.get('role') === 'instructor' ? 'instructor' : 'student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const details = isRegister ? { name, email, password, role } : { email, password };
      const user = isRegister ? await auth.register(details) : await auth.login(details);
      navigate(user.role === 'admin' ? '/admin' : user.role === 'instructor' ? '/dashboard' : '/courses');
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  return (
    <main className="auth-page">
      <Link className="back-link" to="/"><ArrowLeft size={15} /> Back to home</Link>
      <div className="auth-layout">
        <section className="auth-side"><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={17} /></span><span>learn<span className="brand-light">hub</span></span></Link><div className="auth-side-copy"><span className="eyebrow">A new chapter starts here</span><h1>Curiosity<br />looks good<br /><span className="serif-word">on you.</span></h1><p>Make a little time for the things you’ve always wanted to learn.</p></div><span className="auth-side-mark">LH / 01</span></section>
        <section className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><div className="eyebrow"><span className="eyebrow-dot" /> {isRegister ? 'Join a thoughtful learning community' : 'Welcome back to your learning space'}</div><h2>{isRegister ? 'Create your account.' : 'Good to see you.'}</h2><p className="auth-subtitle">{isRegister ? 'A few details, then you’re on your way.' : 'Pick up right where your curiosity left off.'}</p>
          {isRegister && <label className="field-label">Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="How should we call you?" required maxLength={80} /></label>}
          <label className="field-label">Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label className="field-label">Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? 'At least 8 characters' : 'Your password'} minLength={isRegister ? 8 : undefined} required /><button className="icon-button password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          {isRegister && <fieldset className="role-field"><legend>I’m here to</legend><label className={`role-option ${role === 'student' ? 'selected' : ''}`}><input type="radio" name="role" value="student" checked={role === 'student'} onChange={() => setRole('student')} /><span className="role-dot" /><span><strong>Learn something new</strong><small>Explore and enroll in courses</small></span></label><label className={`role-option ${role === 'instructor' ? 'selected' : ''}`}><input type="radio" name="role" value="instructor" checked={role === 'instructor'} onChange={() => setRole('instructor')} /><span className="role-dot" /><span><strong>Share what I know</strong><small>Create and teach courses</small></span></label></fieldset>}
          {error && <p className="notice notice-error">{error}</p>}<button className="button auth-submit" disabled={loading}>{loading ? 'One moment…' : isRegister ? 'Create my account' : 'Log in'} {!loading && <ArrowRight size={17} />}</button><p className="auth-switch">{isRegister ? 'Already have a place here?' : 'New around here?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create an account'}</Link></p>
        </form></section>
      </div>
    </main>
  );
}