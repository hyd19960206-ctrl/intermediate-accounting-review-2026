import { useEffect, useState } from 'react'

function FloatingActions({ showImageReset = false, onResetImageZoom }) {
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    function handleScroll() {
      setShowBackToTop(window.scrollY > 300)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  if (!showBackToTop && !showImageReset) {
    return null
  }

  return (
    <div className="floating-actions" aria-label="悬浮操作">
      {showImageReset ? (
        <button className="floating-action" type="button" onClick={onResetImageZoom}>
          <span>100%</span>
          <strong>图片还原</strong>
        </button>
      ) : null}
      {showBackToTop ? (
        <button className="floating-action" type="button" onClick={scrollToTop}>
          <span aria-hidden="true">↑</span>
          <strong>回到顶端</strong>
        </button>
      ) : null}
    </div>
  )
}

export default FloatingActions
