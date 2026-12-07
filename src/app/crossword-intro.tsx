import React from 'react';
import { router } from 'expo-router';
import { GameIntro } from '@/components/GameIntro';

const INSTRUCTIONS = [
  'Read the across and down clues below the grid.',
  'Tap a cell to select it, then type letters using the on-screen keyboard.',
  'Use Check to see if your answers are correct so far.',
];

export default function CrosswordIntroScreen() {
  return (
    <GameIntro
      title="Crossword"
      instructions={INSTRUCTIONS}
      onPlay={() => router.push('/crossword')}
      onBack={() => router.back()}
    />
  );
}
