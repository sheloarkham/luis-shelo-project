import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useThemeCustomization } from '../context/ThemeContext'
import { CURSOR_THEMES, getCursorTheme } from '../constants/cursorThemes'
import './LightCursor.css'

type CursorGlow = {
  glowInner: string
  glowMid: string
}

type ThemeCustomization = {
  cursorThemeRef: { current: string }
}

const GLOW_RADIUS = 96

const drawGlow = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  theme: CursorGlow,
): void => {
  const gradient = context.createRadialGradient(x, y, 0, x, y, GLOW_RADIUS)
  gradient.addColorStop(0, theme.glowInner)
  gradient.addColorStop(0.55, theme.glowMid)
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

  context.clearRect(0, 0, context.canvas.width, context.canvas.height)
  context.fillStyle = gradient
  context.beginPath()
  context.arc(x, y, GLOW_RADIUS, 0, Math.PI * 2)
  context.fill()
}

const resolveGlow = (isYeniPage: boolean, themeId: string): CursorGlow => {
  const theme = isYeniPage ? CURSOR_THEMES.pink : getCursorTheme(themeId)
  return {
    glowInner: theme.glowInner,
    glowMid: theme.glowMid,
  }
}

const LightCursor = () => {
  const { pathname } = useLocation()
  const isYeniPage = pathname === '/yeni'
  const { cursorThemeRef } = useThemeCustomization() as ThemeCustomization
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isYeniRef = useRef(isYeniPage)

  isYeniRef.current = isYeniPage

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d')
    if (!context) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const onPointerMove = (event: PointerEvent) => {
      drawGlow(
        context,
        event.clientX,
        event.clientY,
        resolveGlow(isYeniRef.current, cursorThemeRef.current),
      )
    }

    const onPointerLeave = () => {
      context.clearRect(0, 0, canvas.width, canvas.height)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerleave', onPointerLeave)

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [cursorThemeRef])

  return <canvas ref={canvasRef} className="light-cursor" aria-hidden="true" />
}

export default LightCursor
