// Remembers window positions and desktop settings in a small file, next to the
// dashboard's own data. Losing it would only reset those.
import { app } from 'electron'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'

/**
 * @typedef {object} State
 * @property {boolean} minimiseToTray
 * @property {boolean} floatingTimer
 * @property {{ bounds: Electron.Rectangle | null, maximized: boolean }} mainWindow
 * @property {{ x: number, y: number } | null} timerWindow
 */

const getFile = () => path.join(app.getPath('userData'), 'desktop.json')

/** @returns {State} */
export function loadState() {
  /** @type {any} */
  let saved = {}
  try {
    saved = JSON.parse(readFileSync(getFile(), 'utf8')) ?? {}
  } catch {
    // First run, or the file is damaged. Start with the defaults.
  }
  const { bounds, maximized } = saved.mainWindow ?? {}
  const timer = saved.timerWindow
  return {
    minimiseToTray: saved.minimiseToTray === true,
    floatingTimer: saved.floatingTimer === true,
    mainWindow: {
      bounds: areWhole(bounds?.x, bounds?.y, bounds?.width, bounds?.height) ? bounds : null,
      maximized: maximized === true,
    },
    timerWindow: areWhole(timer?.x, timer?.y) ? timer : null,
  }
}

/** @param {State} state */
export function saveState(state) {
  try {
    const file = getFile()
    mkdirSync(path.dirname(file), { recursive: true })
    // Write a new file, then swap it in, so a crash can't leave half a file.
    writeFileSync(`${file}.new`, JSON.stringify(state, null, 2))
    renameSync(`${file}.new`, file)
  } catch (error) {
    console.error('Could not save window settings', error)
  }
}

/** @param {unknown[]} values */
function areWhole(...values) {
  return values.every(Number.isInteger)
}
