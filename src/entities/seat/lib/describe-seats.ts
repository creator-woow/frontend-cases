import { Seat } from '../types';

export const describeSeats = (seats: Seat[]) => {
  const [{ section, row, number: firstNumber }] = seats;
  const lastNumber = seats[seats.length - 1].number;

  return seats.length === 1
    ? `section ${section}, row ${row}, seat ${firstNumber}`
    : `section ${section}, row ${row}, seats ${firstNumber}–${lastNumber}`;
};
