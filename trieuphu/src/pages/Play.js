import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LETTERS, TIME_PER_QUESTION } from '../data';
import { calcAudience, calcPrize, pickHidden } from '../utils';
import QuestionCard from '../components/QuestionCard';
import Timer from '../components/Timer';
import MoneyLadder from '../components/MoneyLadder';
import Lifelines from '../components/Lifelines';
import AudienceChart from '../components/AudienceChart';

const Game = ({ questions, playerName, onFinish }) => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState('answering'); // answering -> locked -> revealed
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_QUESTION);
  const [usedFifty, setUsedFifty] = useState(false);
  const [usedAudience, setUsedAudience] = useState(false);
  const [hidden, setHidden] = useState([]);
  const [audience, setAudience] = useState(null);

  const question = questions[index];

  const finish = (reason, correctCount) => {
    const prize = calcPrize(correctCount, reason);
    onFinish({
      id: Date.now(),
      name: playerName,
      prize,
      correctCount,
      playedAt: new Date().toLocaleString('vi-VN'),
    });
    navigate('/result', {
      replace: true,
      state: { name: playerName, prize, correctCount, reason },
    });
  };

  const handleSelect = (i) => {
    if (status !== 'answering') return;
    setSelected(i);
    setStatus('locked');
  };

  const handleFifty = () => {
    if (usedFifty || status !== 'answering') return;
    setHidden(pickHidden(question.answer));
    setUsedFifty(true);
  };

  const handleAudience = () => {
    if (usedAudience || status !== 'answering') return;
    setAudience(calcAudience(question.answer, hidden));
    setUsedAudience(true);
  };

  const handleStop = () => {
    if (status !== 'answering') return;
    finish('quit', index);
  };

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
          setHidden([]);
          setAudience(null); // biểu đồ biến mất khi sang câu mới
          setStatus('answering');
          return;
        }
        if (isCorrect) finish('win', index + 1);
        else if (selected === null) finish('timeout', index);
        else finish('wrong', index);
      }, 2000);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);


  useEffect(() => {
    const handleKey = (e) => {
      if (status !== 'answering') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      const i = LETTERS.indexOf(e.key.toUpperCase());
      if (i === -1 || hidden.includes(i)) return;
      handleSelect(i);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, hidden]);


  useEffect(() => {
    document.title = `Câu ${index + 1}/${questions.length} – ${playerName}`;
    return () => {
      document.title = 'Ai là triệu phú';
    };
  }, [index, questions.length, playerName]);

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
          hiddenIdx={hidden}
          onSelect={handleSelect}
        />
        <Lifelines
          usedFifty={usedFifty}
          usedAudience={usedAudience}
          disabled={status !== 'answering'}
          onFifty={handleFifty}
          onAudience={handleAudience}
          onStop={handleStop}
        />
        {audience && <AudienceChart percents={audience} />}
      </div>
      <MoneyLadder current={index + 1} />
    </div>
  );
};

const Play = ({ questions, playerName, onFinish }) => {
  if (!playerName) return <Navigate to="/" replace />;
  if (questions.length === 0) return <p>Chưa có câu hỏi.</p>;
  return <Game questions={questions} playerName={playerName} onFinish={onFinish} />;
};

export default Play;