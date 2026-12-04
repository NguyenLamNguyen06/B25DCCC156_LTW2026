import AnswerButton from './AnswerButton';

const QuestionCard = ({ number, total, question, status, selected, hiddenIdx, onSelect }) => {
  const getState = (i) => {
    if (status === 'locked' && i === selected) return 'selected';
    if (status === 'revealed') {
      if (i === question.answer) return 'correct';
      if (i === selected) return 'wrong';
    }
    return '';
  };

  return (
    <div className="question-card">
      <p className="question-no">
        Câu {number}/{total}
      </p>
      <h3>{question.question}</h3>
      <div className="answer-grid">
        {question.options.map((option, i) => (
          <AnswerButton
            key={i}
            index={i}
            text={option}
            state={getState(i)}
            disabled={status !== 'answering'}
            isHidden={hiddenIdx.includes(i)}
            onClick={onSelect}
          />
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;