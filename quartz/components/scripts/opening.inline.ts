// The titles at the top of the homepage take turns. Each `.opening-title` in
// content/index.md holds a picture and a caption; this script adds the row of
// names under them. The line above the current name fills up, and its end calls
// the next title, so the time per title stands in styles/showcase.scss.
// Only the first picture loads with the page. The others load one step ahead.

document.addEventListener("nav", () => {
  const opening = document.querySelector<HTMLElement>(".opening")
  const text = opening?.querySelector(".opening-text")
  if (!opening || !text) return
  const titles = [...opening.querySelectorAll<HTMLElement>(".opening-title")]
  if (titles.length < 2) return

  const load = (title: HTMLElement): Promise<void> => {
    const source = title.querySelector<HTMLSourceElement>("source[data-srcset]")
    const img = title.querySelector<HTMLImageElement>("img")!
    if (source) {
      source.srcset = source.dataset.srcset!
      source.removeAttribute("data-srcset")
    }
    if (img.dataset.src) {
      img.src = img.dataset.src
      img.removeAttribute("data-src")
    }
    return img.decode().catch(() => {})
  }

  const row = document.createElement("div")
  row.className = "opening-row"
  row.setAttribute("role", "group")
  row.setAttribute("aria-label", "Titles")
  const names = titles.map((title, index) => {
    const name = document.createElement("button")
    name.type = "button"
    name.innerHTML = "<i></i><span></span>"
    name.querySelector("span")!.textContent = title.dataset.name ?? ""
    // Somebody who picks a title wants to look at it, so the turns stop
    name.addEventListener("click", () => {
      play(false)
      show(index)
    })
    row.append(name)
    return name
  })
  const pause = document.createElement("button")
  pause.type = "button"
  pause.className = "opening-pause"
  pause.addEventListener("click", () => play(opening.classList.contains("paused")))
  row.append(pause)
  text.append(row)

  const play = (on: boolean) => {
    opening.classList.toggle("paused", !on)
    pause.setAttribute("aria-label", on ? "Pause the pictures" : "Play the pictures")
  }

  let wanted = 0
  const show = async (index: number) => {
    wanted = index
    await load(titles[index])
    if (wanted !== index) return // another title was picked while this one loaded
    titles.forEach((title, i) => title.classList.toggle("on", i === index))
    names.forEach((name, i) => {
      name.classList.toggle("on", i === index)
      if (i === index) name.setAttribute("aria-current", "true")
      else name.removeAttribute("aria-current")
    })
    void load(titles[(index + 1) % titles.length])
  }

  row.addEventListener("animationend", () => show((wanted + 1) % titles.length))

  // No turns while the pictures are out of view
  const view = new IntersectionObserver(([entry]) =>
    opening.classList.toggle("away", !entry.isIntersecting),
  )
  view.observe(opening)

  play(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  void show(0)

  window.addCleanup(() => {
    view.disconnect()
    row.remove()
  })
})
