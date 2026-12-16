import { ArrowRight, ArrowUpRight, Play, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CourseCard from '../components/CourseCard';
import api, { getErrorMessage } from '../services/api';

const topics = ['Design', 'Technology', 'Business', 'Creative writing'];

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data.slice(0, 3))).catch((err) => setError(getErrorMessage(err)));
  }, []);

  return (
    <main>
      <section className="hero-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A little progress, every day</div>
          <h1>Make room<br />to <span className="serif-word">grow.</span></h1>
          <p className="hero-description">Good things happen when you stay curious. Find a course that meets you where you are, and see where it takes you.</p>
          <div className="hero-actions"><Link className="button" to="/courses">Find your next course <ArrowRight size={17} /></Link><Link className="quiet-link" to="/register"><span className="play-icon"><Play size={11} fill="currentColor" /></span> Start learning free</Link></div>
          <div className="hero-proof"><div className="proof-avatars"><span>J</span><span>A</span><span>M</span><span>+</span></div><p><strong>A community that keeps showing up.</strong><br />Learn at your own pace, together.</p></div>
        </div>
        <div className="hero-visual">
          <div className="visual-photo" role="img" aria-label="A creative workspace with notebook and flowers" />
          <div className="visual-note"><span className="note-icon"><Sparkles size={16} /></span><div><strong>Small steps count.</strong><span>Pick up something new today.</span></div><ArrowUpRight size={16} /></div>
          <div className="visual-caption"><span>01 / 04</span><span>Make time for what moves you</span></div>
          <div className="visual-sticker">stay<br />curious</div>
        </div>
        <div className="hero-index"><span>LEARN A LITTLE</span><span>LIVE A LOT</span></div>
      </section>

      <section className="topic-strip"><span className="topic-label">Curiosity, in every direction</span><div className="topic-list">{topics.map((topic, index) => <Link key={topic} to={`/courses?category=${encodeURIComponent(topic)}`} className={`topic topic-${index}`}>{topic}<ArrowUpRight size={14} /></Link>)}</div></section>

      <section className="section courses-section">
        <div className="section-heading"><div><div className="eyebrow">A good place to begin</div><h2>Made for your <span className="serif-word">next.</span></h2></div><Link className="quiet-link all-courses" to="/courses">All courses <ArrowRight size={16} /></Link></div>
        {error && <p className="notice notice-error">{error}</p>}
        {courses.length ? <div className="course-grid">{courses.map((course, index) => <CourseCard key={course._id} course={course} index={index} />)}</div> : !error && <div className="empty-home"><span className="empty-spark">✳</span><p>The first lessons are on their way.</p><span>Check back soon for fresh courses from our instructors.</span></div>}
      </section>
      <section className="teach-band"><div><div className="eyebrow">For the ones who know a thing or two</div><h2>Have something<br />worth <span className="serif-word">sharing?</span></h2></div><Link className="button button-dark" to="/register?role=instructor">Teach on LearnHub <ArrowUpRight size={17} /></Link><span className="teach-mark">LH</span></section>
      <footer className="site-footer"><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={17} /></span><span>learn<span className="brand-light">hub</span></span></Link><span>Make room to grow. © {new Date().getFullYear()} LearnHub</span><Link to="/courses">Explore courses <ArrowRight size={14} /></Link></footer>
    </main>
  );
}