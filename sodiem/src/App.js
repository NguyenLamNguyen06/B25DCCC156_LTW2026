import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import './index.css';
import { SEMESTERS, formatPoint } from './data';
import { calcStats, getGrade } from './utils';
import { removeCourse, selectCourses, setCourses, setScore } from './features/coursesSlice';
import useFetch from './hooks/useFetch';
import { useTheme } from './context/ThemeContext';
import { useNotice } from './context/NoticeContext';
import AddCourseForm from './components/AddCourseForm';
import GoalPlanner from './components/GoalPlanner';

const BUILD_TAG = "gp-4073";

const App = () => {
  const { theme, toggleTheme } = useTheme();
  const showNotice = useNotice();
  const dispatch = useDispatch();
  const courses = useSelector(selectCourses);
  const { data, loading, error } = useFetch('/data/courses.json');
  const [semester, setSemester] = useState('all');

  useEffect(() => {
    if (data) dispatch(setCourses(data));
  }, [data, dispatch]);

  const viewCourses = useMemo(
    () => (semester === 'all' ? courses : courses.filter((c) => c.semester === semester)),
    [courses, semester]
  );
  const stats = useMemo(() => calcStats(viewCourses), [viewCourses]);
  const overall = useMemo(() => calcStats(courses), [courses]);

  const handleScore = (id, e) => {
    const value = e.target.valueAsNumber;
    if (value >= 0 && value <= 10) dispatch(setScore({ id, score: value }));
  };

  const handleRemove = (course) => {
    dispatch(removeCourse(course.id));
    showNotice(`Đã xóa môn ${course.name}`);
  };

  let tableArea;
  if (loading) tableArea = <p>Đang tải bảng điểm...</p>;
  else if (error) tableArea = <p>Không tải được bảng điểm</p>;
  else if (viewCourses.length === 0) tableArea = <p>Chưa có môn học nào</p>;
  else {
    tableArea = (
      <table>
        <thead>
          <tr>
            <th>Mã môn</th>
            <th>Tên môn</th>
            <th>Tín chỉ</th>
            <th>Học kỳ</th>
            <th>Điểm (hệ 10)</th>
            <th>Điểm chữ</th>
            <th>Điểm (hệ 4)</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {viewCourses.map((c) => {
            const grade = getGrade(c.score);
            const failed = grade.letter === 'F';
            return (
              <tr key={c.id} style={failed ? { color: '#c62828' } : undefined}>
                <td>{c.code}</td>
                <td>{c.name}</td>
                <td>{c.credits}</td>
                <td>{c.semester}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    aria-label={`Điểm ${c.name}`}
                    value={c.score}
                    onChange={(e) => handleScore(c.id, e)}
                  />
                </td>
                <td>{failed ? 'F – Học lại' : grade.letter}</td>
                <td>{formatPoint(grade.point)}</td>
                <td>
                  <button type="button" onClick={() => handleRemove(c)}>
                    Xóa
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  return (
    <div className={`app ${theme}`} data-build={BUILD_TAG}>
      <h1>Sổ điểm sinh viên</h1>
      <button type="button" onClick={toggleTheme}>
        {theme === 'light' ? 'Chế độ tối' : 'Chế độ sáng'}
      </button>

      <section>
        <h2>Thống kê</h2>
        <p>{`Số môn: ${stats.count}`}</p>
        <p>{`Tổng tín chỉ: ${stats.credits}`}</p>
        <p>{`GPA (hệ 4): ${stats.gpa.toFixed(2)}`}</p>
        <p>{`Xếp loại: ${stats.rank}`}</p>
        <p>{`GPA tích lũy: ${overall.gpa.toFixed(2)}`}</p>
      </section>

      <section>
        <h2>Bảng điểm</h2>
        <div className="field">
          <label htmlFor="semester">Xem học kỳ</label>
          <select id="semester" value={semester} onChange={(e) => setSemester(e.target.value)}>
            <option value="all">Tất cả</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        {tableArea}
      </section>

      <section>
        <h2>Thêm môn học</h2>
        <AddCourseForm />
      </section>

      <section>
        <h2>Mục tiêu GPA</h2>
        <GoalPlanner />
      </section>
    </div>
  );
};

export default App;