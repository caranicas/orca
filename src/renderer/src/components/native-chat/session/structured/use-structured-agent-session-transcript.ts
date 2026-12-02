import { useMemo } from 'react'
import type {
  AgentJournalRenderItem,
  AgentJournalSubmission
} from '../../../../../../shared/agent-session/journal/agent-session-journal-types'
import type { RuntimeClientTarget } from '../../../../../../shared/remote-runtime/host-catalog/runtime-client-target'
import { withNativeChatCutTurnNotices } from '../../../../../../shared/native-chat/transcript/turns/native-chat-cut-turn-notice'
import { useNativeChatContextClearFloor } from '../../conversation/projection/use-native-chat-context-clear-floor'
import { useStructuredAgentSessionMessages } from '../../conversation/projection/use-structured-agent-session-messages'
import type { NativeChatOlderPageResult } from '../../viewport/history/native-chat-pagination'
import type { useStructuredAgentSessionTranscriptPending } from './delivery/use-structured-agent-session-transcript-pending'
import { useStructuredAgentSessionHistoryWindow } from './read/use-structured-agent-session-history-window'

type TranscriptPending = ReturnType<typeof useStructuredAgentSessionTranscriptPending>
const NO_PENDING: TranscriptPending = []

type Paging = {
  hasOlder: boolean
  loadingOlder: boolean
  olderHistoryGeneration: number
  loadOlder: () => Promise<NativeChatOlderPageResult>
}

export function useStructuredTranscriptWindow(
  target: RuntimeClientTarget,
  sessionId: string,
  epoch: string | null,
  items: readonly AgentJournalRenderItem[]
) {
  const window = useStructuredAgentSessionHistoryWindow(target, sessionId, epoch)
  const contextClear = useNativeChatContextClearFloor(epoch, window.state?.items ?? items)
  return { window, contextClear }
}

/** The rows the transcript draws: the live tail with its pending sends, or an older window alone. */
export function useStructuredAgentSessionTranscript({
  window,
  contextClear,
  agentName,
  live
}: ReturnType<typeof useStructuredTranscriptWindow> & {
  agentName: string
  live: Paging & {
    submissions: AgentJournalSubmission[]
    pending: TranscriptPending
  }
}) {
  const shown = window.state
  // Project since the latest /clear and add a notice only for cut turns without an explaining row.
  const transcriptItems = useMemo(
    () => withNativeChatCutTurnNotices(contextClear.rows, { agentName }),
    [agentName, contextClear.rows]
  )
  const submissions = shown?.submissions ?? live.submissions
  const messages = useStructuredAgentSessionMessages(
    transcriptItems,
    shown ? NO_PENDING : live.pending,
    submissions
  )
  const paging: Paging = shown
    ? {
        hasOlder: shown.hasOlder,
        loadingOlder: window.loadingOlder,
        // Negative: keyed apart from the live tail's pages, so a window's paging starts fresh.
        olderHistoryGeneration: -window.generation,
        loadOlder: window.loadOlder
      }
    : live
  return {
    contextClear,
    transcriptItems,
    messages,
    submissions,
    paging: {
      hasOlder: paging.hasOlder,
      loadingOlder: paging.loadingOlder,
      olderHistoryGeneration: paging.olderHistoryGeneration,
      loadOlder: paging.loadOlder
    },
    historyWindow: { open: window.open, returnToLive: window.returnToLive, shown: shown !== null }
  }
}
