import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { BrowserWindow, ipcMain } from 'electron'
import { expect, it, vi } from 'vitest'
import { Store } from '../../persistence/loading-store/store'
import { closeTestStores, createSqliteTestStore } from '../../persistence/persistence-test-harness'
import { registerRepoCreationHandlers } from './repo-creation-handlers'

vi.mock('electron', () => ({
  ipcMain: { handle: vi.fn() },
  BrowserWindow: class {}
}))
vi.mock('./repos-changed-notification', () => ({ notifyReposChanged: () => undefined }))
vi.mock('./repo-added-telemetry', () => ({ emitRepoAdded: () => undefined }))

it('registers a populated General folder without modifying its files', async () => {
  const sandbox = await realpath(await mkdtemp(join(tmpdir(), 'orca-general-')))
  try {
    const parent = join(sandbox, '.orca-general')
    const dir = join(parent, 'General')
    const note = join(dir, 'notes.md')
    await mkdir(dir, { recursive: true })
    await writeFile(note, 'Keep this note')
    const store = createSqliteTestStore(Store, { dataFile: join(sandbox, 'profile', 'data.json') })
    store.updateSettings({ workspaceDir: sandbox })
    registerRepoCreationHandlers(new BrowserWindow(), store, () => undefined)
    const create = vi
      .mocked(ipcMain.handle)
      .mock.calls.find(([channel]) => channel === 'repos:create')?.[1]
    expect(create).toBeDefined()
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: repos:create never reads the Electron event.
    const event = {} as Electron.IpcMainInvokeEvent

    await expect(
      create?.(event, { parentPath: sandbox, name: '.orca-general', kind: 'folder' })
    ).resolves.toMatchObject({
      errorCode: 'targetNotEmpty'
    })
    await expect(
      create?.(event, { parentPath: parent, name: 'General', kind: 'folder' })
    ).resolves.toMatchObject({
      repo: { path: dir, kind: 'folder' }
    })
    expect(store.getRepos()).toMatchObject([{ path: dir, kind: 'folder' }])
    expect(await readFile(note, 'utf8')).toBe('Keep this note')
  } finally {
    await closeTestStores()
    await rm(sandbox, { recursive: true, force: true, maxRetries: 3 })
  }
})
