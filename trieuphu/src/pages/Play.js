import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { TIME_PER_QUESTION } from '../data';
import { calcPrize } from '../utils';
import QuestionCard from '../components/QuestionCard';
import Timer from '../components/Timer';
import MoneyLadder from '../components/MoneyLadder';

const Game = ({ questions, playerName }) => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState('answering'); // answering -> locked -> revealed
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);

  const question = questions[index];


  useEffect(() => {
    if (status !== 'answering') return;
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [status, index]);

  useEffect(() => {
    if (status === 'answering' && timeLeft <= 0) {
      setSelected(null);
      setStatus('revealed');
    }
  }, [timeLeft, status]);


  useEffect(() => {
    if (status === 'locked') {
      const id = setTimeout(() => setStatus('revealed'), 1000);
      return () => clearTimeout(id);
    }
    if (status === 'revealed') {
      const id = setTimeout(() => {
        const isCorrect = selected === question.answer;
        if (isCorrect && index < questions.length - 1) {
          setIndex(index + 1);
          setSelected(null);
          setTimeLeft(TIME_PER_QUESTION);
          setStatus('answering');
          return;
        }
        let reason = 'wrong';
        if (isCorrect) reason = 'win';
        else if (selected === null) reason = 'timeout';
        const correctCount = isCorrect ? index + 1 : index;
        navigate('/result', {
          replace: true,
          state: {
            name: playerName,
            prize: calcPrize(correctCount, reason),
            correctCount,
            reason,
          },
        });
      }, 2000);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleSelect = (i) => {
    if (status !== 'answering') return;
    setSelected(i);
    setStatus('locked');
  };

  return (
    <div className="play">
      <div className="play-main">
        <Timer timeLeft={timeLeft} />
        <QuestionCard
          number={index + 1}
          total={questions.length}
          question={question}
          status={status}
          selected={selected}
          onSelect={handleSelect}
        />
      </div>
      <MoneyLadder current={index + 1} />
    </div>
  );
};

const Play = ({ questions, playerName }) => {
  if (!playerName) return <Navigate to="/" replace />;
  if (questions.length === 0) return <p>Chưa có câu hỏi.</p>;
  return <Game questions={questions} playerName={playerName} />;
};

export default Play;