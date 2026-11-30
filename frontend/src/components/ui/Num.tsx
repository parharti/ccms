import NumberFlow from '@number-flow/react';

/** A count that rolls to its new value (the plan's Number Flow). */
export function Num({ value, className = '' }: { value: number; className?: string }) {
  return <NumberFlow value={value} className={`num ${className}`} trend={0} />;
}
