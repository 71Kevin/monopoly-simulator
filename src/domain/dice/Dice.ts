/** A die that can be rolled to produce a random number of spaces to move. */
export interface Dice {
  /** Rolls the die and returns the resulting face value. */
  roll(): number;
}
