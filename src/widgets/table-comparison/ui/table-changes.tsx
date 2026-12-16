import { FC } from 'react';

const CHANGES = [
  [
    'Every matching row is drawn, up to 10,000 at once',
    'Only the rows on screen are drawn',
  ],
  [
    'Dates and numbers are formatted again after each letter',
    'They are formatted once, when the data arrives',
  ],
  ['“boiler north” finds nothing', 'Words match in any order'],
  [
    'No results looks like a broken page',
    'It says what happened and offers to clear the search',
  ],
  [
    'A dead meter looks like any other row',
    'Problems stand out while you scroll',
  ],
];

export const TableChanges: FC = () => (
  <table className='w-full table-fixed border-collapse text-left'>
    <thead>
      <tr className='border-b border-solid'>
        <th className='py-3 pr-6 font-semibold'>Before</th>
        <th className='py-3 font-semibold'>After</th>
      </tr>
    </thead>
    <tbody>
      {CHANGES.map(([before, after]) => (
        <tr key={before} className='border-b border-solid align-top'>
          <td className='py-3 pr-6 text-foreground-secondary'>{before}</td>
          <td className='py-3'>{after}</td>
        </tr>
      ))}
    </tbody>
  </table>
);
