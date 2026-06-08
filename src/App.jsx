import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom'
import FloatingActions from './FloatingActions.jsx'
import './App.css'

const MIN_ZOOM = 50
const MAX_ZOOM = 300
const DEFAULT_ZOOM = 100

const defaultSections = [
  {
    key: 'knowledge',
    icon: '📘',
    title: '知识点',
    pages: 'page-01.png',
    startPage: 1,
    endPage: 1,
  },
  {
    key: 'examples',
    icon: '📝',
    title: '书上例题',
    pages: 'page-02.png ~ page-04.png',
    startPage: 2,
    endPage: 4,
  },
  {
    key: 'exercises',
    icon: '📚',
    title: '课后题',
    pages: 'page-05.png ~ page-09.png',
    startPage: 5,
    endPage: 9,
  },
]

const chapters = [
  {
    id: 'chapter05',
    number: '第5章',
    koreanTitle: '무형자산',
    chineseTitle: '无形资产',
  },
  {
    id: 'chapter06',
    number: '第6章',
    koreanTitle: '투자부동산',
    chineseTitle: '投资性房地产',
  },
  {
    id: 'chapter09',
    number: '第9章',
    koreanTitle: '수익',
    chineseTitle: '收益',
  },
  {
    id: 'chapter10',
    number: '第10章',
    koreanTitle: '금융부채',
    chineseTitle: '金融负债',
  },
  {
    id: 'chapter11',
    number: '第11章',
    koreanTitle: '충당부채와 우발부채',
    chineseTitle: '预计负债与或有负债',
  },
  {
    id: 'chapter12',
    number: '第12章',
    koreanTitle: '지분상품과 자본',
    chineseTitle: '权益工具与资本',
  },
]

function clampZoom(value) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value))
}

function getPageImages(chapter, section) {
  const images = []

  for (let page = section.startPage; page <= section.endPage; page += 1) {
    const pageNumber = String(page).padStart(2, '0')
    images.push({
      page,
      src: `/materials/${chapter.id}/page-${pageNumber}.png`,
    })
  }

  return images
}

function HomePage() {
  return (
    <>
      <main className="page home-page">
        <section className="home-hero">
          <div className="hero-copy">
            <p className="eyebrow">中级会计1 期末复习系统</p>
            <h1>把期末复习整理成一间清爽的知识库</h1>
            <p className="hero-subtitle">
              按章节阅读知识点、书上例题和课后题，韩中双语标题帮助你快速定位重点。
            </p>
          </div>
          <div className="hero-panel" aria-label="复习进度概览">
            <span>6</span>
            <strong>个复习章节</strong>
            <p>图片阅读 · Ctrl滚轮缩放 · 章节目录</p>
          </div>
        </section>

        <section className="section-heading">
          <div>
            <p className="eyebrow">Chapter Library</p>
            <h2>章节资料库</h2>
          </div>
          <p>选择一个章节开始阅读。</p>
        </section>

        <section className="chapter-grid" aria-label="章节列表">
          {chapters.map((chapter) => (
            <Link className="chapter-card" key={chapter.id} to={`/chapters/${chapter.id}`}>
              <span className="chapter-number">{chapter.number}</span>
              <strong className="chapter-title-ko">{chapter.koreanTitle}</strong>
              <span className="chapter-title-cn">{chapter.chineseTitle}</span>
              <span className="chapter-action">进入详情</span>
            </Link>
          ))}
        </section>
      </main>
      <FloatingActions />
    </>
  )
}

function ChapterPage() {
  const { chapterId } = useParams()
  const chapter = chapters.find((item) => item.id === chapterId)
  const [activeKey, setActiveKey] = useState('knowledge')
  const [zoom, setZoom] = useState(DEFAULT_ZOOM)
  const [draggingViewer, setDraggingViewer] = useState(null)
  const dragRef = useRef(null)
  const imagePreviewRef = useRef(null)
  const sectionRefs = useRef({})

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
  }, [chapterId])

  useEffect(() => {
    const sectionElements = defaultSections
      .map((section) => sectionRefs.current[section.key])
      .filter(Boolean)

    if (sectionElements.length === 0) {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting)

        if (visibleEntry?.target.dataset.sectionKey) {
          setActiveKey(visibleEntry.target.dataset.sectionKey)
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
  }, [chapterId])

  if (!chapter) {
    return <Navigate to="/" replace />
  }

  const imageScale = zoom / 100
  const imageMaxWidth = `${zoom * 11}px`

  function changeZoom(step) {
    setZoom((currentZoom) => clampZoom(currentZoom + step))
  }

  function resetZoom() {
    setZoom(DEFAULT_ZOOM)
  }

  function scrollToSection(sectionKey) {
    sectionRefs.current[sectionKey]?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  function handleViewerPointerDown(event, imageKey) {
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
    const drag = dragRef.current

    if (drag) {
      event.currentTarget.releasePointerCapture(drag.pointerId)
    }

    dragRef.current = null
    setDraggingViewer(null)
  }

  return (
    <>
      <main className="page chapter-page">
        <Link className="back-link" to="/">
          返回首页
        </Link>

        <section className="page-header detail-header">
          <p className="eyebrow">{chapter.number}</p>
          <h1>{chapter.koreanTitle}</h1>
          <p className="detail-title-cn">{chapter.chineseTitle}</p>
        </section>

        <div className="chapter-layout">
          <aside className="sticky-sidebar" aria-label="章节目录">
            <nav className="sidebar-nav">
              {defaultSections.map((section) => (
                <button
                  className={`sidebar-link ${section.key === activeKey ? 'active' : ''}`}
                  key={section.key}
                  type="button"
                  onClick={() => scrollToSection(section.key)}
                >
                  <span aria-hidden="true">{section.icon}</span>
                  {section.title}
                </button>
              ))}
              <button className="sidebar-link" type="button" onClick={scrollToTop}>
                <span aria-hidden="true">↑</span>
                回到顶部
              </button>
            </nav>
          </aside>

          <div className="chapter-content">
            <nav className="mobile-section-nav" aria-label="章节内容导航">
              {defaultSections.map((section) => (
                <button
                  className={`mobile-section-link ${section.key === activeKey ? 'active' : ''}`}
                  key={section.key}
                  type="button"
                  onClick={() => scrollToSection(section.key)}
                >
                  {section.title}
                </button>
              ))}
            </nav>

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
                <span className="zoom-hint">提示：按住 Ctrl + 鼠标滚轮可放大/缩小图片</span>
              </div>

              {defaultSections.map((section) => (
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
                    {getPageImages(chapter, section).map((image) => (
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
          </div>
        </div>
      </main>
      <FloatingActions showImageReset onResetImageZoom={resetZoom} />
    </>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/chapters/:chapterId" element={<ChapterPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
