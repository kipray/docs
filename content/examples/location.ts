// Illustrative data for the design document. No wire format has been chosen.
export interface SourceLocation {
  /** File path relative to the root of the active worktree. */
  path: string
  /** One-based line number of the function declaration. */
  line: number
}
