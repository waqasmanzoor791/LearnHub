import { ArrowUpRight, BookOpen, Edit3, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CourseCard from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

const emptyForm = { title: '', description: '', category: 'Design', price: 0, duration: 'Self-paced', image: '', lessonTitle: '', lessonUrl: '' };

export default function Dashboard() {
  const { user } = useAuth();
  const isInstructor = user.role === 'instructor';
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadCourses() {
    setLoading(true);
    try { const { data } = await api.get('/courses/mine'); setCourses(data); setError(''); }
    catch (err) { setError(getErrorMessage(err)); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadCourses(); }, []);

  function startEdit(course) {
    setEditingId(course._id);
    setForm({ title: course.title, description: course.description, category: course.category, price: course.price, duration: course.duration || 'Self-paced', image: course.image || '', lessonTitle: course.lessons?.[0]?.title || '', lessonUrl: course.lessons?.[0]?.url || '' });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openCreate() {
    setEditingId('');
    setForm(emptyForm);
    setFormOpen(true);
  }

  async function submitCourse(event) {
    event.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        lessons: form.lessonTitle ? [{ title: form.lessonTitle, url: form.lessonUrl }] : []
      };
      delete payload.lessonTitle;
      delete payload.lessonUrl;
      if (editingId) await api.put(`/courses/${editingId}`, payload);
      else await api.post('/courses', payload);
      setFormOpen(false);
      setEditingId('');
      await loadCourses();
    } catch (err) { setError(getErrorMessage(err)); }
  }

  async function deleteCourse(id) {
    if (!window.confirm('Remove this course? This cannot be undone.')) return;
    try { await api.delete(`/courses/${id}`); await loadCourses(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  return (
    <main className="dashboard-page section"><div className="dashboard-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> {isInstructor ? 'Your teaching space' : 'Your learning space'}</div><h1>{isInstructor ? 'A good place to' : 'Keep your curiosity'}<br /><span className="serif-word">make an impact.</span></h1><p>{isInstructor ? 'Shape a course, share what you know, and help someone take their next step.' : 'Every new skill starts with showing up. Here are the courses you are learning.'}</p></div>{isInstructor && <button className="button" onClick={openCreate}><Plus size={17} /> Create a course</button>}</div>
      {error && <p className="notice notice-error">{error}</p>}
      {isInstructor && formOpen && <form className="course-editor" onSubmit={submitCourse}><div className="editor-heading"><div><div className="eyebrow">{editingId ? 'Make it even better' : 'Put your knowledge to work'}</div><h2>{editingId ? 'Edit your course' : 'Create a course'}</h2></div><button type="button" className="text-button" onClick={() => setFormOpen(false)}>Close</button></div><div className="editor-fields"><label className="field-label">Course title<input required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. The art of visual storytelling" /></label><label className="field-label">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{['Design', 'Technology', 'Business', 'Creative writing', 'Wellness', 'Photography', 'Other'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="field-label field-wide">Description<textarea rows="4" required maxLength={4000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What will students learn? What makes your perspective useful?" /></label><label className="field-label">Price in USD<input type="number" min="0" step="0.01" required value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label><label className="field-label">Course length<input value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} placeholder="e.g. 3 hours" /></label><label className="field-label field-wide">Cover image URL <span className="optional-label">optional</span><input type="url" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="https://example.com/image.jpg" /></label><label className="field-label">Lesson title<input value={form.lessonTitle} onChange={(event) => setForm({ ...form, lessonTitle: event.target.value })} placeholder="e.g. Introduction" /></label><label className="field-label">Lesson URL<input type="url" value={form.lessonUrl} onChange={(event) => setForm({ ...form, lessonUrl: event.target.value })} placeholder="https://example.com/lesson" /></label></div><button className="button" type="submit">{editingId ? 'Save course' : 'Publish course'} <ArrowUpRight size={17} /></button></form>}
      {loading ? <p className="empty-home">Loading your courses...</p> : courses.length ? <div className="dashboard-courses">{isInstructor ? courses.map((course, index) => <div className="managed-course" key={course._id}><CourseCard course={course} index={index} /><div className="managed-actions"><button className="quiet-link" onClick={() => startEdit(course)}><Edit3 size={15} /> Edit</button><button className="quiet-link danger-link" onClick={() => deleteCourse(course._id)}><Trash2 size={15} /> Remove</button></div></div>) : courses.map((course, index) => <CourseCard key={course._id} course={course} index={index} />)}</div> : <div className="empty-state"><span className="empty-spark">{isInstructor ? '*' : <BookOpen size={24} />}</span><h2>{isInstructor ? 'Your first course starts here.' : 'Your next chapter is waiting.'}</h2><p>{isInstructor ? 'Turn something you know into something someone else can learn.' : 'Browse the catalog and find a course that feels like you.'}</p>{isInstructor ? <button className="button" onClick={openCreate}><Plus size={17} /> Create a course</button> : <Link className="button" to="/courses">Explore courses <ArrowUpRight size={17} /></Link>}</div>}
    </main>
  );
}
