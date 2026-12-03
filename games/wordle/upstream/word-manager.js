/**
 * Word Manager
 *
 * Handles word validation, daily word generation, and word list management.
 * Uses deterministic daily word selection based on date hashing.
 *
 * @version 1.0.0
 */

class WordManager {
  constructor() {
    this.wordLists = {
      4: [],
      5: [],
      6: []
    };
    this.validWords = new Set();
    this.loaded = false;
  }

  /**
   * Load all word lists from JSON files
   */
  async loadWordLists() {
    try {
      const promises = [
        this.loadWordList(4),
        this.loadWordList(5),
        this.loadWordList(6),
        this.loadValidWords()
      ];

      await Promise.all(promises);
      this.loaded = true;
      return true;
    } catch (error) {
      console.error('Error loading word lists:', error);
      return false;
    }
  }

  /**
   * Load word list for specific length
   */
  async loadWordList(length) {
    try {
      const response = await fetch(CONFIG.wordLists[length]);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      this.wordLists[length] = data.words || [];

      console.log(`Loaded ${this.wordLists[length].length} words of length ${length}`);
      return true;
    } catch (error) {
      console.error(`Error loading ${length}-letter words:`, error);
      // Fallback: create minimal word list
      this.wordLists[length] = this.getFallbackWords(length);
      return false;
    }
  }

  /**
   * Load valid words dictionary
   */
  async loadValidWords() {
    try {
      const response = await fetch(CONFIG.wordLists.valid);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      this.validWords = new Set(data.words || []);

      console.log(`Loaded ${this.validWords.size} valid words`);
      return true;
    } catch (error) {
      console.error('Error loading valid words:', error);
      // Fallback: use answer lists as valid words
      this.validWords = new Set([
        ...this.wordLists[4],
        ...this.wordLists[5],
        ...this.wordLists[6]
      ]);
      return false;
    }
  }

  /**
   * Get today's daily word (deterministic based on date)
   */
  getDailyWord(wordLength = 5) {
    const words = this.wordLists[wordLength];
    if (!words || words.length === 0) {
      return this.getFallbackWords(wordLength)[0];
    }

    // Get today's date at UTC midnight
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD

    // Create deterministic hash from date + seed + wordLength
    // This ensures each word length has its own daily word, but stays consistent
    const hash = this.hashString(dateStr + CONFIG.modes.daily.seed + wordLength);
    const index = Math.abs(hash) % words.length;

    return words[index].toUpperCase();
  }

  /**
   * Get random word for practice mode
   */
  getRandomWord(wordLength = 5) {
    const words = this.wordLists[wordLength];
    if (!words || words.length === 0) {
      return this.getFallbackWords(wordLength)[0];
    }

    const randomIndex = Math.floor(Math.random() * words.length);
    return words[randomIndex].toUpperCase();
  }

  /**
   * Check if a word is valid
   */
  isValidWord(word) {
    if (!word || typeof word !== 'string') return false;

    const normalized = word.toLowerCase().trim();

    // Check in valid words set
    if (this.validWords.has(normalized)) return true;

    // Also check in answer lists
    const length = normalized.length;
    if (this.wordLists[length]) {
      return this.wordLists[length].includes(normalized);
    }

    return false;
  }

  /**
   * Evaluate a guess against the answer
   * Returns array of evaluation results: 'correct', 'present', 'absent'
   */
  evaluateGuess(guess, answer) {
    if (!guess || !answer) return [];

    guess = guess.toUpperCase();
    answer = answer.toUpperCase();

    const result = new Array(guess.length).fill('absent');
    const answerLetters = answer.split('');
    const letterCounts = {};

    // Count letters in answer
    answerLetters.forEach(letter => {
      letterCounts[letter] = (letterCounts[letter] || 0) + 1;
    });

    // First pass: mark correct letters
    for (let i = 0; i < guess.length; i++) {
      if (guess[i] === answer[i]) {
        result[i] = 'correct';
        letterCounts[guess[i]]--;
      }
    }

    // Second pass: mark present letters
    for (let i = 0; i < guess.length; i++) {
      if (result[i] === 'absent' && letterCounts[guess[i]] > 0) {
        result[i] = 'present';
        letterCounts[guess[i]]--;
      }
    }

    return result;
  }

  /**
   * Simple hash function for deterministic word selection
   */
  hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash;
  }

  /**
   * Get fallback words in case JSON files fail to load
   */
  getFallbackWords(length) {
    const fallbacks = {
      4: ['GAME', 'WORD', 'PLAY', 'COOL', 'BEST', 'HELP', 'TEST', 'CODE'],
      5: ['GAMES', 'WORDS', 'PLAYS', 'SUPER', 'HELLO', 'WORLD', 'BRAIN', 'SMART'],
      6: ['GAMING', 'PLAYER', 'PUZZLE', 'CLEVER', 'ANSWER', 'GENIUS', 'MASTER', 'WINNER']
    };

    return fallbacks[length] || fallbacks[5];
  }

  /**
   * Get word list statistics
   */
  getStatistics() {
    return {
      loaded: this.loaded,
      wordCounts: {
        4: this.wordLists[4].length,
        5: this.wordLists[5].length,
        6: this.wordLists[6].length,
        valid: this.validWords.size
      }
    };
  }

  /**
   * Get days until next daily word
   */
  getTimeUntilNextDaily() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    tomorrow.setUTCHours(0, 0, 0, 0);

    const diff = tomorrow - now;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { hours, minutes, seconds, totalMs: diff };
  }
}

// Export singleton instance
const wordManager = new WordManager();
