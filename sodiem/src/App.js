import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import './index.css';
import { GRADES, SEMESTERS } from './data';
import { calcStats, getGrade } from './utils';
import { hasSaved } from './store';
import { removeCourse, selectCourses, setCourses, setScore } from './features/coursesSlice';
import useFetch from './hooks/useFetch';
import useLocalStorage from './hooks/useLocalStorage';
import useDebounce from './hooks/useDebounce';
import { useTheme } from './context/ThemeContext';
import { useNotice } from './context/NoticeContext';
import CourseRow from './components/CourseRow';
import AddCourseForm from './components/AddCourseForm';
import GoalPlanner from './components/GoalPlanner';

const BUILD_TAG = "gp-4073";

const App = () => {
  const { theme, toggleTheme } = useTheme();
  const showNotice = useNotice();
  const dispatch = useDispatch();
  const courses = useSelector(selectCourses);
  const { data, loading, error } = useFetch('/data/courses.json');

  const [semesterRaw, setSemester] = useLocalStorage('ltw_sodiem_semester', 'all');
  const semester = semesterRaw === 'all' || SEMESTERS.includes(semesterRaw) ? semesterRaw : 'all';
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!hasSaved && data) dispatch(setCourses(data));
  }, [data, dispatch]);

  const semesterCourses = useMemo(
    () => (semester === 'all' ? courses : courses.filter((c) => c.semester === semester)),
    [courses, semester]
  );

  const viewCourses = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (q === '') return semesterCourses;
    return semesterCourses.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [semesterCourses, debouncedSearch]);

  const stats = useMemo(() => calcStats(semesterCourses), [semesterCourses]);
  const overall = useMemo(() => calcStats(courses), [courses]);

  const distribution = useMemo(
    () =>
      GRADES.map((g) => ({
        letter: g.letter,
        count: semesterCourses.reduce(
          (sum, c) => sum + (getGrade(c.score).letter === g.letter ? 1 : 0),
          0
        ),
      })),
    [semesterCourses]
  );

  useEffect(() => {
    document.title =
      overall.count >= 1 ? `GPA ${overall.gpa.toFixed(2)} – Sổ điểm` : 'Sổ điểm';
  }, [overall]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = document.activeElement;
        const tag = el ? el.tagName : '';
        if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || (el && el.isContentEditable)) {
          return;
        }
        e.preventDefault();
        if (searchRef.current) searchRef.current.focus();
      } else if (e.key === 'Escape' && document.activeElement === searchRef.current) {
        setSearch('');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleCourseShift = (e) => setSearch(e.target.value);

  const handleScore = useCallback(
    (id, score) => dispatch(setScore({ id, score })),
    [dispatch]
  );

  const handleRemove = useCallback(
    (course) => {
      dispatch(removeCourse(course.id));
      showNotice(`Đã xóa môn ${course.name}`);
    },
    [dispatch, showNotice]
  );

  const handleReset = useCallback(() => {
    if (!data) return;
    dispatch(setCourses(data));
    showNotice('Đã đặt lại dữ liệu mẫu');
  }, [data, dispatch, showNotice]);

  let tableArea;
  if (!hasSaved && loading) tableArea = <p>Đang tải bảng điểm...</p>;
  else if (!hasSaved && error) tableArea = <p>Không tải được bảng điểm</p>;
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
            <th>Số lần render</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {viewCourses.map((c) => (
            <CourseRow key={c.id} course={c} onScore={handleScore} onRemove={handleRemove} />
          ))}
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
        <h3>Phân bố điểm chữ</h3>
        <ul className="dist">
          {distribution.map((d) => (
            <li key={d.letter}>
              {`${d.letter}: ${d.count}`}
              <span className="bar" style={{ width: `${24 * d.count}px` }} />
            </li>
          ))}
        </ul>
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
        <div className="field">
          <label htmlFor="search">Tìm môn học</label>
          <input
            id="search"
            type="text"
            ref={searchRef}
            value={search}
            onChange={handleCourseShift}
          />
        </div>
        <p>{`Tìm thấy ${viewCourses.length} môn`}</p>
        {tableArea}
        <button type="button" onClick={handleReset}>Đặt lại dữ liệu mẫu</button>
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