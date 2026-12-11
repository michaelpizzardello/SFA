'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { getImageProps } from '../lib/media/images'

// Auto-rotating featured-exhibition banner (Ocula-style). Slides = [{exhibition, gallery}] with images.
export default function HeroBanner({ slides }) {
  const [index, setIndex] = useState(0)
  const [rotationEnabled, setRotationEnabled] = useState(true)
  const [hoverPaused, setHoverPaused] = useState(false)
  const [focusPaused, setFocusPaused] = useState(false)
  const [loadedIndices, setLoadedIndices] = useState(() => new Set([0]))
  const failedIndicesRef = useRef(new Set())
  const slideRequestRef = useRef(0)
  const rotationPointerIntentRef = useRef(null)
  const count = slides.length
  const rotationControlActive = rotationEnabled && !focusPaused
  const rotationActive = rotationControlActive && !hoverPaused

  function showSlide(nextIndex) {
    let safeNextIndex = ((nextIndex % count) + count) % count
    for (let offset = 0; offset < count; offset += 1) {
      const candidate = (safeNextIndex + offset) % count
      if (!failedIndicesRef.current.has(candidate)) {
        safeNextIndex = candidate
        break
      }
    }

    if (failedIndicesRef.current.size >= count) return

    const requestId = slideRequestRef.current + 1
    slideRequestRef.current = requestId
    if (loadedIndices.has(safeNextIndex)) {
      setIndex(safeNextIndex)
      return
    }

    const image = new Image()
    image.decoding = 'async'
    image.onload = () => {
      setLoadedIndices((current) => new Set(current).add(safeNextIndex))
      if (slideRequestRef.current === requestId) setIndex(safeNextIndex)
    }
    image.onerror = () => {
      failedIndicesRef.current.add(safeNextIndex)
      if (slideRequestRef.current === requestId) showSlide(safeNextIndex + 1)
    }
    const { src, srcSet, sizes } = getImageProps(slides[safeNextIndex].imageUrl, 'hero')
    image.sizes = sizes
    image.srcset = srcSet
    image.src = src
  }

  useEffect(() => {
    const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (motionPreference?.matches) {
      setRotationEnabled(false)
    }
  }, [])

  useEffect(() => {
    if (count <= 1 || !rotationActive) return undefined
    const timer = setInterval(() => showSlide(index + 1), 5500)
    return () => clearInterval(timer)
  }, [count, index, loadedIndices, rotationActive])

  const touchStartX = useRef(null)
  const go = (dir) => showSlide(index + dir)
  function onTouchStart(e) {
    touchStartX.current = e.touches[0].clientX
  }
  function onTouchEnd(e) {
    if (touchStartX.current == null || count <= 1) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
  }

  if (!count) return null
  const safeIndex = index % count

  return (
    <section
      className="home-hero"
      aria-roledescription="carousel"
      aria-label="Featured exhibitions"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((slide, idx) => {
        const active = idx === safeIndex
        return (
          <Link
            key={slide.id}
            href={slide.href}
            prefetch={false}
            className={`home-hero__slide${active ? ' is-active' : ''}`}
            aria-hidden={!active}
            tabIndex={active ? 0 : -1}
          >
            <span className="home-hero__plate">
              {loadedIndices.has(idx) ? (
                <img
                  {...getImageProps(slide.imageUrl, 'hero')}
                  className="home-hero__img"
                  alt=""
                  decoding="async"
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  onError={() => {
                    failedIndicesRef.current.add(idx)
                    if (idx === safeIndex) showSlide(idx + 1)
                  }}
                />
              ) : null}
            </span>
            <span className="home-hero__body">
              <span className="home-hero__status">{slide.statusLabel}</span>
              {slide.artist ? <span className="home-hero__artist">{slide.artist}</span> : null}
              {slide.title ? (
                <span className={`home-hero__title${slide.artist ? '' : ' home-hero__title--solo'}`}>{slide.title}</span>
              ) : null}
              <span className="home-hero__facts">
                {slide.gallery ? <span className="home-hero__gallery">{slide.gallery}</span> : null}
                <span className="home-hero__date">{slide.dates}</span>
              </span>
              <span className="home-hero__link">View exhibition <span aria-hidden="true">→</span></span>
            </span>
          </Link>
        )
      })}

      {count > 1 ? (
        <div className="home-hero__controls">
          <button
            type="button"
            className="home-hero__rotation"
            aria-label={rotationControlActive ? 'Pause featured exhibitions' : 'Play featured exhibitions'}
            onPointerDown={() => {
              rotationPointerIntentRef.current = rotationControlActive
            }}
            onClick={() => {
              const wasActive = rotationPointerIntentRef.current ?? rotationControlActive
              rotationPointerIntentRef.current = null
              if (wasActive) {
                setRotationEnabled(false)
              } else {
                setRotationEnabled(true)
                setFocusPaused(false)
              }
            }}
          >
            {rotationControlActive ? 'Pause' : 'Play'}
          </button>
          <div className="home-hero__dots" role="group" aria-label="Choose featured exhibition">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={idx === safeIndex}
                aria-label={`Show featured exhibition ${idx + 1} of ${count}`}
                className={`home-hero__dot${idx === safeIndex ? ' is-active' : ''}`}
                onClick={() => showSlide(idx)}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
