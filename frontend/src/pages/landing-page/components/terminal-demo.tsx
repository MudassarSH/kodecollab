import { useEffect, useState } from "react"

export function TerminalDemo() {
  const [output, setOutput] = useState<string[]>([])
  const [currentLine, setCurrentLine] = useState("")
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    const lines = [
      "$ node main.js",
      "Hello, JavaScript developer! 🚀",
      "Ready to code in JavaScript?",
      "$ npm install awesome-package",
      "✓ Package installed successfully",
      "$ ",
    ]

    let lineIndex = 0
    let charIndex = 0

    const typeInterval = setInterval(() => {
      if (lineIndex < lines.length) {
        const currentLineText = lines[lineIndex]
        setIsActive(true)

        if (charIndex < currentLineText.length) {
          setCurrentLine((prev) => prev + currentLineText.charAt(charIndex))
          charIndex++
        } else {
          setOutput((prev) => [...prev, currentLine])
          setCurrentLine("")
          lineIndex++
          charIndex = 0

          // Add a pause after command execution
          if (lineIndex === 1 || lineIndex === 3) {
            clearInterval(typeInterval)
            setTimeout(() => {
              setTypeInterval()
            }, 800)
          }
        }
      } else {
        setIsActive(false)
        clearInterval(typeInterval)
      }
    }, 60)

    const setTypeInterval = () => {
      const newInterval = setInterval(() => {
        if (lineIndex < lines.length) {
          const currentLineText = lines[lineIndex]

          if (charIndex < currentLineText.length) {
            setCurrentLine((prev) => prev + currentLineText.charAt(charIndex))
            charIndex++
          } else {
            setOutput((prev) => [...prev, currentLine])
            setCurrentLine("")
            lineIndex++
            charIndex = 0
          }
        } else {
          setIsActive(false)
          clearInterval(newInterval)
        }
      }, 60)
    }

    return () => clearInterval(typeInterval)
  }, [])

  return (
    <div className="p-2 font-mono text-xs h-[200px] overflow-auto bg-black relative group">
      {/* Terminal header effect */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

      {/* Activity indicator */}
      <div
        className={`absolute top-1 right-1 w-2 h-2 rounded-full transition-colors duration-300 ${isActive ? "bg-green-400 animate-pulse" : "bg-zinc-600"}`}
      ></div>

      {output.map((line, i) => (
        <div
          key={i}
          className={`transition-all duration-300 hover:bg-zinc-900/50 rounded px-1 -mx-1 ${
            line.startsWith("$")
              ? "text-green-400"
              : line.includes("✓")
                ? "text-green-300"
                : line.includes("🚀")
                  ? "text-blue-300"
                  : "text-white"
          }`}
        >
          {line}
        </div>
      ))}
      <div
        className={`transition-colors duration-300 ${
          currentLine.startsWith("$")
            ? "text-green-400"
            : currentLine.includes("✓")
              ? "text-green-300"
              : currentLine.includes("🚀")
                ? "text-blue-300"
                : "text-white"
        }`}
      >
        {currentLine}
        <span className="animate-pulse text-green-400">_</span>
      </div>
    </div>
  )
}
