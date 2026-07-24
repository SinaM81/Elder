import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { canMove, createInitialGameState, getMaxTile, hasWon, moveTiles } from '../utils/game2048'
import { get2048Leaderboard, submit2048Score } from '../Services/gameApi'
import Tile from '../component/Games/Tile'

function Game2048() {
  const [game, setGame] = useState(() => createInitialGameState())
  const [score, setScore] = useState(0)
  const [moves, setMoves] = useState(0)

  const [bestScore, setBestScore] = useState(() => {
    return Number(localStorage.getItem('game2048_best_score') || 0)
  })

  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [leaderboard, setLeaderboard] = useState([])

  const startTimeRef = useRef(Date.now())
  const scoreSavedRef = useRef(false)
  const touchStartRef = useRef(null)

  const board = game.board

  const maxTile = useMemo(() => {
    return getMaxTile(board)
  }, [board])

  const durationSeconds = useMemo(() => {
    return Math.floor((Date.now() - startTimeRef.current) / 1000)
  }, [score, moves, gameOver])

  const loadLeaderboard = useCallback(async () => {
    try {
      const data = await get2048Leaderboard()
      setLeaderboard(Array.isArray(data) ? data : data.results || [])
    } catch (error) {
      console.error('Leaderboard error:', error)
    }
  }, [])

  useEffect(() => {
    loadLeaderboard()
  }, [loadLeaderboard])

  const saveScore = useCallback(
    async (completed = false) => {
      if (scoreSavedRef.current) return
      if (score <= 0) return

      try {
        scoreSavedRef.current = true
        setIsSaving(true)
        setSaveMessage('در حال ذخیره امتیاز...')

        const payload = {
          score,
          best_tile: getMaxTile(board),
          moves,
          duration_seconds: Math.floor((Date.now() - startTimeRef.current) / 1000),
          board_snapshot: board,
          completed,
        }

        await submit2048Score(payload)

        setSaveMessage('امتیاز شما با موفقیت ذخیره شد.')
        await loadLeaderboard()
      } catch (error) {
        console.error('Save score error:', error)
        scoreSavedRef.current = false
        setSaveMessage('ذخیره امتیاز انجام نشد.')
      } finally {
        setIsSaving(false)
      }
    },
    [board, loadLeaderboard, moves, score]
  )

  const handleMove = useCallback(
    direction => {
      if (gameOver) return

      const result = moveTiles(game.tiles, direction)

      if (!result.moved) return

      const newScore = score + result.scoreGain
      const newMoves = moves + 1
      const newWon = hasWon(result.board)
      const newGameOver = !canMove(result.board)

      setGame({
        tiles: result.tiles,
        board: result.board,
      })

      setScore(newScore)
      setMoves(newMoves)

      if (newScore > bestScore) {
        setBestScore(newScore)
        localStorage.setItem('game2048_best_score', String(newScore))
      }

      if (newWon) {
        setWon(true)
      }

      if (newGameOver) {
        setGameOver(true)
      }
    },
    [bestScore, game.tiles, gameOver, moves, score]
  )

  useEffect(() => {
    if (gameOver) {
      saveScore(false)
    }
  }, [gameOver, saveScore])

  useEffect(() => {
    function handleKeyDown(event) {
      const keyDirectionMap = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      }

      const direction = keyDirectionMap[event.key]

      if (!direction) return

      event.preventDefault()
      handleMove(direction)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleMove])

  function restartGame() {
    const initialGame = createInitialGameState()

    setGame(initialGame)
    setScore(0)
    setMoves(0)
    setGameOver(false)
    setWon(false)
    setSaveMessage('')
    scoreSavedRef.current = false
    startTimeRef.current = Date.now()
  }

  function handleTouchStart(event) {
    const touch = event.touches[0]

    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
    }
  }

  function handleTouchEnd(event) {
    if (!touchStartRef.current) return

    const touch = event.changedTouches[0]

    const deltaX = touch.clientX - touchStartRef.current.x
    const deltaY = touch.clientY - touchStartRef.current.y

    const absDeltaX = Math.abs(deltaX)
    const absDeltaY = Math.abs(deltaY)

    const minSwipeDistance = 40

    if (absDeltaX < minSwipeDistance && absDeltaY < minSwipeDistance) {
      touchStartRef.current = null
      return
    }

    if (absDeltaX > absDeltaY) {
      handleMove(deltaX > 0 ? 'right' : 'left')
    } else {
      handleMove(deltaY > 0 ? 'down' : 'up')
    }

    touchStartRef.current = null
  }

  return (
    <main
      dir="rtl"
      className="
        min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100
        px-3 py-6 sm:px-6 lg:px-8
      "
    >
      <section className="mx-auto max-w-6xl">
        <header
          className="
            mb-6 rounded-3xl border border-white/80 bg-white/90
            p-5 shadow-xl shadow-slate-300/30 backdrop-blur
            sm:p-7
          "
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="mb-2 text-base font-bold text-blue-600">بازی فکری</p>

              <h1 className="text-3xl font-black text-slate-900 sm:text-4xl">بازی 2048</h1>

              <p className="mt-3 max-w-2xl leading-8 text-slate-600">
                خانه‌های هم‌عدد را با هم ترکیب کنید و تلاش کنید به عدد ۲۰۴۸ برسید. برای حرکت از
                کلیدهای جهت‌دار، لمس صفحه یا دکمه‌های پایین استفاده کنید.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:min-w-[380px]">
              <ScoreCard label="امتیاز" value={score} />
              <ScoreCard label="رکورد" value={bestScore} />
              <ScoreCard label="بزرگ‌ترین عدد" value={maxTile} />
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section
            className="
              rounded-3xl border border-white/80 bg-white p-4
              shadow-2xl shadow-slate-300/40 sm:p-6
            "
          >
            {(gameOver || won) && (
              <div
                className={`
                  mb-5 rounded-3xl border p-5 text-center
                  ${
                    gameOver
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  }
                `}
              >
                <h2 className="text-2xl font-black">
                  {gameOver ? 'بازی تمام شد!' : 'تبریک! به ۲۰۴۸ رسیدید.'}
                </h2>

                <p className="mt-2 leading-8">
                  امتیاز شما: <strong>{score}</strong>
                </p>

                {saveMessage && (
                  <p className="mt-2 text-sm font-bold">
                    {isSaving ? 'لطفاً صبر کنید...' : saveMessage}
                  </p>
                )}
              </div>
            )}

            <div
              dir="ltr"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="
    relative mx-auto aspect-square w-full max-w-[520px]
    rounded-3xl bg-slate-300 p-3
    shadow-inner touch-none select-none
  "
            >
              <div className="grid h-full grid-cols-4 gap-3">
                {Array.from({ length: 16 }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-square rounded-2xl bg-slate-200/80 shadow-inner"
                  />
                ))}
              </div>

              <div className="absolute inset-0 p-3">
                {game.tiles.map(tile => (
                  <Tile key={tile.id} tile={tile} />
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div dir="ltr" className="grid grid-cols-3 gap-3">
                <div />
                <DirectionButton label="بالا" onClick={() => handleMove('up')} />
                <div />

                <DirectionButton label="چپ" onClick={() => handleMove('left')} />
                <DirectionButton label="پایین" onClick={() => handleMove('down')} />
                <DirectionButton label="راست" onClick={() => handleMove('right')} />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => saveScore(gameOver)}
                  disabled={isSaving || score <= 0}
                  className="
                    min-h-12 rounded-2xl bg-emerald-600 px-6 py-3
                    text-lg font-bold text-white shadow-lg shadow-emerald-600/20
                    transition hover:-translate-y-0.5 hover:bg-emerald-700
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                >
                  ذخیره امتیاز
                </button>

                <button
                  type="button"
                  onClick={restartGame}
                  className="
                    min-h-12 rounded-2xl bg-blue-600 px-6 py-3
                    text-lg font-bold text-white shadow-lg shadow-blue-600/20
                    transition hover:-translate-y-0.5 hover:bg-blue-700
                  "
                >
                  شروع دوباره
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <InfoBox label="تعداد حرکت" value={moves} />
              <InfoBox label="زمان تقریبی" value={`${durationSeconds} ثانیه`} />
              <InfoBox label="وضعیت" value={gameOver ? 'پایان بازی' : 'در حال بازی'} />
            </div>
          </section>

          <aside
            className="
              rounded-3xl border border-white/80 bg-white p-5
              shadow-xl shadow-slate-300/30
            "
          >
            <h2 className="mb-4 text-xl font-black text-slate-900">برترین امتیازها</h2>

            {leaderboard.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-4 leading-8 text-slate-600">
                هنوز امتیازی ثبت نشده است.
              </p>
            ) : (
              <div className="space-y-3">
                {leaderboard.slice(0, 10).map((item, index) => (
                  <div
                    key={item.id || index}
                    className="
                      flex items-center justify-between rounded-2xl
                      border border-slate-200 bg-slate-50 px-4 py-3
                    "
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="
                          flex h-9 w-9 items-center justify-center
                          rounded-xl bg-blue-600 font-black text-white
                        "
                      >
                        {index + 1}
                      </span>

                      <div>
                        <p className="font-black text-slate-800">
                          {item.user_full_name || item.username || 'کاربر'}
                        </p>

                        <p className="text-sm text-slate-500">بزرگ‌ترین عدد: {item.best_tile}</p>
                      </div>
                    </div>

                    <strong className="text-lg font-black text-slate-900">{item.score}</strong>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  )
}

function ScoreCard({ label, value }) {
  return (
    <article className="rounded-2xl bg-slate-100 px-4 py-3 text-center">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <strong className="mt-1 block text-2xl font-black text-slate-900">{value}</strong>
    </article>
  )
}

function DirectionButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        min-h-14 rounded-2xl bg-slate-800 px-4 py-3
        text-base font-black text-white shadow-lg shadow-slate-900/20
        transition hover:-translate-y-0.5 hover:bg-slate-900
        focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300
      "
    >
      {label}
    </button>
  )
}

function InfoBox({ label, value }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <strong className="mt-1 block text-lg font-black text-slate-900">{value}</strong>
    </article>
  )
}

export default Game2048
