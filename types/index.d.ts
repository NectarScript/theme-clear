export type ThemeChoice = {
  /** The theme this session shows, by its own choice or its project's; absent, none. */
  applied?: string
  /**
   * Whose choice `applied` is: this session's own, or its project's. A session's own choice stays
   * at every later start; any other follows the project. Absent in a choice kept before this was.
   */
  scope?: 'session' | 'project'
  /** A theme shown for a look only, until it is applied or the look ends. */
  preview?: string
  /** The card shows above the prompt: the surface draws no placed rows yet. */
  cardInBand?: boolean
  /** The placed card was put away: the hook that draws it passes until the command shows it again. */
  cardAway?: boolean
  /** The newest placed card's id: each /custom-theme places a new card at the end, and only this one draws. */
  cardId?: string
  /** How clear the glass over the scene is, shared by every chat: the card marks it. Absent, clear. */
  clarity?: 'clear' | 'tint' | 'frosted'
  /** Whether day/night is on, shared by every chat: the card marks it. Absent, off. */
  /** Whether day/night is on, shared by every chat: the card marks it. Absent, off. */
  dayNight?: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'theme-clear': { choice: Shaped<ThemeChoice> }
  }
}
