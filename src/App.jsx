import { useState } from 'react';
import StudentList from './components/StudentList';
import './App.css';

const initialStudents = [
  { id: 1, name: 'Nguyễn Văn An', score: 8.5, class: 'D25CQCC01' },
  { id: 2, name: 'Trần Thị Bình', score: 6.5, class: 'D25CQCC01' },
  { id: 3, name: 'Lê Hoàng Cường', score: 4.0, class: 'D25CQCC02' },
  { id: 4, name: 'Phạm Minh Dũng', score: 9.0, class: 'D25CQCC02' },
];

const emptyForm = { name: '', score: '', class: '' };

const App = () => {
  const [students, setStudents] = useState(initialStudents);
  const [filter, setFilter] = useState('all'); // all | good | fail
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const handleChange = ({ target: { name, value } }) =>
    setForm({ ...form, [name]: value });

  const handleAdd = (e) => {
    e.preventDefault();
    const { name, score, class: className } = form;

    if (!name.trim() || score === '' || !className.trim()) {
      setError('Vui lòng nhập đầy đủ Họ tên, Điểm số và Lớp!');
      return;
    }
    const numScore = Number(score);
    if (Number.isNaN(numScore) || numScore < 0 || numScore > 10) {
      setError('Điểm số phải nằm trong khoảng từ 0 đến 10!');
      return;
    }

    setStudents([
      ...students,
      { id: Date.now(), name: name.trim(), score: numScore, class: className.trim() },
    ]);
    setForm(emptyForm);
    setError('');
  };

  const handleDelete = (id) =>
    setStudents(students.filter((student) => student.id !== id));

  const filteredStudents = students.filter(({ score }) => {
    if (filter === 'good') return score >= 8;
    if (filter === 'fail') return score < 5;
    return true;
  });

  const total = students.length;
  const average =
    total > 0 ? students.reduce((sum, { score }) => sum + score, 0) / total : 0;

  return (
    <div className="container">
      <h1>Quản lý Điểm Sinh viên</h1>

      <form className="form" onSubmit={handleAdd}>
        <input name="name" placeholder="Họ tên" value={form.name} onChange={handleChange} />
        <input name="score" type="number" step="0.1" placeholder="Điểm số"
          value={form.score} onChange={handleChange} />
        <input name="class" placeholder="Lớp" value={form.class} onChange={handleChange} />
        <button type="submit">Thêm</button>
      </form>
      {error && <p className="error">{error}</p>}

      <div className="filters">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Tất cả</button>
        <button className={filter === 'good' ? 'active' : ''} onClick={() => setFilter('good')}>Giỏi (≥ 8)</button>
        <button className={filter === 'fail' ? 'active' : ''} onClick={() => setFilter('fail')}>Trượt (&lt; 5)</button>
      </div>

      <p className="stats">
        {`Tổng số sinh viên: ${total} | Điểm trung bình: ${average.toFixed(2)}`}
      </p>

      <StudentList students={filteredStudents} onDelete={handleDelete} />
    </div>
  );
};

export default App;