// Click a picture in an article to see it whole and at full size.
// The page shows small copies (static/images/optimized/...); the viewer loads
// the large one with the same path under static/images/full/. `data-full` on an
// <img> names another file. If there is no large file, the page's own is shown.

const PICTURES = "article img"
const NOT_PICTURES = "a, .hero, .showcase, .yt-lite, .card-grid"

function fullSource(img: HTMLImageElement): string {
  return img.dataset.full ?? img.src.replace("/static/images/optimized/", "/static/images/full/")
}

function captionOf(img: HTMLImageElement): string {
  return img.closest("figure")?.querySelector("figcaption")?.textContent?.trim() || img.alt
}

function button(className: string, label: string, text: string): HTMLButtonElement {
  const el = document.createElement("button")
  el.type = "button"
  el.className = className
  el.setAttribute("aria-label", label)
  el.textContent = text
  return el
}

document.addEventListener("nav", () => {
  const pictures = [...document.querySelectorAll<HTMLImageElement>(PICTURES)].filter(
    (img) => !img.closest(NOT_PICTURES) && !img.classList.contains("studio-logo"),
  )
  if (pictures.length === 0) return

  const dialog = document.createElement("dialog")
  dialog.className = "lightbox"
  dialog.setAttribute("aria-label", "Picture viewer")

  const stage = document.createElement("div")
  stage.className = "lightbox-stage"
  const picture = document.createElement("img")
  stage.append(picture)

  const caption = document.createElement("p")
  caption.className = "lightbox-caption"
  const close = button("lightbox-close", "Close", "×")
  const previous = button("lightbox-previous", "Previous picture", "‹")
  const next = button("lightbox-next", "Next picture", "›")
  dialog.append(stage, caption, close, previous, next)
  dialog.classList.toggle("single", pictures.length === 1)
  document.body.append(dialog)

  let current = 0

  // A second click shows every pixel when the picture is larger than the window
  const updateZoom = () => {
    dialog.classList.remove("zoomed")
    const larger =
      picture.naturalWidth > picture.clientWidth + 1 ||
      picture.naturalHeight > picture.clientHeight + 1
    dialog.classList.toggle("can-zoom", larger)
  }

  const show = (index: number) => {
    current = (index + pictures.length) % pictures.length
    const source = pictures[current]
    dialog.classList.remove("zoomed", "can-zoom")
    picture.alt = source.alt
    picture.src = fullSource(source)
    const text = captionOf(source)
    caption.textContent =
      pictures.length > 1 ? `${text} (${current + 1} of ${pictures.length})` : text
  }

  picture.addEventListener("load", updateZoom)
  picture.addEventListener("error", () => {
    const fallback = pictures[current].src
    if (picture.src !== fallback) picture.src = fallback
  })

  const open = (index: number) => {
    show(index)
    dialog.showModal()
    document.documentElement.classList.add("lightbox-open")
  }

  pictures.forEach((img, index) => {
    img.classList.add("opens-full")
    img.tabIndex = 0
    img.setAttribute("role", "button")
    img.setAttribute("aria-label", `Open the full picture: ${img.alt}`)
    img.addEventListener("click", () => open(index))
    img.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return
      event.preventDefault()
      open(index)
    })
  })

  close.addEventListener("click", () => dialog.close())
  previous.addEventListener("click", () => show(current - 1))
  next.addEventListener("click", () => show(current + 1))
  picture.addEventListener("click", (event) => {
    if (!dialog.classList.contains("can-zoom")) return
    const box = picture.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    if (dialog.classList.toggle("zoomed")) {
      stage.scrollLeft = x * picture.clientWidth - stage.clientWidth / 2
      stage.scrollTop = y * picture.clientHeight - stage.clientHeight / 2
    }
  })
  stage.addEventListener("click", (event) => {
    if (event.target === stage) dialog.close()
  })
  dialog.addEventListener("keydown", (event) => {
    // The search and graph panels cancel Escape for the whole page, so close here
    if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      dialog.close()
      return
    }
    if (pictures.length === 1) return
    if (event.key === "ArrowLeft") show(current - 1)
    if (event.key === "ArrowRight") show(current + 1)
  })
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("lightbox-open")
    picture.removeAttribute("src")
  })

  window.addCleanup(() => {
    document.documentElement.classList.remove("lightbox-open")
    dialog.remove()
  })
})
