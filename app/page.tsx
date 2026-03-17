"use client"

import { useState, useCallback, useRef } from "react"
import { WebcamEmotionDetector, type Emotion } from "@/components/webcam-emotion-detector"
import { PlaylistDisplay } from "@/components/playlist-display"
import { EmotionBar } from "@/components/emotion-bar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles, Camera, Music2, Zap, RefreshCw } from "lucide-react"

interface Track {
  id: string
  name: string
  artist: string
  album: string
  albumArt: string
  previewUrl: string | null
  spotifyUrl: string
}

// Mock playlist data based on emotions
const emotionPlaylists: Record<Emotion, Track[]> = {
  happy: [
    { id: "1", name: "Happy", artist: "Pharrell Williams", album: "G I R L", albumArt: "https://i.scdn.co/image/ab67616d0000b2738ac778cc7d88779f74d33311", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/60nZcImufyMA1MKQY3dcCH" },
    { id: "2", name: "Walking on Sunshine", artist: "Katrina & The Waves", album: "Walking on Sunshine", albumArt: "https://i.scdn.co/image/ab67616d0000b273bf3bada06754a9c8d50e2c0e", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/05wIrZSwuaVWhcv5FfqeH0" },
    { id: "3", name: "Good as Hell", artist: "Lizzo", album: "Cuz I Love You", albumArt: "https://i.scdn.co/image/ab67616d0000b27327c86d24a944f05cc0e20520", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/6KgBpzTuTRPebChN0VTyzV" },
    { id: "4", name: "Uptown Funk", artist: "Mark Ronson ft. Bruno Mars", album: "Uptown Special", albumArt: "https://i.scdn.co/image/ab67616d0000b2737e8e3a120d53a02e64bbb8de", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/32OlwWuMpZ6b0aN2RZOeMS" },
    { id: "5", name: "Can't Stop the Feeling", artist: "Justin Timberlake", album: "Trolls Soundtrack", albumArt: "https://i.scdn.co/image/ab67616d0000b273c5dc31f74e97b3b05fe7d05e", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/1WkMMavIMc4JZ8cfMmxHkI" },
  ],
  sad: [
    { id: "1", name: "Someone Like You", artist: "Adele", album: "21", albumArt: "https://i.scdn.co/image/ab67616d0000b2732118bf9b198b05a95ded6300", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/1zwMYTA5nlNjZxYrvBB2pV" },
    { id: "2", name: "Fix You", artist: "Coldplay", album: "X&Y", albumArt: "https://i.scdn.co/image/ab67616d0000b273de09e02aa7febf30b7c02d1d", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/7LVHVU3tWfcxj5aiPFEW4Q" },
    { id: "3", name: "The Night We Met", artist: "Lord Huron", album: "Strange Trails", albumArt: "https://i.scdn.co/image/ab67616d0000b273e0652ed3f0da9be4d92ef27f", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/0QZ5yyl6B6utIWkxeBDxQN" },
    { id: "4", name: "Skinny Love", artist: "Bon Iver", album: "For Emma, Forever Ago", albumArt: "https://i.scdn.co/image/ab67616d0000b2730a34a5c6d64a0b56d6f10599", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/2EoOZnxNgtmZaD8uUmz2nD" },
    { id: "5", name: "Hurt", artist: "Johnny Cash", album: "American IV", albumArt: "https://i.scdn.co/image/ab67616d0000b273f52bb75ae0f88ab4ad2c0c92", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/28cnXtME493VX9NOw9cIUh" },
  ],
  angry: [
    { id: "1", name: "Killing in the Name", artist: "Rage Against the Machine", album: "Rage Against the Machine", albumArt: "https://i.scdn.co/image/ab67616d0000b27326cfc98e2a81c28f5e67a99f", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/59WN2psjkt1tyaxjspN8fp" },
    { id: "2", name: "Break Stuff", artist: "Limp Bizkit", album: "Significant Other", albumArt: "https://i.scdn.co/image/ab67616d0000b273a8d9577a2c5c1ba161bc0d37", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/3mvrFFbfnMBNKIVVwbGO6Z" },
    { id: "3", name: "Bodies", artist: "Drowning Pool", album: "Sinner", albumArt: "https://i.scdn.co/image/ab67616d0000b2730a0c9e5f79a61a0d93e4a92d", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/0CFuMybe6s77w6QQrJtW3Z" },
    { id: "4", name: "Chop Suey!", artist: "System of a Down", album: "Toxicity", albumArt: "https://i.scdn.co/image/ab67616d0000b27342f6b3f6ad8a5e1e66b49f4f", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/5m4J1SHkLp0DUwjT2TnRjX" },
    { id: "5", name: "Lose Yourself", artist: "Eminem", album: "8 Mile Soundtrack", albumArt: "https://i.scdn.co/image/ab67616d0000b273726d4de05e99e2c1c45c04ed", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/5Z01UMMf7V1o0MzF86s6WJ" },
  ],
  fearful: [
    { id: "1", name: "Breathe Me", artist: "Sia", album: "Colour the Small One", albumArt: "https://i.scdn.co/image/ab67616d0000b2733d28f7ac6c8a30f5b29f4f1b", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/3EPXR8X2Vv6QHSBaLvxs1e" },
    { id: "2", name: "Mad World", artist: "Gary Jules", album: "Trading Snakeoil for Wolftickets", albumArt: "https://i.scdn.co/image/ab67616d0000b2733d0ba7c5e9a9d2df78bb6e19", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/3JOVTQ5h8HGFnDdp4VT3MP" },
    { id: "3", name: "Teardrop", artist: "Massive Attack", album: "Mezzanine", albumArt: "https://i.scdn.co/image/ab67616d0000b273e0a2edbad7f25a01fd2e3c7e", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/67Hna13dNDkZvBpTXRIaOJ" },
    { id: "4", name: "Creep", artist: "Radiohead", album: "Pablo Honey", albumArt: "https://i.scdn.co/image/ab67616d0000b2736ccf3a46f53afb9b53e8e432", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/70LcF31zb1H0PyJoS1Sx3r" },
    { id: "5", name: "Everybody's Changing", artist: "Keane", album: "Hopes and Fears", albumArt: "https://i.scdn.co/image/ab67616d0000b2731c3e0e3f8e6f1e68c8e70e4a", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/0j2T0R9dR9qdJYsB7ciXhf" },
  ],
  disgusted: [
    { id: "1", name: "Smells Like Teen Spirit", artist: "Nirvana", album: "Nevermind", albumArt: "https://i.scdn.co/image/ab67616d0000b273fbc71c99f9c1296c56dd51b6", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/5ghIJDpPoe3CfHMGu71E6T" },
    { id: "2", name: "Basket Case", artist: "Green Day", album: "Dookie", albumArt: "https://i.scdn.co/image/ab67616d0000b2736ff6b6ea6e22b6c4c5a3f0b4", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/6L9fD5Dze3OJeoD2cxtxhz" },
    { id: "3", name: "Paranoid Android", artist: "Radiohead", album: "OK Computer", albumArt: "https://i.scdn.co/image/ab67616d0000b27317c3a35b4ef1d78098c0ba5d", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/6LgJvl0Xdtc73RJ1mN1C7H" },
    { id: "4", name: "People Are Strange", artist: "The Doors", album: "Strange Days", albumArt: "https://i.scdn.co/image/ab67616d0000b2736b697b775d8c6e03a8c6ced6", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/1Fbf4DPVeKtT3UiXqXh4zZ" },
    { id: "5", name: "Bitter Sweet Symphony", artist: "The Verve", album: "Urban Hymns", albumArt: "https://i.scdn.co/image/ab67616d0000b273f4dd92f0b9ca96553a8e7cfc", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/5ssJSZDEO0gtfFdSKxpbBi" },
  ],
  surprised: [
    { id: "1", name: "Mr. Brightside", artist: "The Killers", album: "Hot Fuss", albumArt: "https://i.scdn.co/image/ab67616d0000b273ccdddd46119a4ff053eaf419", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/003vvx7Niy0yvhvHt4a68B" },
    { id: "2", name: "Bohemian Rhapsody", artist: "Queen", album: "A Night at the Opera", albumArt: "https://i.scdn.co/image/ab67616d0000b273ce4f1737bc8a646c8c4bd25a", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/3z8h0TU7ReDPLIbEnYhWZb" },
    { id: "3", name: "Take On Me", artist: "a-ha", album: "Hunting High and Low", albumArt: "https://i.scdn.co/image/ab67616d0000b273e8dd4db47e7177c63b0b7d53", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/2WfaOiMkCvy7F5fcp2zZ8L" },
    { id: "4", name: "Pump It", artist: "The Black Eyed Peas", album: "Monkey Business", albumArt: "https://i.scdn.co/image/ab67616d0000b2731a84d71391df7469c5ab8539", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/0vz06ImdCn6D2BAcYOhPMy" },
    { id: "5", name: "Viva la Vida", artist: "Coldplay", album: "Viva la Vida", albumArt: "https://i.scdn.co/image/ab67616d0000b2739164bafe9aaa168d93f4816a", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/1mea3bSkSGXuIRvnydlB5b" },
  ],
  neutral: [
    { id: "1", name: "Weightless", artist: "Marconi Union", album: "Weightless", albumArt: "https://i.scdn.co/image/ab67616d0000b2731e0e8c7d9f7e3f2d5e4a5e6b", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/6kkwzB6hXLIONkEk9J4g6e" },
    { id: "2", name: "Clair de Lune", artist: "Debussy", album: "Suite Bergamasque", albumArt: "https://i.scdn.co/image/ab67616d0000b273f3c9e2d6e3e5f7e9d1c3b5a7", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/1xB0pzwN2bTlXCb6sXCIqT" },
    { id: "3", name: "Sunset Lover", artist: "Petit Biscuit", album: "Presence", albumArt: "https://i.scdn.co/image/ab67616d0000b273c3b4e5d6f7a9e1b3c5d7f9a1", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/1VMxI2y3qGvSy5dTQ2O16p" },
    { id: "4", name: "Ocean Eyes", artist: "Billie Eilish", album: "Don't Smile at Me", albumArt: "https://i.scdn.co/image/ab67616d0000b2738a3f0a3e4d5f6b7c9e0f1a2b", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/2FIKQ7jbbDYB0k8Dy4HYS8" },
    { id: "5", name: "Gymnopédie No. 1", artist: "Erik Satie", album: "Piano Works", albumArt: "https://i.scdn.co/image/ab67616d0000b273b1c2d3e4f5a6b7c8d9e0f1a2", previewUrl: null, spotifyUrl: "https://open.spotify.com/track/4j7qBpPkijAqO9Dx8PJLUt" },
  ],
}

export default function Home() {
  const [isDetecting, setIsDetecting] = useState(false)
  const [currentEmotion, setCurrentEmotion] = useState<Emotion | null>(null)
  const [allEmotions, setAllEmotions] = useState<Record<string, number> | null>(null)
  const [tracks, setTracks] = useState<Track[]>([])
  const [isLoadingPlaylist, setIsLoadingPlaylist] = useState(false)
  const lastEmotionRef = useRef<Emotion | null>(null)

  const handleEmotionDetected = useCallback((data: { emotion: Emotion; confidence: number; allEmotions: Record<string, number> }) => {
    setAllEmotions(data.allEmotions)
    
    // Only update playlist if emotion changed and confidence is high enough
    if (data.emotion !== lastEmotionRef.current && data.confidence > 0.5) {
      lastEmotionRef.current = data.emotion
      setCurrentEmotion(data.emotion)
      setIsLoadingPlaylist(true)
      
      // Simulate API call delay
      setTimeout(() => {
        setTracks(emotionPlaylists[data.emotion])
        setIsLoadingPlaylist(false)
      }, 800)
    }
  }, [])

  const handleStartDetection = () => {
    setIsDetecting(true)
  }

  const handleStopDetection = () => {
    setIsDetecting(false)
  }

  const handleReset = () => {
    setIsDetecting(false)
    setCurrentEmotion(null)
    setAllEmotions(null)
    setTracks([])
    lastEmotionRef.current = null
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Music2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">Moodify</span>
          </div>
          <p className="text-sm text-muted-foreground hidden sm:block">
            Your mood. Your music.
          </p>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 md:py-20 border-b border-border">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-sm text-muted-foreground mb-6">
            <Sparkles className="h-4 w-4 text-primary" />
            AI-Powered Mood Detection
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4 text-balance">
            Music that matches
            <br />
            <span className="text-primary">how you feel</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 text-pretty">
            Let your face tell the story. Our AI detects your emotions in real-time
            and curates the perfect Spotify playlist to match your mood.
          </p>
          
          {!isDetecting ? (
            <Button size="lg" onClick={handleStartDetection} className="gap-2">
              <Camera className="h-5 w-5" />
              Start Mood Detection
            </Button>
          ) : (
            <div className="flex items-center justify-center gap-4">
              <Button size="lg" variant="destructive" onClick={handleStopDetection}>
                Stop Detection
              </Button>
              <Button size="lg" variant="outline" onClick={handleReset} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Reset
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Webcam Section */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <Camera className="h-5 w-5 text-primary" />
                  Emotion Detection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <WebcamEmotionDetector
                  onEmotionDetected={handleEmotionDetected}
                  isDetecting={isDetecting}
                />
                
                {/* Emotion Bar Chart */}
                <div className="pt-4 border-t border-border">
                  <h4 className="text-sm font-medium text-card-foreground mb-4">Emotion Analysis</h4>
                  <EmotionBar emotions={allEmotions} />
                </div>
              </CardContent>
            </Card>

            {/* Playlist Section */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <Music2 className="h-5 w-5 text-primary" />
                  Your Playlist
                </CardTitle>
              </CardHeader>
              <CardContent>
                <PlaylistDisplay
                  emotion={currentEmotion}
                  tracks={tracks}
                  isLoading={isLoadingPlaylist}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground text-center mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
                <Camera className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">1. Enable Camera</h3>
              <p className="text-muted-foreground text-sm">
                Allow camera access to let our AI analyze your facial expressions in real-time.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">2. Detect Emotion</h3>
              <p className="text-muted-foreground text-sm">
                Advanced Face API technology identifies your current mood from 7 different emotions.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
                <Music2 className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">3. Get Playlist</h3>
              <p className="text-muted-foreground text-sm">
                Receive a curated Spotify playlist perfectly matched to how you feel right now.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            Built with Face API and Spotify. Your camera data never leaves your device.
          </p>
        </div>
      </footer>
    </main>
  )
}
