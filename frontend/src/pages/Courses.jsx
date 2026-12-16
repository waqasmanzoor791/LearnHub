import { Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import CourseCard from '../components/CourseCard';
import api, { getErrorMessage } from '../services/api';

const categories = ['All', 'Design', 'Technology', 'Business', 'Creative writing', 'Wellness'];

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category !== 'All') params.category = category;
    if (search.trim()) params.search = search.trim();
    api.get('/courses', { params }).then(({ data }) => { setCourses(data); setError(''); }).catch((err) => setError(getErrorMessage(err))).finally(() => setLoading(false));
  }, [category, search]);

  function chooseCategory(value) {
    setCategory(value);
    if (value === 'All') setSearchParams({});
    else setSearchParams({ category: value });
  }

  return (
    <main className="listing-page">
      <section className="listing-intro"><div className="eyebrow"><span className="eyebrow-dot" /> A catalog for curious people</div><h1>Find your next<br /><span className="serif-word">little big thing.</span></h1><p>Thoughtful classes, taught by people who care about what they do.</p></section>
      <section className="catalog section">
        <div className="catalog-toolbar"><div className="filter-label"><SlidersHorizontal size={16} /> Explore by interest</div><label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses" aria-label="Search courses" /></label></div>
        <div className="filter-list" role="group" aria-label="Filter by category">{categories.map((item) => <button key={item} className={`filter-chip ${category === item ? 'active' : ''}`} onClick={() => chooseCategory(item)}>{item}</button>)}</div>
        <div className="results-line"><span>{loading ? 'Finding your next course…' : `${courses.length} ${courses.length === 1 ? 'course' : 'courses'} to explore`}</span><span>Learn on your schedule</span></div>
        {error && <p className="notice notice-error">{error}</p>}
        {loading ? <div className="loading-grid" aria-label="Loading courses"><div /><div /><div /></div> : courses.length ? <div className="course-grid">{courses.map((course, index) => <CourseCard key={course._id} course={course} index={index} />)}</div> : <div className="empty-state"><span className="empty-spark">✳</span><h2>Nothing on this shelf yet.</h2><p>Try another topic or a different search.</p><button className="quiet-link" onClick={() => { setSearch(''); chooseCategory('All'); }}>Clear filters</button></div>}
      </section>
    </main>
  );
}