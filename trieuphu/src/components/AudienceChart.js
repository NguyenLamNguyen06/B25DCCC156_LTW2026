import { LETTERS } from '../data';

const AudienceChart = ({ percents }) => (
  <div className="audience">
    {percents.map((p, i) => (
      <div key={i} className="bar-row">
        <div className="bar" style={{ width: `${p}%` }}>
          {LETTERS[i]}: {p}%
        </div>
      </div>
    ))}
  </div>
);

export default AudienceChart;