import axios from 'axios'

const API_URL = '/api/games/2048'

const game2048Service = {
  submitScore(score, maxTile) {
    return axios.post(`${API_URL}/score/`, {
      score,
      max_tile: maxTile,
    })
  },

  getLeaderboard() {
    return axios.get(`${API_URL}/leaderboard/`)
  },
}

export default game2048Service

let nextTileId = 1

const SIZE = 4

function createEmptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0))
}

function cloneTiles(tiles) {
  return tiles.map(tile => ({ ...tile }))
}

function randomInt(max) {
  return Math.floor(Math.random() * max)
}

export function buildBoardFromTiles(tiles) {
  const board = createEmptyBoard()

  for (const tile of tiles) {
    board[tile.row][tile.col] = tile.value
  }

  return board
}

function getEmptyCellsFromBoard(board) {
  const cells = []

  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (board[row][col] === 0) {
        cells.push({ row, col })
      }
    }
  }

  return cells
}

export function addRandomTile(tiles) {
  const board = buildBoardFromTiles(tiles)
  const emptyCells = getEmptyCellsFromBoard(board)

  if (!emptyCells.length) {
    return cloneTiles(tiles)
  }

  const cell = emptyCells[randomInt(emptyCells.length)]

  return [
    ...cloneTiles(tiles),
    {
      id: nextTileId++,
      value: Math.random() < 0.9 ? 2 : 4,
      row: cell.row,
      col: cell.col,
      isNew: true,
      isMerged: false,
    },
  ]
}

function resetTileFlags(tiles) {
  return tiles.map(tile => ({
    ...tile,
    isNew: false,
    isMerged: false,
  }))
}

function getTargetPosition(direction, fixedIndex, movingIndex) {
  if (direction === 'left') {
    return { row: fixedIndex, col: movingIndex }
  }

  if (direction === 'right') {
    return { row: fixedIndex, col: SIZE - 1 - movingIndex }
  }

  if (direction === 'up') {
    return { row: movingIndex, col: fixedIndex }
  }

  return { row: SIZE - 1 - movingIndex, col: fixedIndex }
}

function getLines(tiles, direction) {
  const lines = []

  if (direction === 'left' || direction === 'right') {
    for (let row = 0; row < SIZE; row += 1) {
      const line = tiles
        .filter(tile => tile.row === row)
        .sort((a, b) => (direction === 'left' ? a.col - b.col : b.col - a.col))

      lines.push(line)
    }

    return lines
  }

  for (let col = 0; col < SIZE; col += 1) {
    const line = tiles
      .filter(tile => tile.col === col)
      .sort((a, b) => (direction === 'up' ? a.row - b.row : b.row - a.row))

    lines.push(line)
  }

  return lines
}

function processLine(line, direction, fixedIndex) {
  const movingTiles = []
  const finalTiles = []

  let moved = false
  let scoreGain = 0
  let targetIndex = 0

  for (let i = 0; i < line.length; i += 1) {
    const current = { ...line[i] }
    const next = line[i + 1]
    const target = getTargetPosition(direction, fixedIndex, targetIndex)

    if (next && current.value === next.value) {
      const movingCurrent = {
        ...current,
        row: target.row,
        col: target.col,
        isNew: false,
        isMerged: false,
      }

      const movingNext = {
        ...next,
        row: target.row,
        col: target.col,
        isNew: false,
        isMerged: false,
      }

      movingTiles.push(movingCurrent, movingNext)

      finalTiles.push({
        id: nextTileId++,
        value: current.value * 2,
        row: target.row,
        col: target.col,
        isNew: false,
        isMerged: true,
      })

      scoreGain += current.value * 2

      if (
        current.row !== target.row ||
        current.col !== target.col ||
        next.row !== target.row ||
        next.col !== target.col
      ) {
        moved = true
      }

      targetIndex += 1
      i += 1
      continue
    }

    const movingCurrent = {
      ...current,
      row: target.row,
      col: target.col,
      isNew: false,
      isMerged: false,
    }

    movingTiles.push(movingCurrent)
    finalTiles.push(movingCurrent)

    if (current.row !== target.row || current.col !== target.col) {
      moved = true
    }

    targetIndex += 1
  }

  return {
    movingTiles,
    finalTiles,
    scoreGain,
    moved,
  }
}

export function prepareMove(tiles, direction) {
  const cleanedTiles = resetTileFlags(cloneTiles(tiles))
  const lines = getLines(cleanedTiles, direction)

  let movingTiles = []
  let finalTiles = []
  let scoreGain = 0
  let moved = false

  for (let fixedIndex = 0; fixedIndex < lines.length; fixedIndex += 1) {
    const processed = processLine(lines[fixedIndex], direction, fixedIndex)

    movingTiles = [...movingTiles, ...processed.movingTiles]
    finalTiles = [...finalTiles, ...processed.finalTiles]
    scoreGain += processed.scoreGain

    if (processed.moved) {
      moved = true
    }
  }

  if (!moved) {
    return {
      moved: false,
      movingTiles: cleanedTiles,
      finalTiles: cleanedTiles,
      scoreGain: 0,
      board: buildBoardFromTiles(cleanedTiles),
    }
  }

  const finalTilesWithRandom = addRandomTile(finalTiles)

  return {
    moved: true,
    movingTiles,
    finalTiles: finalTilesWithRandom,
    scoreGain,
    board: buildBoardFromTiles(finalTilesWithRandom),
  }
}

export function createInitialGameState() {
  let tiles = []

  tiles = addRandomTile(tiles)
  tiles = addRandomTile(tiles)

  return {
    tiles,
    board: buildBoardFromTiles(tiles),
    score: 0,
    isMoving: false,
    isGameOver: false,
    hasWon: false,
  }
}

export function canMove(board) {
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const value = board[row][col]

      if (value === 0) return true
      if (col < SIZE - 1 && board[row][col + 1] === value) return true
      if (row < SIZE - 1 && board[row + 1][col] === value) return true
    }
  }

  return false
}

export function getMaxTile(board) {
  let max = 0

  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (board[row][col] > max) {
        max = board[row][col]
      }
    }
  }

  return max
}

export function hasWon(board) {
  return getMaxTile(board) >= 2048
}
