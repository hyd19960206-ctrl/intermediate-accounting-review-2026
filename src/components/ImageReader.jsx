import { useEffect, useRef, useState } from 'react'
import { getPageImages } from '../utils/materials.js'

const MIN_ZOOM = 100
const MAX_ZOOM = 300
const DEFAULT_ZOOM = 100

function clampZoom(value) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value))
}

function ImageReader({
  chapter,
  onActiveSectionChange,
  onRegisterReset,
  sectionRefs,
  sections,
}) {
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [draggingViewer, setDraggingViewer] = useState(null)
  const dragRef = useRef(null)
  const imagePreviewRef = useRef(null)
  const pinchRef = useRef(null)
  const zoomRef = useRef(DEFAULT_ZOOM)

  useEffect(() => {
    onRegisterReset(() => setZoom(DEFAULT_ZOOM))
  }, [onRegisterReset])

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  useEffect(() => {
    const imagePreview = imagePreviewRef.current

    if (!imagePreview) {
      return undefined
    }

    function handleWheel(event) {
      if (!event.ctrlKey) {
        return
      }

      event.preventDefault()
      setZoom((currentZoom) => clampZoom(currentZoom + (event.deltaY < 0 ? 10 : -10)))
    }

    imagePreview.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      imagePreview.removeEventListener('wheel', handleWheel)
    }
  }, [chapter.id])

  useEffect(() => {
    const imagePreview = imagePreviewRef.current

    if (!imagePreview) {
      return undefined
    }

    function getTouchDistance(touches) {
      const deltaX = touches[0].clientX - touches[1].clientX
      const deltaY = touches[0].clientY - touches[1].clientY

      return Math.hypot(deltaX, deltaY)
    }

    function handleTouchStart(event) {
      if (event.touches.length !== 2) {
        pinchRef.current = null
        return
      }

      pinchRef.current = {
        startDistance: getTouchDistance(event.touches),
        startZoom: zoomRef.current,
      }
    }

    function handleTouchMove(event) {
      if (event.touches.length !== 2 || !pinchRef.current) {
        return
      }

      event.preventDefault()

      const distance = getTouchDistance(event.touches)
      const scale = distance / pinchRef.current.startDistance
      const nextZoom = Math.round((pinchRef.current.startZoom * scale) / 10) * 10

      setZoom(clampZoom(nextZoom))
    }

    function handleTouchEnd(event) {
      if (event.touches.length < 2) {
        pinchRef.current = null
      }
    }

    imagePreview.addEventListener('touchstart', handleTouchStart, { passive: true })
    imagePreview.addEventListener('touchmove', handleTouchMove, { passive: false })
    imagePreview.addEventListener('touchend', handleTouchEnd, { passive: true })
    imagePreview.addEventListener('touchcancel', handleTouchEnd, { passive: true })

    return () => {
      imagePreview.removeEventListener('touchstart', handleTouchStart)
      imagePreview.removeEventListener('touchmove', handleTouchMove)
      imagePreview.removeEventListener('touchend', handleTouchEnd)
      imagePreview.removeEventListener('touchcancel', handleTouchEnd)
    }
  }, [chapter.id])

  useEffect(() => {
    const sectionElements = sections
      .map((section) => sectionRefs.current[section.key])
      .filter(Boolean)

    if (sectionElements.length === 0) {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting)

        if (visibleEntry?.target.dataset.sectionKey) {
          onActiveSectionChange(visibleEntry.target.dataset.sectionKey)
        }
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0,
      },
    )

    sectionElements.forEach((element) => observer.observe(element))

    return () => {
      observer.disconnect()
    }
  }, [chapter.id, onActiveSectionChange, sectionRefs, sections])

  const imageScale = zoom / 100
  const imageMaxWidth = `${zoom * 11}px`

  function changeZoom(step) {
    setZoom((currentZoom) => clampZoom(currentZoom + step))
  }

  function resetZoom() {
    setZoom(DEFAULT_ZOOM)
  }

  function handleViewerPointerDown(event, imageKey) {
    if (event.pointerType !== 'mouse') {
      return
    }

    const viewer = event.currentTarget
    viewer.setPointerCapture(event.pointerId)
    dragRef.current = {
      imageKey,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: viewer.scrollLeft,
      scrollTop: viewer.scrollTop,
    }
    setDraggingViewer(imageKey)
  }

  function handleViewerPointerMove(event) {
    if (event.pointerType !== 'mouse') {
      return
    }

    const drag = dragRef.current

    if (!drag) {
      return
    }

    const viewer = event.currentTarget
    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY

    viewer.scrollLeft = drag.scrollLeft - deltaX
    viewer.scrollTop = drag.scrollTop - deltaY

    if (viewer.scrollHeight <= viewer.clientHeight) {
      window.scrollBy(0, -deltaY)
      drag.startY = event.clientY
    }
  }

  function handleViewerPointerUp(event) {
    if (event.pointerType !== 'mouse') {
      return
    }

    const drag = dragRef.current

    if (drag) {
      event.currentTarget.releasePointerCapture(drag.pointerId)
    }

    dragRef.current = null
    setDraggingViewer(null)
  }

  return (
    <section className="image-preview" ref={imagePreviewRef} aria-live="polite">
      <div className="zoom-toolbar" aria-label="图片缩放控制">
        <button
          className="zoom-button"
          disabled={zoom <= MIN_ZOOM}
          type="button"
          onClick={() => changeZoom(-10)}
        >
          缩小
        </button>
        <span className="zoom-value">{zoom}%</span>
        <button
          className="zoom-button"
          disabled={zoom >= MAX_ZOOM}
          type="button"
          onClick={() => changeZoom(10)}
        >
          放大
        </button>
        <button className="zoom-button" type="button" onClick={resetZoom}>
          重置100%
        </button>
        <span className="zoom-hint">
          提示：电脑按住 Ctrl + 鼠标滚轮，手机双指捏合，可放大/缩小图片
        </span>
      </div>

      {sections.map((section) => (
        <section
          className="reader-section"
          data-section-key={section.key}
          key={section.key}
          ref={(element) => {
            sectionRefs.current[section.key] = element
          }}
        >
          <div className="preview-toolbar">
            <div>
              <h2>
                <span aria-hidden="true">{section.icon}</span>
                {section.title}
              </h2>
              <p>{section.pages}</p>
            </div>
          </div>
          <div className="image-reader">
            {getPageImages(chapter.id, section).map((image) => (
              <div
                className={`image-viewer ${draggingViewer === image.src ? 'dragging' : ''}`}
                key={image.src}
                onPointerDown={(event) => handleViewerPointerDown(event, image.src)}
                onPointerMove={handleViewerPointerMove}
                onPointerUp={handleViewerPointerUp}
                onPointerCancel={handleViewerPointerUp}
                onPointerLeave={handleViewerPointerUp}
              >
                <img
                  alt={`${chapter.number}${chapter.koreanTitle} ${chapter.chineseTitle} ${section.title} 第${image.page}页`}
                  className="material-image"
                  draggable="false"
                  loading="lazy"
                  src={image.src}
                  style={{
                    width: `calc(min(100%, 1100px) * ${imageScale})`,
                    maxWidth: imageMaxWidth,
                  }}
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </section>
  )
}

export default ImageReader
