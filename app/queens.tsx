'use client'
import { useState, useEffect } from 'react'

const COLORS = [
  "bg-red-400",
  "bg-red-700",
  "bg-yellow-500",
  "bg-yellow-800",
  "bg-green-400",
  "bg-green-700",
  "bg-blue-400",
  "bg-blue-700",
  "bg-purple-400",
  "bg-purple-700",
  "bg-stone-400",
  "bg-stone-700",
]

const shuffleArray = a => {
  return a
    .map(v => ({v, _sortKey: Math.random() }))
    .sort((a, b) => a._sortKey - b._sortKey)
    .map(({v}) => v)
}

const createPuzzle = (size) => {
  const queenIndices = getRandomQueenIndices(size)

  const result = new Array(size * size)
    .fill(null)
    .map((_, i) => {
      return {
        x: i % size,
        y: Math.floor(i / size),
        color: undefined,
        queen: queenIndices.has(i),
        text: "",
      }
    })

  const colors = shuffleArray(COLORS)

  for (const index of queenIndices) {
    const color = colors.pop()
    result[index].color = color
  }

  const cellsByCoords = new Array(size).fill(null).map(_ => new Array(size))
  result.forEach(c => {
    cellsByCoords[c.x][c.y] = c
  })

  while (result.findIndex(c => c.color === undefined) > -1) {
    const colorableCells = result
      .filter(c => {
        return c.color === undefined
          && (
            cellsByCoords[c.x + 1]?.[c.y]?.color !== undefined
            || cellsByCoords[c.x - 1]?.[c.y]?.color !== undefined
            || cellsByCoords[c.x]?.[c.y + 1]?.color !== undefined
            || cellsByCoords[c.x]?.[c.y - 1]?.color !== undefined
          )
      })

    const cell = shuffleArray(colorableCells).pop()

    const possibleColors = [
      cellsByCoords[cell.x + 1]?.[cell.y]?.color,
      cellsByCoords[cell.x - 1]?.[cell.y]?.color,
      cellsByCoords[cell.x]?.[cell.y + 1]?.color,
      cellsByCoords[cell.x]?.[cell.y - 1]?.color,
    ]
      .filter(Boolean)

    cell.color = shuffleArray(possibleColors).pop()
  }

  return result
}

const getRandomQueenIndices = (size) => {
  const coords = new Array(size).fill(null).map((e, i) => i)

  const xs = shuffleArray(coords)
  const ys = shuffleArray(coords)

  const indices = new Set(coords.map((_, i) => xs[i] + (ys[i] * size)))

  return isValid() ? indices : getRandomQueenIndices(size)

  function isValid() {
    for (let i of indices) {
      if (
        indices.has(i - size - 1)
        || indices.has(i - size + 1)
      ) {
        return false
      }
    }

    return true
  }
}

export default function Queens() {
  /*
    TODO:
      - indicate incorrect states
      - "new" button (and set the size? or "difficulty"?)
      - logical solves, hints, and/or single-solutions
      - rules
      - host (github? digital ocean?)
      - shadcn
  */
  const [size, setSize] = useState(8)
  const [puzzle, setPuzzle] = useState([])
  const [leftMouseDown, setLeftMouseDown] = useState(false)
  const [lastClickText, setLastClickText] = useState("")

  useEffect(() => {
    const handleMouseDown = e => {
      if (e.button === 0) {
        setLeftMouseDown(true)
      }
    }

    const handleMouseUp = e => {
      if (e.button === 0) {
        setLeftMouseDown(false)
      }
    }

    window.addEventListener("mousedown", handleMouseDown)
    window.addEventListener("mouseup", handleMouseUp)

    return () => {
      window.removeEventListener("mousedown", handleMouseDown)
      window.removeEventListener("mouseup", handleMouseUp)
    }
  }, [])

  useEffect(() => {
    setPuzzle(createPuzzle(size))
  }, [size])

  const handleClick = (i) => {
    const newPuzzle = [...puzzle]
    const cell = newPuzzle[i]

    if (cell.text === "") {
      cell.text = "X"
    } else if (cell.text === "X") {
      cell.text = "Q"
    } else if (cell.text === "Q") {
      cell.text = ""
    }

    setPuzzle(newPuzzle)
    setLastClickText(cell.text)
  }

  const handleMouseOver = (e, i) => {
    if (
      !leftMouseDown
      || !["", "X"].includes(lastClickText)
      || !["", "X"].includes(puzzle[i].text)
    ) {
      return
    }

    const newPuzzle = [...puzzle]
    const cell = newPuzzle[i]

    cell.text = lastClickText

    setPuzzle(newPuzzle)
  }

  const reset = () => {
    const newPuzzle = [...puzzle].map(c => {
      return {
        ...c,
        text: "",
      }
    })

    setPuzzle(newPuzzle)
  }

  if (puzzle.length === 0) {
    return (
      <div></div>
    )
  }

  const cellsEls = puzzle
    .map((c, i) => {
      return (
        <div
          key={i}
          className={`
            flex
            items-center
            justify-center
            border
            cursor-pointer
            text-2xl
            text-shadow-xs
            text-shadow-white
            dark:text-shadow-black
            ${c.color}
            ${c.queen ? 'rounded' : ''}
          `}
          style={{
            aspectRatio: 1,
            userSelect: 'none',
          }}
          onMouseDown={() => handleClick(i)}
          onMouseOver={(e) => handleMouseOver(e, i)}
        >
          {c.text === "Q" ? "👑" : c.text}
          {/*
          {i} ({i % size}, {Math.floor(i / size)})
          */}
        </div>
      )
    })

  return (
    <>
      <div
        className="w-full"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, 1fr)`,
        }}
      >
        {cellsEls}
      </div>

      <button onClick={reset}>
        reset
      </button>
    </>
  )
}
