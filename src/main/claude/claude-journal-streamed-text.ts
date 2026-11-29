import type { ClaudeJournalTranslatorDeps } from './structured/journal/claude-journal-translator-contract'
import type { AgentJournalTurnScope } from '../../shared/agent-session/journal/agent-session-journal-turn-scope'
import { createClaudeStreamedTextCheckpoints } from './structured/journal/claude-streamed-text-checkpoints'
import { claudeStreamingMessageBody } from './structured/journal/claude-structured-item-translation'

export function createClaudeJournalStreamedText(
  deps: ClaudeJournalTranslatorDeps,
  producer: Parameters<typeof createClaudeStreamedTextCheckpoints>[0]['producer'],
  turnScope: () => AgentJournalTurnScope
) {
  return createClaudeStreamedTextCheckpoints({
    ...(deps.coalesceMs === undefined ? {} : { coalesceMs: deps.coalesceMs }),
    ...(deps.schedule ? { schedule: deps.schedule } : {}),
    producer,
    sink: deps.sink,
    liveBody: (text) => claudeStreamingMessageBody(text),
    persist: (identity, text, options, ended, onCommitted) => {
      const scoped = { ...options, turnScope: turnScope(), ...(ended ? { lifecycle: true } : {}) }
      deps.sink.appendItem(identity, claudeStreamingMessageBody(text), scoped, onCommitted)
      deps.sink.publish()
    }
  })
}
