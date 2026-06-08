import { useCallback, useRef, useState } from 'react'
import { Link, Navigate, Route, Routes, useParams } from 'react-router-dom'
import ChapterSidebar from './components/ChapterSidebar.jsx'
import FloatingActions from './FloatingActions.jsx'
import ImageReader from './components/ImageReader.jsx'
import MobileSectionNav from './components/MobileSectionNav.jsx'
import { chapters, sections } from './data/chapters.js'
import './App.css'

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
            <span>{chapters.length}</span>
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
  const [activeKey, setActiveKey] = useState(sections[0].key)
  const sectionRefs = useRef({})
  const resetImageZoomRef = useRef(() => {})

  const registerResetImageZoom = useCallback((resetZoom) => {
    resetImageZoomRef.current = resetZoom
  }, [])

  const handleActiveSectionChange = useCallback((sectionKey) => {
    setActiveKey(sectionKey)
  }, [])

  if (!chapter) {
    return <Navigate to="/" replace />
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

  function resetImageZoom() {
    resetImageZoomRef.current()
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
          <ChapterSidebar
            activeKey={activeKey}
            sections={sections}
            onScrollToSection={scrollToSection}
            onScrollToTop={scrollToTop}
          />

          <div className="chapter-content">
            <MobileSectionNav
              activeKey={activeKey}
              sections={sections}
              onScrollToSection={scrollToSection}
            />
            <ImageReader
              chapter={chapter}
              sectionRefs={sectionRefs}
              sections={sections}
              onActiveSectionChange={handleActiveSectionChange}
              onRegisterReset={registerResetImageZoom}
            />
          </div>
        </div>
      </main>
      <FloatingActions showImageReset onResetImageZoom={resetImageZoom} />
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
