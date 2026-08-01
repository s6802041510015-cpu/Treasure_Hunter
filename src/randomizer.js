/**
 * randomizer.js - Question Selector & Shuffler Engine
 * Randomly picks 10 questions from database for each playthrough session.
 */

import { QUESTION_DATABASE } from './questions.js';

// Global set of asked question IDs in current playthrough session
const askedQuestionIds = new Set();

export class QuestionRandomizer {
  /**
   * Fisher-Yates shuffle algorithm
   */
  static shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  static shuffleQuestionChoices(question) {
    if (!question || !question.choices || question.type === 'TRUE_FALSE') {
      return { ...question };
    }

    const items = question.choices.map((text, idx) => ({
      text,
      isCorrect: idx === question.correctIndex
    }));

    const shuffledItems = this.shuffleArray(items);

    return {
      ...question,
      choices: shuffledItems.map(item => item.text),
      correctIndex: shuffledItems.findIndex(item => item.isCorrect)
    };
  }

  /**
   * Reset asked questions tracker (e.g. on new game)
   */
  static resetAskedTracker() {
    askedQuestionIds.clear();
  }

  /**
   * Get unique, non-repeating questions for a checkpoint target
   * @param {number} count Number of unique questions needed for this spot
   */
  static getUniqueQuestions(count = 3) {
    // Filter out questions already asked
    let available = QUESTION_DATABASE.filter(q => !askedQuestionIds.has(q.id));

    // If all questions in DB have been asked, clear tracker and reuse
    if (available.length < count) {
      askedQuestionIds.clear();
      available = [...QUESTION_DATABASE];
    }

    const shuffled = this.shuffleArray(available);
    const selected = shuffled.slice(0, count).map(q => this.shuffleQuestionChoices(q));

    // Mark selected as asked
    selected.forEach(q => askedQuestionIds.add(q.id));

    return selected;
  }

  /**
   * Get randomized questions list
   */
  static getRandomQuestions(count = 10) {
    return this.getUniqueQuestions(count);
  }
}

