/** One resolved hunk from a provider's edit result, carrying true file ranges. */
export type NativeChatEditPatchHunk = {
  oldStart: number
  oldLines: number
  newStart: number
  newLines: number
  /** Signed unified rows, as the provider emitted them. */
  lines: string[]
}

/** Provider-resolved file hunks: Claude attaches them to results; Codex resolves ranges in its patch before sending. */
export type NativeChatEditPatch = {
  filePath?: string
  hunks: NativeChatEditPatchHunk[]
}

/** The result returned to the agent for a prior tool call. */
export type NativeChatToolResultBlock = {
  type: 'tool-result'
  output: string
  isError?: boolean
  isInterrupted?: boolean
  durationMs?: number
  /** The call this result answers, when the producer knows it; otherwise pairing is positional. */
  callId?: string
  /** Present only for edit tools whose result reported resolved hunks. */
  editPatch?: NativeChatEditPatch
  /** The journal item to fetch when `output` is only a head of what the tool returned. */
  fullOutputItemId?: string
}
