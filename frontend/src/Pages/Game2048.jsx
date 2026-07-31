import { useCallback, useEffect, useRef, useState } from 'react'
import Tile from '../component/Games/Tile'
import game2048Service, {
  canMove,
  createInitialGameState,
  hasWon,
  prepareMove,
  getMaxTile,
} from '../utils/game2048'
const MOVE_ANIMATION_MS = 150

const directionByKey = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  W: 'up',
  s: 'down',
  S: 'down',
  a: 'left',
  A: 'left',
  d: 'right',
  D: 'right',
}

function Game2048() {
  const [game, setGame] = useState(() => createInitialGameState())
  const gameRef = useRef(game)
  const moveTimerRef = useRef(null)
  const touchStart = useRef({ x: 0, y: 0 })
  const scoreSyncTimerRef = useRef(null)
  const lastSyncedScoreRef = useRef(0)
  useEffect(() => {
    if (!game.score || game.score <= lastSyncedScoreRef.current) {
      return
    }

    if (scoreSyncTimerRef.current) {
      clearTimeout(scoreSyncTimerRef.current)
    }

    scoreSyncTimerRef.current = setTimeout(async () => {
      try {
        const maxTile = getMaxTile(game.board)

        await game2048Service.submitScore(game.score, maxTile)
        lastSyncedScoreRef.current = game.score
      } catch (error) {
        console.error('Score sync error:', error)
      }
    }, 600)

    return () => {
      if (scoreSyncTimerRef.current) {
        clearTimeout(scoreSyncTimerRef.current)
      }
    }
  }, [game.score, game.board])

  useEffect(() => {
    gameRef.current = game
  }, [game])

  useEffect(() => {
    return () => {
      if (moveTimerRef.current) {
        clearTimeout(moveTimerRef.current)
      }
    }
  }, [])
  // در Game2048.jsx
  useEffect(() => {
    if (game.isGameOver) {
      // ارسال امتیاز به بک‌اند
      fetch('/api/score/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: game.score }),
      }).catch(console.error)
    }
  }, [game.isGameOver, game.score])

  const resetGame = useCallback(() => {
    if (moveTimerRef.current) {
      clearTimeout(moveTimerRef.current)
    }

    setGame(createInitialGameState())
  }, [])

  const handleMove = useCallback(direction => {
    const currentGame = gameRef.current

    if (currentGame.isMoving || currentGame.isGameOver) {
      return
    }

    const move = prepareMove(currentGame.tiles, direction)

    if (!move.moved) {
      return
    }
    // متغیرهای نگهدارنده مختصات تاچ

    const movingBoard = currentGame.board

    setGame(prev => ({
      ...prev,
      tiles: move.movingTiles,
      board: movingBoard,
      isMoving: true,
    }))

    moveTimerRef.current = setTimeout(() => {
      const nextBoard = move.board
      const nextScore = currentGame.score + move.scoreGain
      const nextHasWon = currentGame.hasWon || hasWon(nextBoard)
      const nextIsGameOver = !canMove(nextBoard)

      setGame(prev => ({
        ...prev,
        tiles: move.finalTiles,
        board: nextBoard,
        score: nextScore,
        hasWon: nextHasWon,
        isGameOver: nextIsGameOver,
        isMoving: false,
      }))
    }, MOVE_ANIMATION_MS)
  }, [])
  const handleTouchStart = e => {
    touchStart.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    }
  }

  const handleTouchEnd = e => {
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
    }

    const deltaX = touchEnd.x - touchStart.current.x
    const deltaY = touchEnd.y - touchStart.current.y

    // تشخیص جهت بر اساس بیشترین اختلاف
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // حرکت افقی
      if (Math.abs(deltaX) > 30) {
        // حداقل 30 پیکسل حرکت برای جلوگیری از تاچ اتفاقی
        handleMove(deltaX > 0 ? 'right' : 'left')
      }
    } else {
      // حرکت عمودی
      if (Math.abs(deltaY) > 30) {
        handleMove(deltaY > 0 ? 'down' : 'up')
      }
    }
  }

  useEffect(() => {
    function handleKeyDown(event) {
      const direction = directionByKey[event.key]

      if (!direction) {
        return
      }

      event.preventDefault()
      handleMove(direction)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleMove])

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 p-4" dir="rtl">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={resetGame}
          className="rounded-lg bg-[#8f7a66] px-4 py-2 text-sm font-bold text-white"
        >
          بازی جدید
        </button>

        <div className="rounded-lg bg-[#bbada0] px-4 py-2 text-center text-white">
          <div className="text-xs font-bold">امتیاز</div>
          <div className="text-xl font-black">{game.score}</div>
        </div>
      </div>

      <div
        className="relative aspect-square w-full rounded-2xl bg-[#bbada0] p-3 shadow-xl"
        dir="ltr"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="grid h-full w-full grid-cols-4 grid-rows-4 gap-3">
          {Array.from({ length: 16 }).map((_, index) => (
            <div key={index} className="rounded-2xl bg-[#cdc1b4]" />
          ))}
        </div>

        <div className="absolute inset-3">
          {game.tiles.map(tile => (
            <Tile key={tile.id} tile={tile} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2" dir="ltr">
        <div />
        <button
          type="button"
          onClick={() => handleMove('up')}
          className="rounded-lg bg-[#8f7a66] py-3 font-black text-white"
        >
          ↑
        </button>
        <div />

        <button
          type="button"
          onClick={() => handleMove('left')}
          className="rounded-lg bg-[#8f7a66] py-3 font-black text-white"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => handleMove('down')}
          className="rounded-lg bg-[#8f7a66] py-3 font-black text-white"
        >
          ↓
        </button>
        <button
          type="button"
          onClick={() => handleMove('right')}
          className="rounded-lg bg-[#8f7a66] py-3 font-black text-white"
        >
          →
        </button>
      </div>

      {game.hasWon && (
        <div className="rounded-lg bg-emerald-600 p-3 text-center font-bold text-white">
          برنده شدی
        </div>
      )}

      {game.isGameOver && (
        <div className="rounded-lg bg-red-600 p-3 text-center font-bold text-white">
          بازی تمام شد
        </div>
      )}
    </div>
  )
}

export default Game2048
