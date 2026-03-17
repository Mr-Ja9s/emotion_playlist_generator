"use client"

import { useRef, useEffect, useState, useCallback } from "react"
import * as faceapi from "face-api.js"
import { Camera, Loader2 } from "lucide-react"

export type Emotion = "happy" | "sad" | "angry" | "fearful" | "disgusted" | "surprised" | "neutral"

interface EmotionData {
  emotion: Emotion
  confidence: number
  allEmotions: Record<string, number>
}

interface WebcamEmotionDetectorProps {
  onEmotionDetected: (data: EmotionData) => void
  isDetecting: boolean
}

const emotionLabels: Record<string, string> = {
  happy: "Happy",
  sad: "Sad",
  angry: "Angry",
  fearful: "Fearful",
  disgusted: "Disgusted",
  surprised: "Surprised",
  neutral: "Neutral",
}

export function WebcamEmotionDetector({ onEmotionDetected, isDetecting }: WebcamEmotionDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [currentEmotion, setCurrentEmotion] = useState<EmotionData | null>(null)
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Load face-api models
  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model"
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ])
        setModelsLoaded(true)
      } catch (error) {
        console.error("[v0] Error loading face-api models:", error)
        setCameraError("Failed to load face detection models")
      }
    }
    loadModels()
  }, [])

  // Start webcam
  useEffect(() => {
    const startCamera = async () => {
      if (!modelsLoaded) return
      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            setIsLoading(false)
          }
        }
      } catch (error) {
        console.error("[v0] Camera error:", error)
        setCameraError("Unable to access camera. Please allow camera permissions.")
        setIsLoading(false)
      }
    }
    startCamera()

    return () => {
      if (videoRef.current?.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
        tracks.forEach((track) => track.stop())
      }
    }
  }, [modelsLoaded])

  const detectEmotion = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !modelsLoaded) return

    const video = videoRef.current
    const canvas = canvasRef.current
    
    const detections = await faceapi
      .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions()

    if (detections) {
      const ctx = canvas.getContext("2d")
      if (ctx) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        
        // Draw face box
        const box = detections.detection.box
        ctx.strokeStyle = "#1DB954"
        ctx.lineWidth = 3
        ctx.strokeRect(box.x, box.y, box.width, box.height)
      }

      const expressions = detections.expressions
      const emotionEntries = Object.entries(expressions) as [Emotion, number][]
      const sortedEmotions = emotionEntries.sort((a, b) => b[1] - a[1])
      const [topEmotion, topConfidence] = sortedEmotions[0]

      const emotionData: EmotionData = {
        emotion: topEmotion,
        confidence: topConfidence,
        allEmotions: expressions as unknown as Record<string, number>,
      }

      setCurrentEmotion(emotionData)
      onEmotionDetected(emotionData)
    }
  }, [modelsLoaded, onEmotionDetected])

  // Run detection when detecting
  useEffect(() => {
    if (isDetecting && modelsLoaded && !isLoading) {
      detectionIntervalRef.current = setInterval(detectEmotion, 500)
    } else {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
      }
    }

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
      }
    }
  }, [isDetecting, modelsLoaded, isLoading, detectEmotion])

  if (cameraError) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-secondary flex items-center justify-center border border-border">
        <div className="text-center p-6">
          <Camera className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">{cameraError}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-secondary border border-border">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-primary" />
            <p className="text-sm text-muted-foreground">Loading camera...</p>
          </div>
        </div>
      )}
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover scale-x-[-1]"
      />
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full scale-x-[-1]"
      />
      
      {currentEmotion && isDetecting && (
        <div className="absolute bottom-4 left-4 right-4 bg-background/90 backdrop-blur-sm rounded-lg p-4 border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Detected Mood</span>
            <span className="text-xs text-muted-foreground">
              {Math.round(currentEmotion.confidence * 100)}% confidence
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">
              {currentEmotion.emotion === "happy" && "😊"}
              {currentEmotion.emotion === "sad" && "😢"}
              {currentEmotion.emotion === "angry" && "😠"}
              {currentEmotion.emotion === "fearful" && "😨"}
              {currentEmotion.emotion === "disgusted" && "🤢"}
              {currentEmotion.emotion === "surprised" && "😲"}
              {currentEmotion.emotion === "neutral" && "😐"}
            </span>
            <span className="text-lg font-semibold text-primary capitalize">
              {emotionLabels[currentEmotion.emotion]}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
