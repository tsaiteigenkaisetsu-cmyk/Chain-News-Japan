import type { Metadata } from 'next';
import StudyGames from '@/components/StudyGames';

export const metadata: Metadata = {
  title: '応用情報の学習ゲーム',
  description: '用語クイズとアルゴリズムの図解パズルで、応用情報技術者試験の知識をゲーム感覚で学ぼう。',
};

export default function StudyPage() {
  return <StudyGames />;
}
