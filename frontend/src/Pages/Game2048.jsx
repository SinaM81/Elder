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
  const [scoreSaveState, setScoreSaveState] = useState({
    status: 'idle',
    message: '',
  })
  const gameRef = useRef(game)
  const moveTimerRef = useRef(null)
  const touchStart = useRef({ x: 0, y: 0 })
  const savedScoreRef = useRef(null)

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
  const saveScore = useCallback(async currentGame => {
    if (!currentGame.score || currentGame.isMoving) {
      return
    }

    const maxTile = getMaxTile(currentGame.board)
    const scoreKey = `${currentGame.score}-${maxTile}`

    if (savedScoreRef.current === scoreKey) {
      return
    }

    setScoreSaveState({ status: 'saving', message: 'در حال ذخیره امتیاز...' })

    try {
      await game2048Service.submitScore(currentGame.score, maxTile)
      savedScoreRef.current = scoreKey
      setScoreSaveState({ status: 'saved', message: 'امتیاز شما ذخیره شد.' })
    } catch {
      setScoreSaveState({
        status: 'error',
        message: 'ذخیره امتیاز انجام نشد. دوباره تلاش کنید.',
      })
    }
  }, [])

  useEffect(() => {
    if (game.isGameOver) {
      saveScore(game)
    }
  }, [game, saveScore])

  const resetGame = useCallback(() => {
    if (moveTimerRef.current) {
      clearTimeout(moveTimerRef.current)
    }

    setGame(createInitialGameState())
    savedScoreRef.current = null
    setScoreSaveState({ status: 'idle', message: '' })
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

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => saveScore(game)}
          disabled={!game.score || game.isMoving || scoreSaveState.status === 'saving'}
          className="flex-1 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {scoreSaveState.status === 'saving' ? 'در حال ذخیره...' : 'ذخیره امتیاز'}
        </button>
        {scoreSaveState.message && (
          <p
            className={`text-xs font-bold ${
              scoreSaveState.status === 'error' ? 'text-red-600' : 'text-emerald-700'
            }`}
            role="status"
          >
            {scoreSaveState.message}
          </p>
        )}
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
