import { useEffect, useState } from "react"

const TILE = 24
const ROWS = 21
const COLS = 19

const layout = [
  "###################",
  "#........#........#",
  "#.###.###.#.###.###",
  "#o###.###.#.###.###o",
  "#.................#",
  "#.###.#.#####.#.###",
  "#.....#...#...#...#",
  "#####.### # ###.#####",
  "    #.#       #.#    ",
  "#####.# ##GG## #.#####",
  "     .  #     #  .    ",
  "#####.# ####### #.#####",
  "    #.#         #.#    ",
  "#####.# ######### #.#####",
  "#.........#...........#",
  "#.###.###.#.###.###.###",
  "#o..#.....P.....#..o#",
  "###.#.#.#####.#.#.###",
  "#.....#...#...#...#..#",
  "#.#########.#.#########",
  "#.....................#"
]

type Pos = { x: number; y: number }

export default function PacmanGame() {
  const [pacman, setPacman] = useState<Pos>({ x: 9, y: 16 })
  const [ghosts, setGhosts] = useState<Pos[]>([
    { x: 8, y: 9 },
    { x: 10, y: 9 }
  ])
  const [dir, setDir] = useState<Pos>({ x: 0, y: 0 })
  const [dots, setDots] = useState<Set<string>>(new Set())

  useEffect(() => {
    const d = new Set<string>()
    layout.forEach((row, y) =>
      row.split("").forEach((cell, x) => {
        if (cell === "." || cell === "o") d.add(`${x}-${y}`)
      })
    )
    setDots(d)
  }, [])

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") setDir({ x: 0, y: -1 })
      if (e.key === "ArrowDown") setDir({ x: 0, y: 1 })
      if (e.key === "ArrowLeft") setDir({ x: -1, y: 0 })
      if (e.key === "ArrowRight") setDir({ x: 1, y: 0 })
    }
    window.addEventListener("keydown", handle)
    return () => window.removeEventListener("keydown", handle)
  }, [])

  // Pacman movement
  useEffect(() => {
    const interval = setInterval(() => {
      setPacman(prev => {
        const next = { x: prev.x + dir.x, y: prev.y + dir.y }
        if (layout[next.y]?.[next.x] !== "#") {
          setDots(d => {
            const copy = new Set(d)
            copy.delete(`${next.x}-${next.y}`)
            return copy
          })
          return next
        }
        return prev
      })
    }, 150)
    return () => clearInterval(interval)
  }, [dir])

  // Ghost random movement
  useEffect(() => {
    const interval = setInterval(() => {
      setGhosts(gs =>
        gs.map(g => {
          const moves = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 }
          ]
          const m = moves[Math.floor(Math.random() * moves.length)]
          const next = { x: g.x + m.x, y: g.y + m.y }
          return layout[next.y]?.[next.x] !== "#" ? next : g
        })
      )
    }, 400)
    return () => clearInterval(interval)
  }, [])



  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">

      {/* background glow */}
      <div className="absolute w-[800px] h-[800px] bg-purple-700 opacity-20 blur-3xl rounded-full animate-pulse" />

      <div
        className="relative p-3 rounded-2xl bg-black border border-purple-500 shadow-[0_0_40px_#8b5cf6]"
        style={{
          width: COLS * TILE,
          height: ROWS * TILE,
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, ${TILE}px)`
        }}
      >
        {layout.map((row, y) =>
          row.split("").map((cell, x) => {
            const key = `${x}-${y}`
            const isDot = dots.has(key)
            const isPacman = pacman.x === x && pacman.y === y
            const ghostHere = ghosts.find(g => g.x === x && g.y === y)

            return (
              <div key={key} className="relative flex items-center justify-center">

                {cell === "#" && (
                  <div className="w-full h-full bg-indigo-600 rounded-sm shadow-[0_0_10px_#6366f1] animate-electric" />
                )}

                {isDot && (
                  <div className="w-2 h-2 bg-yellow-300 rounded-full animate-pulse shadow-[0_0_8px_yellow]" />
                )}

                {isPacman && (
                  <div className="w-5 h-5 bg-yellow-400 rounded-full shadow-[0_0_15px_yellow] animate-chomp" />
                )}

                {ghostHere && (
                  <div className="w-5 h-5 bg-pink-500 rounded-t-full shadow-[0_0_12px_#ec4899]" />
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
