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
  const glowRef = useRef<HTMLDivElement | null>(null)
  const isYeniRef = useRef(isYeniPage)

  isYeniRef.current = isYeniPage

  useEffect(() => {
    const glow = glowRef.current
    if (!glow) return

    let frame = 0
    let x = 0
    let y = 0
    let lastColors = ''

    const paint = () => {
      frame = 0
      glow.style.transform = `translate3d(${x - GLOW_RADIUS}px, ${y - GLOW_RADIUS}px, 0)`

      const theme = resolveGlow(isYeniRef.current, cursorThemeRef.current)
      const colors = `${theme.glowInner}|${theme.glowMid}`
      if (colors !== lastColors) {
        lastColors = colors
        glow.style.background = `radial-gradient(circle, ${theme.glowInner} 0%, ${theme.glowMid} 55%, transparent 72%)`
      }

      glow.style.opacity = '1'
    }

    const onPointerMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      if (frame === 0) {
        frame = window.requestAnimationFrame(paint)
      }
    }

    const onPointerLeave = () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
      glow.style.opacity = '0'
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerleave', onPointerLeave)

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [cursorThemeRef])

  return <div ref={glowRef} className="light-cursor" aria-hidden="true" />
}

export default LightCursor
