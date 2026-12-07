import React from 'react';
import { router } from 'expo-router';
import { GameIntro } from '@/components/GameIntro';

const INSTRUCTIONS = [
  'Fill every row, column, and 3x3 box with the numbers 1 through 9, with no repeats.',
  'Tap an empty cell, then tap a number to fill it in.',
  'Use Check to see if your answers are correct so far.',
];

export default function SudokuIntroScreen() {
  return (
    <GameIntro
      title="Sudoku"
      instructions={INSTRUCTIONS}
      onPlay={() => router.push('/sudoku')}
      onBack={() => router.back()}
    />
  );
}
