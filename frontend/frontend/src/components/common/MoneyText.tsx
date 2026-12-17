import React from 'react';
import { formatINR } from '../../utils/formatters';

interface MoneyTextProps {
  value?: number | string | null | undefined;
  amount?: number | string | null | undefined;
  className?: string;
}

export default function MoneyText({ value, amount, className = '' }: MoneyTextProps) {
  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {formatINR(value ?? amount)}
    </span>
  );
}
