'use client';

import { memo } from 'react';

import { Meter } from 'entities/meter';

interface SlowTableProps {
  meters: Meter[];
  query: string;
}

const COLUMNS = ['id', 'site', 'equipment', 'load', 'status', 'updatedAt'];

const isMatching = (meter: Meter, query: string) =>
  `${meter.id} ${meter.site} ${meter.equipment} ${meter.status}`
    .toLowerCase()
    .includes(query.toLowerCase());

export const SlowTable = memo<SlowTableProps>(({ meters, query }) => (
  <div className='table-viewport font-[Arial]' tabIndex={0}>
    <table className='w-full border-collapse text-left'>
      <thead>
        <tr>
          {COLUMNS.map((column) => (
            <th key={column} className='border border-solid p-2'>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {meters
          .filter((meter) => isMatching(meter, query))
          .map((meter) => (
            <tr key={meter.id}>
              <td className='border border-solid p-2'>{meter.id}</td>
              <td className='border border-solid p-2'>{meter.site}</td>
              <td className='border border-solid p-2'>{meter.equipment}</td>
              <td className='border border-solid p-2'>
                {meter.load.toLocaleString('en')}
              </td>
              <td className='border border-solid p-2'>{meter.status}</td>
              <td className='border border-solid p-2'>
                {new Date(meter.updatedAt).toLocaleString('en')}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
));
