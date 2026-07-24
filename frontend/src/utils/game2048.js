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

function addRandomTile(tiles) {
  const board = buildBoardFromTiles(tiles)
  const emptyCells = getEmptyCellsFromBoard(board)

  if (!emptyCells.length) {
    return cloneTiles(tiles)
  }

  const randomCell = emptyCells[randomInt(emptyCells.length)]
  const value = Math.random() < 0.9 ? 2 : 4

  return [
    ...cloneTiles(tiles),
    {
      id: nextTileId++,
      value,
      row: randomCell.row,
      col: randomCell.col,
      isNew: true,
      isMerged: false,
    },
  ]
}

function buildBoardFromTiles(tiles) {
  const board = createEmptyBoard()

  for (const tile of tiles) {
    board[tile.row][tile.col] = tile.value
  }

  return board
}

function resetAnimationFlags(tiles) {
  return tiles.map(tile => ({
    ...tile,
    isNew: false,
    isMerged: false,
  }))
}

function groupTilesByDirection(tiles, direction) {
  const groups = []

  if (direction === 'left' || direction === 'right') {
    for (let row = 0; row < SIZE; row += 1) {
      let line = tiles.filter(tile => tile.row === row)

      line.sort((a, b) => {
        return direction === 'left' ? a.col - b.col : b.col - a.col
      })

      groups.push(line)
    }
  } else {
    for (let col = 0; col < SIZE; col += 1) {
      let line = tiles.filter(tile => tile.col === col)

      line.sort((a, b) => {
        return direction === 'up' ? a.row - b.row : b.row - a.row
      })

      groups.push(line)
    }
  }

  return groups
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

function processLine(line, direction, fixedIndex) {
  const resultTiles = []
  let scoreGain = 0
  let moved = false
  let targetIndex = 0

  for (let i = 0; i < line.length; i += 1) {
    const current = { ...line[i] }
    const next = line[i + 1]

    const targetPos = getTargetPosition(direction, fixedIndex, targetIndex)

    if (next && next.value === current.value) {
      const mergedTile = {
        id: nextTileId++,
        value: current.value * 2,
        row: targetPos.row,
        col: targetPos.col,
        isNew: false,
        isMerged: true,
      }

      if (
        current.row !== targetPos.row ||
        current.col !== targetPos.col ||
        next.row !== targetPos.row ||
        next.col !== targetPos.col
      ) {
        moved = true
      }

      resultTiles.push(mergedTile)
      scoreGain += mergedTile.value
      targetIndex += 1
      i += 1
      continue
    }

    if (current.row !== targetPos.row || current.col !== targetPos.col) {
      moved = true
    }

    current.row = targetPos.row
    current.col = targetPos.col
    current.isNew = false
    current.isMerged = false

    resultTiles.push(current)
    targetIndex += 1
  }

  return {
    lineTiles: resultTiles,
    scoreGain,
    moved,
  }
}

export function moveTiles(tiles, direction) {
  const cleanedTiles = resetAnimationFlags(cloneTiles(tiles))
  const groups = groupTilesByDirection(cleanedTiles, direction)

  let nextTiles = []
  let totalScoreGain = 0
  let moved = false

  for (let fixedIndex = 0; fixedIndex < groups.length; fixedIndex += 1) {
    const processed = processLine(groups[fixedIndex], direction, fixedIndex)

    nextTiles = [...nextTiles, ...processed.lineTiles]
    totalScoreGain += processed.scoreGain

    if (processed.moved) {
      moved = true
    }
  }

  nextTiles = nextTiles.map(tile => {
    const { _merged, ...rest } = tile
    return rest
  })

  if (!moved) {
    return {
      moved: false,
      scoreGain: 0,
      tiles: cleanedTiles,
      board: buildBoardFromTiles(cleanedTiles),
    }
  }

  nextTiles = addRandomTile(nextTiles)
  const board = buildBoardFromTiles(nextTiles)

  return {
    moved: true,
    scoreGain: totalScoreGain,
    tiles: nextTiles,
    board,
  }
}

export function createInitialGameState() {
  let tiles = []
  tiles = addRandomTile(tiles)
  tiles = addRandomTile(tiles)

  return {
    tiles,
    board: buildBoardFromTiles(tiles),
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
