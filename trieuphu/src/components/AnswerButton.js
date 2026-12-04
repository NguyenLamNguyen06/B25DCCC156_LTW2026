import { LETTERS } from '../data';

const AnswerButton = ({ index, text, state, disabled, isHidden, onClick }) => {
  if (isHidden) {
    return <button className="answer-btn hidden-answer" disabled></button>;
  }
  return (
    <button
      className={`answer-btn ${state}`}
      disabled={disabled}
      onClick={() => onClick(index)}
    >
      {LETTERS[index]}. {text}
    </button>
  );
};

export default AnswerButton;