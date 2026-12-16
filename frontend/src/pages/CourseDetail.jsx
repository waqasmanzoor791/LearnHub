import { ArrowLeft, ArrowUpRight, Check, Clock3, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { getErrorMessage } from '../services/api';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    api.get(`/courses/${id}`).then(({ data }) => {
      setCourse(data);
      setEnrolled(Boolean(user && data.enrolledStudents?.includes(user.id)));
    }).catch((err) => setError(getErrorMessage(err)));
  }, [id, user]);

  async function enroll() {
    if (!user) return navigate('/login');
    setEnrolling(true);
    setError('');
    try {
      await api.post(`/courses/${id}/enroll`);
      setEnrolled(true);
      setCourse((current) => ({ ...current, enrolledStudents: [...(current.enrolledStudents || []), user.id] }));
    } catch (err) { setError(getErrorMessage(err)); }
    finally { setEnrolling(false); }
  }

  if (error && !course) return <main className="detail-page"><p className="notice notice-error">{error}</p><Link className="quiet-link" to="/courses"><ArrowLeft size={16} /> Back to courses</Link></main>;
  if (!course) return <main className="detail-page"><p>Finding the course…</p></main>;

  return (
    <main className="detail-page">
      <Link className="back-link" to="/courses"><ArrowLeft size={16} /> All courses</Link>
      <div className="detail-layout">
        <article className="detail-content"><div className="eyebrow"><span className="eyebrow-dot" /> {course.category}</div><h1>{course.title}</h1><p className="detail-lead">{course.description}</p><div className="detail-byline"><span className="avatar avatar-large">{(course.instructor?.name || 'L').charAt(0).toUpperCase()}</span><div><span className="muted-label">Your instructor</span><strong>{course.instructor?.name || 'LearnHub instructor'}</strong></div></div><div className="detail-divider" /><h2>A little more about the course</h2><p className="detail-description">Settle in, take things at your own pace, and leave with a new skill to call yours. This course is designed to give you practical ideas you can put to work right away.</p><div className="detail-points"><span><Check size={16} /> Learn at your own pace</span><span><Check size={16} /> Keep access to your course</span><span><Check size={16} /> Learn directly from a practitioner</span></div>{course.lessons?.length > 0 && <div className="course-lessons"><h2>Course lesson</h2>{course.lessons.map((lesson, index) => lesson.url ? <a className="lesson-link" key={index} href={lesson.url} target="_blank" rel="noreferrer">{lesson.title || `Lesson ${index + 1}`} <ArrowUpRight size={15} /></a> : <span className="lesson-link" key={index}>{lesson.title || `Lesson ${index + 1}`}</span>)}</div>}</article>
        <aside className="enroll-panel"><div className="detail-art"><span className="art-symbol">✳</span><span className="category-tag">{course.category}</span></div><div className="enroll-panel-body"><div className="course-meta"><span><Clock3 size={14} /> {course.duration || 'Self-paced'}</span><span><UsersRound size={14} /> {course.enrolledStudents?.length || 0} learning</span></div><div className="detail-price">{Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}</div>{error && <p className="notice notice-error">{error}</p>}{enrolled ? <div className="enrolled-state"><Check size={17} /> You’re enrolled. Happy learning!</div> : <button className="button enroll-button" onClick={enroll} disabled={enrolling || user?.role === 'instructor'}>{user?.role === 'instructor' ? 'Student account required' : enrolling ? 'Joining…' : 'Enroll in this course'} {!enrolling && <ArrowUpRight size={17} />}</button>}<p className="enroll-note">{enrolled ? 'Your course is in My learning.' : 'One small step toward something new.'}</p>{enrolled && <Link className="quiet-link" to="/dashboard">Go to My learning <ArrowUpRight size={15} /></Link>}</div></aside>
      </div>
    </main>
  );
}