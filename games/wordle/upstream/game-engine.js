/**
 * Game Engine
 *
 * Core game logic and state management for Word Guess Game.
 *
 * @version 1.0.0
 */

class GameEngine {
  constructor() {
    this.state = null;
    this.currentInput = '';
    this.eventHandlers = {};
    this.isProcessing = false;
  }

  /**
   * Initialize a new game
   */
  async initGame(mode = 'daily', wordLength = 5) {
    const today = storage.getTodayString();

    // Check if daily mode game exists for today
    if (mode === 'daily') {
      const savedState = storage.getGameState();

      // If there's a saved daily game from today with same word length, load it
      if (savedState &&
          savedState.mode === 'daily' &&
          savedState.dailyDate === today &&
          savedState.wordLength === wordLength) {
        this.state = savedState;
        this.currentInput = '';
        this.emit('gameLoaded', this.state);
        return this.state;
      }

      // If daily is complete today but different word length requested, block it
      if (storage.isDailyCompleteToday() && savedState && savedState.dailyDate === today) {
        this.state = savedState;
        this.emit('gameLoaded', this.state);
        return this.state;
      }
    }

    // Get the target word
    let answer;
    if (mode === 'daily') {
      answer = wordManager.getDailyWord(wordLength);
    } else {
      answer = wordManager.getRandomWord(wordLength);
    }

    // Initialize game state
    this.state = {
      mode: mode,
      wordLength: wordLength,
      guesses: [],
      currentRow: 0,
      currentCol: 0,
      gameStatus: 'playing', // 'playing', 'won', 'lost'
      answer: answer,
      lastPlayed: Date.now(),
      dailyDate: mode === 'daily' ? today : null, // Track which day this daily game is for
      keyboardState: {} // Tracks letter states for keyboard
    };

    // Save initial state
    storage.saveGameState(this.state);
    this.emit('gameStarted', this.state);

    return this.state;
  }

  /**
   * Load existing game from storage
   */
  loadGame() {
    const savedState = storage.getGameState();

    if (savedState && savedState.answer) {
      this.state = savedState;
      this.emit('gameLoaded', this.state);
      return this.state;
    }

    return null;
  }

  /**
   * Add a letter to the current guess
   */
  addLetter(letter) {
    if (!this.state || this.state.gameStatus !== 'playing' || this.isProcessing) {
      return false;
    }

    if (this.state.currentCol >= this.state.wordLength) {
      return false; // Row is full
    }

    this.currentInput += letter.toUpperCase();
    this.state.currentCol++;

    this.emit('letterAdded', {
      letter: letter.toUpperCase(),
      row: this.state.currentRow,
      col: this.state.currentCol - 1
    });

    return true;
  }

  /**
   * Remove the last letter from current guess
   */
  removeLetter() {
    if (!this.state || this.state.gameStatus !== 'playing' || this.isProcessing) {
      return false;
    }

    if (this.state.currentCol === 0) {
      return false; // Nothing to remove
    }

    this.currentInput = this.currentInput.slice(0, -1);
    this.state.currentCol--;

    this.emit('letterRemoved', {
      row: this.state.currentRow,
      col: this.state.currentCol
    });

    return true;
  }

  /**
   * Submit the current guess
   */
  async submitGuess() {
    if (!this.state || this.state.gameStatus !== 'playing' || this.isProcessing) {
      return { success: false, error: 'Game not active' };
    }

    // Check if row is complete
    if (this.state.currentCol !== this.state.wordLength) {
      this.emit('invalidGuess', { error: 'Not enough letters' });
      return { success: false, error: 'Not enough letters' };
    }

    // Validate word
    if (!wordManager.isValidWord(this.currentInput)) {
      this.emit('invalidGuess', { error: 'Not in word list' });
      this.shake(this.state.currentRow);
      return { success: false, error: 'Not in word list' };
    }

    this.isProcessing = true;

    // Evaluate the guess
    const evaluation = wordManager.evaluateGuess(this.currentInput, this.state.answer);

    // Store the guess
    const guess = {
      word: this.currentInput,
      evaluation: evaluation
    };

    this.state.guesses.push(guess);

    // Update keyboard state
    this.updateKeyboardState(this.currentInput, evaluation);

    // Emit guess submitted event
    this.emit('guessSubmitted', {
      guess: guess,
      row: this.state.currentRow
    });

    // Check win condition
    const isWin = this.currentInput === this.state.answer;

    if (isWin) {
      this.state.gameStatus = 'won';
      statisticsManager.recordWin(this.state.currentRow + 1);

      if (this.state.mode === 'daily') {
        storage.markDailyComplete();
      }

      // Delay to show final tile flips
      setTimeout(() => {
        this.emit('gameWon', {
          guessCount: this.state.currentRow + 1,
          answer: this.state.answer
        });
      }, CONFIG.game.animationDuration * this.state.wordLength + 500);

    } else if (this.state.currentRow >= CONFIG.game.maxAttempts - 1) {
      // Game lost
      this.state.gameStatus = 'lost';
      statisticsManager.recordLoss();

      if (this.state.mode === 'daily') {
        storage.markDailyComplete();
      }

      // Delay to show final tile flips
      setTimeout(() => {
        this.emit('gameLost', {
          answer: this.state.answer
        });
      }, CONFIG.game.animationDuration * this.state.wordLength + 500);

    } else {
      // Continue to next row
      this.state.currentRow++;
      this.state.currentCol = 0;
    }

    // Reset current input
    this.currentInput = '';

    // Save state
    storage.saveGameState(this.state);

    this.isProcessing = false;

    return { success: true, evaluation: evaluation, isWin: isWin };
  }

  /**
   * Update keyboard state based on guess evaluation
   */
  updateKeyboardState(word, evaluation) {
    for (let i = 0; i < word.length; i++) {
      const letter = word[i];
      const result = evaluation[i];

      const currentState = this.state.keyboardState[letter];

      // Priority: correct > present > absent
      if (result === 'correct') {
        this.state.keyboardState[letter] = 'correct';
      } else if (result === 'present' && currentState !== 'correct') {
        this.state.keyboardState[letter] = 'present';
      } else if (!currentState) {
        this.state.keyboardState[letter] = result;
      }
    }
  }

  /**
   * Trigger shake animation for invalid guess
   */
  shake(row) {
    this.emit('shake', { row });
  }

  /**
   * Get current game state
   */
  getState() {
    return this.state;
  }

  /**
   * Reset current game
   */
  resetGame() {
    this.currentInput = '';
    this.state = null;
    storage.remove('gameState');
    this.emit('gameReset');
  }

  /**
   * Event system - register event handler
   */
  on(event, handler) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  /**
   * Event system - emit event
   */
  emit(event, data) {
    if (this.eventHandlers[event]) {
      this.eventHandlers[event].forEach(handler => handler(data));
    }
  }

  /**
   * Get current input
   */
  getCurrentInput() {
    return this.currentInput;
  }

  /**
   * Check if game is active
   */
  isActive() {
    return this.state && this.state.gameStatus === 'playing';
  }
}

// Export singleton instance
const gameEngine = new GameEngine();
