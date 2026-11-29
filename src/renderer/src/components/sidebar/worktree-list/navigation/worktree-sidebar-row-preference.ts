import { isPinnedSectionKey } from '../../../../../../shared/sidebar-list/custom-pinned-groups'
import {
  getFolderWorkspaceHostIdentity,
  getFolderWorkspaceWorktree
} from '../../../../../../shared/folder-workspaces/folder-workspace-worktree'
import type { Worktree } from '../../../../../../shared/worktree/types'
import { getWorktreeHostIdentity } from '../../../../../../shared/worktree/host-qualified-identity'
import type { HostSectionRow } from '../../../../../../shared/sidebar-list/hosts/host-section-rows'
import type {
  PinnedWorktreeDisplayPolicy,
  WorktreeRow
} from '../../../../../../shared/sidebar-list/row-types'

export function getPreferredWorktreeRows(
  rows: readonly WorktreeRow[],
  pinnedDisplayPolicy: PinnedWorktreeDisplayPolicy
): WorktreeRow[] {
  // Navigation/selection treat pinned duplicates as one workspace, preferring a visible natural-group occurrence.
  if (pinnedDisplayPolicy === 'single-location') {
    const seen = new Set<string>()
    return rows.filter((row) => {
      const identity = getWorktreeHostIdentity(row.worktree)
      if (seen.has(identity)) {
        return false
      }
      seen.add(identity)
      return true
    })
  }

  const preferredRows: WorktreeRow[] = []
  const seen = new Set<string>()
  for (const row of rows) {
    const identity = getWorktreeHostIdentity(row.worktree)
    if (isPinnedSectionKey(row.sectionKey) || seen.has(identity)) {
      continue
    }
    preferredRows.push(row)
    seen.add(identity)
  }
  for (const row of rows) {
    const identity = getWorktreeHostIdentity(row.worktree)
    if (seen.has(identity)) {
      continue
    }
    preferredRows.push(row)
    seen.add(identity)
  }
  return preferredRows
}

export type RenderedWorkspaceRow = Pick<WorktreeRow, 'worktree' | 'repo' | 'rowKey'>

function forEachRenderedWorkspaceRow(
  rows: readonly HostSectionRow[],
  pinnedDisplayPolicy: PinnedWorktreeDisplayPolicy,
  visitItem: (row: WorktreeRow) => void,
  visitFolderWorkspace: (row: Extract<HostSectionRow, { type: 'folder-workspace' }>) => void
): void {
  let nonPinnedIdentities: Set<string> | null = null
  if (pinnedDisplayPolicy !== 'single-location') {
    let hasPinned = false
    for (const row of rows) {
      if (row.type === 'item' && isPinnedSectionKey(row.sectionKey)) {
        hasPinned = true
        break
      }
    }
    if (hasPinned) {
      nonPinnedIdentities = new Set<string>()
      for (const row of rows) {
        if (row.type === 'item' && !isPinnedSectionKey(row.sectionKey)) {
          nonPinnedIdentities.add(getWorktreeHostIdentity(row.worktree))
        }
      }
    }
  }

  const emitted = new Set<string>()
  for (const row of rows) {
    if (row.type === 'item') {
      const identity = getWorktreeHostIdentity(row.worktree)
      if (
        nonPinnedIdentities !== null &&
        isPinnedSectionKey(row.sectionKey) &&
        nonPinnedIdentities.has(identity)
      ) {
        continue
      }
      if (emitted.has(identity)) {
        continue
      }
      emitted.add(identity)
      visitItem(row)
    } else if (row.type === 'folder-workspace') {
      visitFolderWorkspace(row)
    }
  }
}

export function getRenderedWorkspaceRowsInSidebarOrder(
  rows: readonly HostSectionRow[],
  pinnedDisplayPolicy: PinnedWorktreeDisplayPolicy
): RenderedWorkspaceRow[] {
  const renderedRows: RenderedWorkspaceRow[] = []
  forEachRenderedWorkspaceRow(
    rows,
    pinnedDisplayPolicy,
    (row) => {
      renderedRows.push({ worktree: row.worktree, repo: row.repo, rowKey: row.rowKey })
    },
    (row) => {
      renderedRows.push({
        worktree: getFolderWorkspaceWorktree(row.folderWorkspace),
        repo: undefined,
        rowKey: getFolderWorkspaceHostIdentity(row.folderWorkspace)
      })
    }
  )
  return renderedRows
}

export function getRenderedWorktreesInSidebarOrder(
  rows: readonly HostSectionRow[],
  pinnedDisplayPolicy: PinnedWorktreeDisplayPolicy
): Worktree[] {
  const renderedWorktrees: Worktree[] = []
  forEachRenderedWorkspaceRow(
    rows,
    pinnedDisplayPolicy,
    (row) => {
      renderedWorktrees.push(row.worktree)
    },
    (row) => {
      renderedWorktrees.push(getFolderWorkspaceWorktree(row.folderWorkspace))
    }
  )
  return renderedWorktrees
}
