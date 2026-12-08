export type CellProps = {
  readonly row: number;
  readonly col: number;
};

export class Cell {
  readonly row: number;
  readonly col: number;

  private constructor(row: number, col: number) {
    this.row = row;
    this.col = col;
  }

  static create(row: number, col: number): Cell {
    if (!Number.isInteger(row) || !Number.isInteger(col)) {
      throw new Error('Cell coordinates must be integers.');
    }
    if (row < 0 || col < 0) {
      throw new Error('Cell coordinates must be non-negative.');
    }
    return new Cell(row, col);
  }

  equals(other: Cell): boolean {
    return this.row === other.row && this.col === other.col;
  }

  manhattan(other: Cell): number {
    return Math.abs(this.row - other.row) + Math.abs(this.col - other.col);
  }

  toJSON(): CellProps {
    return { row: this.row, col: this.col };
  }
}

export function manhattan(a: Cell, b: Cell): number {
  return a.manhattan(b);
}
