import { ArrowUpRight, Clock3, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';

const colors = ['card-coral', 'card-mint', 'card-blue', 'card-yellow'];

export default function CourseCard({ course, index = 0 }) {
  return (
    <article className="course-card">
      <Link to={`/courses/${course._id}`} className={`course-art ${colors[index % colors.length]}`} style={course.image ? { backgroundImage: `linear-gradient(180deg, transparent 40%, rgba(0,0,0,.2)), url(${course.image})` } : undefined}>
        {!course.image && <><span className="art-index">{String(index + 1).padStart(2, '0')}</span><span className="art-symbol">{['✳', '◒', '↗', '⌘'][index % 4]}</span></>}
        <span className="category-tag">{course.category}</span>
        <span className="art-link"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="course-copy">
        <div className="course-meta"><span>{course.duration || 'Self-paced'}</span><span className="dot-separator">·</span><span><UsersRound size={13} /> {course.enrolledStudents?.length || 0}</span></div>
        <Link className="course-title" to={`/courses/${course._id}`}>{course.title}</Link>
        <p className="course-instructor">with {course.instructor?.name || 'LearnHub instructor'}</p>
        <div className="course-footer"><span className="course-price">{Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(0)}`}</span><span className="course-duration"><Clock3 size={14} /> Learn at your pace</span></div>
      </div>
    </article>
  );
}