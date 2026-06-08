export function getPageImages(chapterId, section) {
  const images = []

  for (let page = section.startPage; page <= section.endPage; page += 1) {
    const pageNumber = String(page).padStart(2, '0')
    images.push({
      page,
      src: `/materials/${chapterId}/page-${pageNumber}.png`,
    })
  }

  return images
}
