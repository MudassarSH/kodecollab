import { useEffect, useState } from "react"

export function CodeEditorDemo() {
  const [code, setCode] = useState(`// Welcome to KodeCollab ✨
function greet() {
  const languages = ["JavaScript", "Python", "Java", "C++"];
  const randomLang = languages[Math.floor(Math.random() * languages.length)];
  
  console.log(\`Hello, \${randomLang} developer! 🚀\`);
  return \`Ready to code in \${randomLang}?\`;
}

// Try running this function
const message = greet();
document.getElementById("output").innerHTML = message;

// You can edit this code and run it instantly! ⚡
// KodeCollab makes coding seamless and fun`)

  const [isTyping, setIsTyping] = useState(true)

  // Simulate typing effect on initial load
  useEffect(() => {
    const originalCode = code
    setCode("")

    let i = 0
    const typeInterval = setInterval(() => {
      if (i < originalCode.length) {
        setCode((prev) => prev + originalCode.charAt(i))
        i++
      } else {
        setIsTyping(false)
        clearInterval(typeInterval)
      }
    }, 15)

    return () => clearInterval(typeInterval)
  }, [])

  return (
    <div className="relative h-[400px] overflow-auto font-mono text-sm group">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/5 via-transparent to-blue-900/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      <div className="absolute left-0 top-0 h-full w-10 flex flex-col items-end pr-2 text-zinc-500 bg-zinc-900/50 border-r border-zinc-800">
        {Array.from({ length: code.split("\n").length }).map((_, i) => (
          <div key={i} className="h-6 leading-6 hover:text-purple-400 transition-colors">
            {i + 1}
          </div>
        ))}
      </div>
      <pre className="pl-12 pr-4 py-2 text-left whitespace-pre-wrap relative">
        <code>
          {code.split("\n").map((line, i) => {
            // Enhanced syntax highlighting
            const highlightedLine = line
              .replace(
                /(function|const|let|var|return|if|else|for|while|console\.log|document)/g,
                '<span class="text-purple-400 font-semibold">$1</span>',
              )
              .replace(/(['"`])(.*?)(['"`])/g, '<span class="text-green-400">$1$2$3</span>')
              .replace(/(\/\/.*)/g, '<span class="text-zinc-500 italic">$1</span>')
              .replace(/(\d+)/g, '<span class="text-blue-400">$1</span>')
              .replace(/(getElementById|innerHTML)/g, '<span class="text-yellow-400">$1</span>')

            return (
              <div
                key={i}
                className="h-6 leading-6 hover:bg-zinc-800/30 transition-colors rounded px-1 -mx-1"
                dangerouslySetInnerHTML={{ __html: highlightedLine }}
              />
            )
          })}
          {isTyping && <span className="animate-pulse text-purple-400">|</span>}
        </code>
      </pre>

      {/* Floating syntax elements */}
      <div className="absolute top-2 right-2 text-xs text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="animate-bounce">⚡ Live Preview</div>
      </div>
    </div>
  )
}
