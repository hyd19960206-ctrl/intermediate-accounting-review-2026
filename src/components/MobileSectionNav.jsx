function MobileSectionNav({ activeKey, onScrollToSection, sections }) {
  return (
    <nav className="mobile-section-nav" aria-label="章节内容导航">
      {sections.map((section) => (
        <button
          className={`mobile-section-link ${section.key === activeKey ? 'active' : ''}`}
          key={section.key}
          type="button"
          onClick={() => onScrollToSection(section.key)}
        >
          {section.title}
        </button>
      ))}
    </nav>
  )
}

export default MobileSectionNav
