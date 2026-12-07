import React from 'react';
import { router } from 'expo-router';
import { GameIntro } from '@/components/GameIntro';

const INSTRUCTIONS = [
  'Find all the hidden words listed below the grid.',
  'Tap the first letter of a word, then tap its last letter.',
  'Words can run in any straight line: across, down, or diagonal.',
];

export default function WordSearchIntroScreen() {
  return (
    <GameIntro
      title="Word Search"
      instructions={INSTRUCTIONS}
      onPlay={() => router.push('/wordsearch')}
      onBack={() => router.back()}
    />
  );
}
