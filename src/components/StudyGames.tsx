'use client';

import { useState } from 'react';

type GameMode = 'terms' | 'binary-search';

const QUESTIONS = [
  {
    category: 'セキュリティ',
    prompt: '受信者だけが復号できるように暗号化するとき、使う鍵は？',
    choices: ['送信者の秘密鍵', '受信者の公開鍵', '受信者の秘密鍵', '送信者の公開鍵'],
    answer: 1,
    explanation: '受信者の公開鍵で暗号化し、対応する受信者の秘密鍵で復号します。',
  },
  {
    category: 'データベース',
    prompt: 'データベースを正規化する主な目的は？',
    choices: ['データの重複や更新時の不整合を減らす', '検索結果を暗号化する', '通信速度を上げる', 'バックアップを自動化する'],
    answer: 0,
    explanation: '表を適切に分けることで、重複を抑え、追加・更新・削除に伴う不整合を防ぎます。',
  },
  {
    category: 'ネットワーク',
    prompt: 'ドメイン名に対応するIPアドレスを調べる仕組みは？',
    choices: ['DHCP', 'DNS', 'NAT', 'NTP'],
    answer: 1,
    explanation: 'DNSはドメイン名とIPアドレスを対応付けて名前解決を行います。',
  },
  {
    category: 'システム構成',
    prompt: 'RAID 5が1台のディスク故障に耐えられる理由は？',
    choices: ['全データを二重に保存するから', 'パリティ情報を分散して保存するから', '予備ディスクが必ず含まれるから', 'データを圧縮して保存するから'],
    answer: 1,
    explanation: 'データとパリティを複数のディスクに分散し、1台分の故障なら復元できる構成です。',
  },
  {
    category: 'セキュリティ',
    prompt: '公開鍵暗号方式の電子署名で、署名の検証に使う鍵は？',
    choices: ['署名者の公開鍵', '署名者の秘密鍵', '受信者の秘密鍵', 'セッション鍵'],
    answer: 0,
    explanation: '署名者の秘密鍵で作成した署名は、対応する署名者の公開鍵で検証できます。',
  },
];

const SEARCH_VALUES = [3, 8, 12, 17, 23, 31, 42];
const SEARCH_TARGETS = [4, 2, 6, 0, 3];

export default function StudyGames() {
  const [mode, setMode] = useState<GameMode>('terms');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [searchRound, setSearchRound] = useState(0);
  const [low, setLow] = useState(0);
  const [high, setHigh] = useState(SEARCH_VALUES.length - 1);
  const [searchScore, setSearchScore] = useState(0);
  const [found, setFound] = useState(false);
  const [feedback, setFeedback] = useState('');

  const question = QUESTIONS[questionIndex];
  const targetIndex = SEARCH_TARGETS[searchRound % SEARCH_TARGETS.length];
  const midpoint = Math.floor((low + high) / 2);
  const roundComplete = questionIndex >= QUESTIONS.length;

  function chooseMode(nextMode: GameMode) {
    setMode(nextMode);
    setFeedback('');
  }

  function answerQuestion(choiceIndex: number) {
    if (selectedChoice !== null) return;
    setSelectedChoice(choiceIndex);
    if (choiceIndex === question.answer) setQuizScore(score => score + 1);
  }

  function nextQuestion() {
    setQuestionIndex(index => index + 1);
    setSelectedChoice(null);
  }

  function restartQuiz() {
    setQuestionIndex(0);
    setSelectedChoice(null);
    setQuizScore(0);
  }

  function chooseSearchCell(index: number) {
    if (found) return;
    if (index !== midpoint) {
      setFeedback('現在の範囲の中央を選ぼう。探索範囲を半分ずつ絞るのが二分探索！');
      return;
    }

    if (index === targetIndex) {
      setFound(true);
      setSearchScore(score => score + 1);
      setFeedback(`${SEARCH_VALUES[index]}を発見！中央と比べて、範囲を半分に絞れたね。`);
    } else if (index < targetIndex) {
      setLow(index + 1);
      setFeedback(`${SEARCH_VALUES[index]}は目標より小さい。左側を除外して、右半分を調べよう。`);
    } else {
      setHigh(index - 1);
      setFeedback(`${SEARCH_VALUES[index]}は目標より大きい。右側を除外して、左半分を調べよう。`);
    }
  }

  function nextSearchRound() {
    setSearchRound(round => round + 1);
    setLow(0);
    setHigh(SEARCH_VALUES.length - 1);
    setFound(false);
    setFeedback('');
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 text-center">
        <p className="mb-2 text-sm font-semibold text-brand-accent">応用情報技術者試験 × ミニゲーム</p>
        <h1 className="mb-3 text-3xl font-bold text-text-primary sm:text-4xl">遊んで覚える、応用情報</h1>
        <p className="mx-auto max-w-2xl text-text-secondary">
          用語はクイズで反射的に。アルゴリズムは図で動きを確認。短いゲームで試験の知識を身につけよう。
        </p>
      </header>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2" role="tablist" aria-label="ゲームを選ぶ">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'terms'}
          onClick={() => chooseMode('terms')}
          className={`rounded-card border p-4 text-left transition-colors ${mode === 'terms' ? 'border-brand-accent bg-bg-elevated' : 'border-white/10 bg-bg-card hover:border-brand-accent/50'}`}
        >
          <span className="mb-1 block text-sm font-bold text-text-primary">⚡ 用語スピードクイズ</span>
          <span className="text-sm text-text-secondary">午前の選択式を意識して、知識を即答！</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'binary-search'}
          onClick={() => chooseMode('binary-search')}
          className={`rounded-card border p-4 text-left transition-colors ${mode === 'binary-search' ? 'border-brand-accent bg-bg-elevated' : 'border-white/10 bg-bg-card hover:border-brand-accent/50'}`}
        >
          <span className="mb-1 block text-sm font-bold text-text-primary">🔎 二分探索パズル</span>
          <span className="text-sm text-text-secondary">午後の読解を意識して、探索の流れを図で理解！</span>
        </button>
      </div>

      {mode === 'terms' ? (
        <section className="rounded-card_lg border border-white/5 bg-bg-card p-5 shadow-card sm:p-8" aria-labelledby="quiz-title">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-brand-accent">午前対策 · 用語を見て答える</p>
              <h2 id="quiz-title" className="mt-1 text-xl font-bold text-text-primary">どの用語の説明？</h2>
            </div>
            <div className="text-right text-sm text-text-secondary">
              <p>スコア</p>
              <p className="font-mono text-lg font-bold text-brand-accent">{quizScore} / {Math.min(questionIndex + (selectedChoice !== null ? 1 : 0), QUESTIONS.length)}</p>
            </div>
          </div>

          {roundComplete ? (
            <div className="rounded-xl border border-white/5 bg-bg-primary p-6 text-center">
              <p className="mb-2 text-2xl" aria-hidden="true">{quizScore === QUESTIONS.length ? '🎉' : '📚'}</p>
              <h3 className="mb-2 text-lg font-bold text-text-primary">5問終了！</h3>
              <p className="mb-5 text-text-secondary">正解は {quizScore} / {QUESTIONS.length} 問。解説を見直して、もう一度挑戦しよう。</p>
              <button type="button" onClick={restartQuiz} className="rounded-lg bg-brand-accent px-5 py-2.5 font-bold text-bg-primary hover:brightness-110">
                もう一度プレイ
              </button>
            </div>
          ) : (
            <>
              <div className="mb-5 flex items-center justify-between text-sm text-text-muted">
                <span>問題 {questionIndex + 1} / {QUESTIONS.length}</span>
                <span className="rounded-full bg-bg-elevated px-3 py-1 text-text-secondary">{question.category}</span>
              </div>
              <p className="mb-5 text-lg font-semibold leading-relaxed text-text-primary">{question.prompt}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {question.choices.map((choice, index) => {
                  const answered = selectedChoice !== null;
                  const isCorrect = index === question.answer;
                  const isSelected = index === selectedChoice;
                  const resultStyle = answered && isCorrect
                    ? 'border-brand-up bg-brand-up/10 text-text-primary'
                    : answered && isSelected
                      ? 'border-brand-down bg-brand-down/10 text-text-primary'
                      : 'border-white/10 bg-bg-primary text-text-secondary hover:border-brand-accent/60 hover:text-text-primary';

                  return (
                    <button
                      key={choice}
                      type="button"
                      disabled={answered}
                      onClick={() => answerQuestion(index)}
                      className={`rounded-xl border p-4 text-left text-sm transition-colors disabled:cursor-default ${resultStyle}`}
                    >
                      <span className="mr-3 font-mono text-brand-accent">{String.fromCharCode(65 + index)}</span>
                      {choice}
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div className="mt-5 rounded-xl border border-white/5 bg-bg-primary p-4" aria-live="polite">
                  <p className={`mb-1 font-bold ${selectedChoice === question.answer ? 'text-brand-up' : 'text-brand-warning'}`}>
                    {selectedChoice === question.answer ? '正解！' : 'おしい！'}
                  </p>
                  <p className="text-sm leading-relaxed text-text-secondary">{question.explanation}</p>
                  <button type="button" onClick={nextQuestion} className="mt-4 rounded-lg bg-brand-accent px-4 py-2 text-sm font-bold text-bg-primary hover:brightness-110">
                    {questionIndex === QUESTIONS.length - 1 ? '結果を見る' : '次の問題へ'}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      ) : (
        <section className="rounded-card_lg border border-white/5 bg-bg-card p-5 shadow-card sm:p-8" aria-labelledby="search-title">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-brand-accent">午後対策 · 図でアルゴリズムを追う</p>
              <h2 id="search-title" className="mt-1 text-xl font-bold text-text-primary">二分探索で目標を見つけよう</h2>
            </div>
            <div className="text-right text-sm text-text-secondary">
              <p>発見した数</p>
              <p className="font-mono text-lg font-bold text-brand-accent">{searchScore}</p>
            </div>
          </div>

          <p className="mb-2 text-text-secondary">小さい順に並んだデータから、目標の数を探そう。</p>
          <p className="mb-5 text-xl font-bold text-text-primary">
            目標: <span className="font-mono text-brand-accent">{SEARCH_VALUES[targetIndex]}</span>
          </p>

          <div className="mb-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {SEARCH_VALUES.map((value, index) => {
              const isInRange = index >= low && index <= high;
              const isMidpoint = index === midpoint && !found;
              const isTarget = found && index === targetIndex;

              return (
                <button
                  key={value}
                  type="button"
                  disabled={found}
                  onClick={() => chooseSearchCell(index)}
                  aria-label={`${value}${isInRange ? '、探索範囲内' : '、探索範囲外'}${isMidpoint ? '、中央' : ''}`}
                  className={`min-h-16 rounded-xl border px-2 py-3 font-mono text-lg font-bold transition-all disabled:cursor-default ${
                    isTarget
                      ? 'border-brand-up bg-brand-up/20 text-brand-up'
                      : isMidpoint
                        ? 'border-brand-accent bg-brand-accent/20 text-brand-accent ring-2 ring-brand-accent/30'
                        : isInRange
                          ? 'border-white/15 bg-bg-elevated text-text-primary hover:border-brand-accent'
                          : 'border-white/5 bg-bg-primary text-text-muted opacity-45'
                  }`}
                >
                  {value}
                  <span className="mt-1 block font-sans text-[10px] font-medium">
                    {isMidpoint ? '中央' : isInRange ? '範囲内' : '除外'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mb-5 flex flex-wrap gap-3 text-xs text-text-muted">
            <span>🟡 中央: 次に比べる値</span>
            <span>🔲 範囲内: 探索候補</span>
            <span>暗い値: 探索範囲から除外</span>
          </div>

          <p className="mb-4 min-h-6 text-sm text-text-secondary" aria-live="polite">
            {feedback || '中央の値を選んで、目標と比べてみよう。'}
          </p>

          {found ? (
            <button type="button" onClick={nextSearchRound} className="rounded-lg bg-brand-accent px-5 py-2.5 font-bold text-bg-primary hover:brightness-110">
              次の問題へ
            </button>
          ) : (
            <p className="text-sm text-text-muted">目標より小さい値は右側、大きい値は左側に進むよ。</p>
          )}
        </section>
      )}

      <p className="mt-5 text-center text-xs text-text-muted">
        学習用のミニゲームです。実際の試験範囲や出題形式は、最新の公式情報もあわせて確認してください。
      </p>
    </div>
  );
}
