import { MILESTONES, PRIZES, formatMoney } from '../data';

const MoneyLadder = ({ current }) => (
  <ul className="ladder">
    {PRIZES.map((prize, i) => ({ prize, number: i + 1 }))
      .reverse()
      .map(({ prize, number }) => {
        const classes = [
          number === current ? 'current' : '',
          MILESTONES.includes(number) ? 'milestone' : '',
        ].join(' ');
        return (
          <li key={number} className={classes}>
            {number}. {formatMoney(prize)}
          </li>
        );
      })}
  </ul>
);

export default MoneyLadder;