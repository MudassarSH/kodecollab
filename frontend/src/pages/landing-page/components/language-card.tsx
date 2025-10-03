import { useState } from "react"

interface LanguageCardProps {
  name: string
  color: string
  bg: string
  hoverBg: string
  borderColor: string
  code: string
}

export function LanguageCard({ name, color, bg, hoverBg, borderColor, code }: LanguageCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      className={`${bg} ${hoverBg} border border-zinc-800 ${borderColor} rounded-lg p-4 flex flex-col items-center justify-center aspect-square hover:scale-105 transition-all duration-300 cursor-pointer relative overflow-hidden group`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background glow effect */}
      <div
        className={`absolute inset-0 ${bg} opacity-0 group-hover:opacity-50 transition-opacity duration-300 blur-xl`}
      ></div>

      {/* Language name */}
      <div
        className={`text-sm md:text-lg font-mono font-bold ${color} relative z-10 transition-transform duration-300 ${isHovered ? "scale-110" : ""}`}
      >
        {name}
      </div>

      {/* Code preview overlay */}
      <div
        className={`absolute inset-0 bg-black/95 backdrop-blur-sm p-2 transition-all duration-300 ${
          isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-full"
        }`}
      >
        <div className="h-full overflow-hidden">
          <div className="text-xs font-mono text-left">
            <pre className={`${color} whitespace-pre-wrap text-[10px] leading-tight`}>{code}</pre>
          </div>
        </div>

        {/* Animated border */}
        <div
          className={`absolute inset-0 border-2 ${borderColor.replace("hover:", "")} rounded-lg animate-pulse`}
        ></div>
      </div>

      {/* Floating particles effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className={`absolute top-1 right-1 w-1 h-1 ${bg} rounded-full opacity-0 group-hover:opacity-100 animate-ping`}
        ></div>
        <div
          className={`absolute bottom-1 left-1 w-1 h-1 ${bg} rounded-full opacity-0 group-hover:opacity-100 animate-ping animation-delay-200`}
        ></div>
      </div>
    </div>
  )
}
