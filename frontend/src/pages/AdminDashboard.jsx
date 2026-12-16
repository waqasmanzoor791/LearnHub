import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const [analyticsResult, usersResult, coursesResult] = await Promise.all([
        api.get('/admin/analytics'), api.get('/admin/users'), api.get('/admin/courses')
      ]);
      setAnalytics(analyticsResult.data);
      setUsers(usersResult.data);
      setCourses(coursesResult.data);
    } catch (err) { setError(getErrorMessage(err)); }
  }

  useEffect(() => { load(); }, []);

  async function changeRole(id, role) {
    try { await api.patch(`/admin/users/${id}/role`, { role }); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  async function removeUser(id) {
    if (!window.confirm('Remove this user and their related data?')) return;
    try { await api.delete(`/admin/users/${id}`); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  async function removeCourse(id) {
    if (!window.confirm('Remove this course and all enrollments?')) return;
    try { await api.delete(`/admin/courses/${id}`); await load(); }
    catch (err) { setError(getErrorMessage(err)); }
  }

  return <main className="dashboard-page section">
    <div className="dashboard-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> Administration</div><h1>Platform<br /><span className="serif-word">overview.</span></h1></div></div>
    {error && <p className="notice notice-error">{error}</p>}
    {analytics && <div className="admin-stats"><div><strong>{analytics.users}</strong><span>Users</span></div><div><strong>{analytics.courses}</strong><span>Courses</span></div><div><strong>{analytics.enrollments}</strong><span>Enrollments</span></div></div>}
    <section className="admin-panel"><h2>Manage users</h2><div className="admin-table"><div className="admin-row admin-row-head"><strong>Name</strong><strong>Email</strong><strong>Role</strong><strong>Action</strong></div>{users.map((user) => <div className="admin-row" key={user._id}><span>{user.name}</span><span>{user.email}</span><select value={user.role} onChange={(event) => changeRole(user._id, event.target.value)}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Admin</option></select><button className="text-button danger-link" onClick={() => removeUser(user._id)}>Remove</button></div>)}</div></section>
    <section className="admin-panel"><h2>Manage courses</h2><div className="admin-table"><div className="admin-row admin-row-head"><strong>Course</strong><strong>Instructor</strong><strong>Category</strong><strong>Action</strong></div>{courses.map((course) => <div className="admin-row" key={course._id}><span>{course.title}</span><span>{course.instructor?.name || 'Unknown'}</span><span>{course.category}</span><button className="text-button danger-link" onClick={() => removeCourse(course._id)}>Remove</button></div>)}</div></section>
  </main>;
}
