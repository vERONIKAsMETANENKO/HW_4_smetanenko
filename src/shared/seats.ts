export type Seat = { row: number; seat: number };

export type Layout = { rows: number; seatsPerRow: number };

export const seatId = (s: Seat): string => `r${s.row}s${s.seat}`;

export const hallSeats = (layout: Layout): Seat[] => {
  const result: Seat[] = [];
  for (let row = 1; row <= layout.rows; row += 1) {
    for (let seat = 1; seat <= layout.seatsPerRow; seat += 1) {
      result.push({ row, seat });
    }
  }
  return result;
};

export const fitsHall = (layout: Layout, s: Seat): boolean =>
  Number.isInteger(s.row) &&
  Number.isInteger(s.seat) &&
  s.row > 0 &&
  s.seat > 0 &&
  s.row <= layout.rows &&
  s.seat <= layout.seatsPerRow;

export const formatSeats = (seats: Seat[]): string =>
  seats.map((s) => `${s.row}/${s.seat}`).join(', ');
