"use client"

import { Music, Play, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Emotion } from "./webcam-emotion-detector"

interface Track {
  id: string
  name: string
  artist: string
  album: string
  albumArt: string
  previewUrl: string | null
  spotifyUrl: string
}

interface PlaylistDisplayProps {
  emotion: Emotion | null
  tracks: Track[]
  isLoading: boolean
}

const emotionGradients: Record<Emotion, string> = {
  happy: "from-yellow-500/20 to-orange-500/20",
  sad: "from-blue-500/20 to-indigo-500/20",
  angry: "from-red-500/20 to-rose-500/20",
  fearful: "from-purple-500/20 to-violet-500/20",
  disgusted: "from-green-500/20 to-emerald-500/20",
  surprised: "from-pink-500/20 to-fuchsia-500/20",
  neutral: "from-gray-500/20 to-slate-500/20",
}

const emotionDescriptions: Record<Emotion, string> = {
  happy: "upbeat and cheerful tracks",
  sad: "melancholic and soulful melodies",
  angry: "intense and powerful beats",
  fearful: "atmospheric and suspenseful sounds",
  disgusted: "unconventional and edgy music",
  surprised: "unexpected and eclectic hits",
  neutral: "balanced and easy-listening tunes",
}

export function PlaylistDisplay({ emotion, tracks, isLoading }: PlaylistDisplayProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 bg-secondary animate-pulse rounded" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50">
            <div className="w-12 h-12 bg-secondary animate-pulse rounded" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 bg-secondary animate-pulse rounded" />
              <div className="h-3 w-24 bg-secondary animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!emotion || tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center p-6">
        <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
          <Music className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">Ready to discover music</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Start detecting your mood to get personalized playlist recommendations
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className={`p-4 rounded-xl bg-gradient-to-r ${emotionGradients[emotion]} border border-border`}>
        <h3 className="text-sm font-medium text-muted-foreground mb-1">
          Playlist for your mood
        </h3>
        <p className="text-lg font-semibold text-foreground">
          Curated {emotionDescriptions[emotion]}
        </p>
      </div>
      
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
        {tracks.map((track, index) => (
          <div
            key={track.id}
            className="group flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors border border-transparent hover:border-border"
          >
            <div className="relative w-12 h-12 rounded overflow-hidden flex-shrink-0">
              <img
                src={track.albumArt}
                alt={track.album}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Play className="h-5 w-5 text-foreground fill-foreground" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {track.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {track.artist}
              </p>
            </div>
            
            <span className="text-xs text-muted-foreground mr-2">
              {index + 1}
            </span>
            
            <Button
              variant="ghost"
              size="sm"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              asChild
            >
              <a
                href={track.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${track.name} on Spotify`}
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </div>
        ))}
      </div>
      
      <Button className="w-full" variant="default">
        <a
          href={`https://open.spotify.com/search/${encodeURIComponent(emotion + " mood")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 w-full justify-center"
        >
          Open in Spotify
          <ExternalLink className="h-4 w-4" />
        </a>
      </Button>
    </div>
  )
}
