"use client"

interface EmotionBarProps {
  emotions: Record<string, number> | null
}

const emotionColors: Record<string, string> = {
  happy: "bg-yellow-500",
  sad: "bg-blue-500",
  angry: "bg-red-500",
  fearful: "bg-purple-500",
  disgusted: "bg-green-500",
  surprised: "bg-pink-500",
  neutral: "bg-gray-500",
}

const emotionEmojis: Record<string, string> = {
  happy: "😊",
  sad: "😢",
  angry: "😠",
  fearful: "😨",
  disgusted: "🤢",
  surprised: "😲",
  neutral: "😐",
}

export function EmotionBar({ emotions }: EmotionBarProps) {
  if (!emotions) {
    return (
      <div className="grid grid-cols-7 gap-2">
        {Object.keys(emotionColors).map((emotion) => (
          <div key={emotion} className="text-center">
            <div className="h-20 bg-secondary rounded-lg mb-2" />
            <span className="text-xs text-muted-foreground capitalize">{emotion}</span>
          </div>
        ))}
      </div>
    )
  }

  const maxValue = Math.max(...Object.values(emotions))

  return (
    <div className="grid grid-cols-7 gap-2">
      {Object.entries(emotions).map(([emotion, value]) => {
        const height = maxValue > 0 ? (value / maxValue) * 100 : 0
        const isTop = value === maxValue && maxValue > 0
        
        return (
          <div key={emotion} className="text-center">
            <div className="h-20 flex flex-col justify-end relative">
              <div
                className={`${emotionColors[emotion]} rounded-t-lg transition-all duration-300 ${
                  isTop ? "opacity-100" : "opacity-40"
                }`}
                style={{ height: `${Math.max(height, 5)}%` }}
              />
              {isTop && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-lg">
                  {emotionEmojis[emotion]}
                </div>
              )}
            </div>
            <span className={`text-xs capitalize ${isTop ? "text-foreground font-medium" : "text-muted-foreground"}`}>
              {emotion}
            </span>
            <span className="text-[10px] text-muted-foreground block">
              {Math.round(value * 100)}%
            </span>
          </div>
        )
      })}
    </div>
  )
}
