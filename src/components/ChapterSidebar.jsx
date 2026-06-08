function ChapterSidebar({ activeKey, onScrollToSection, onScrollToTop, sections }) {
  return (
    <aside className="sticky-sidebar" aria-label="章节目录">
      <nav className="sidebar-nav">
        {sections.map((section) => (
          <button
            className={`sidebar-link ${section.key === activeKey ? 'active' : ''}`}
            key={section.key}
            type="button"
            onClick={() => onScrollToSection(section.key)}
          >
            <span aria-hidden="true">{section.icon}</span>
            {section.title}
          </button>
        ))}
        <button className="sidebar-link" type="button" onClick={onScrollToTop}>
          <span aria-hidden="true">↑</span>
          回到顶部
        </button>
      </nav>
    </aside>
  )
}

export default ChapterSidebar
