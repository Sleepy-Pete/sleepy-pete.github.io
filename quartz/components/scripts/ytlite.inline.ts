// The page holds a still picture for each YouTube video (see
// plugins/transformers/youtube.ts). A click puts the player in its place, so
// nothing from YouTube loads on a page where no video is played.

// One listener on the document also covers pages opened without a reload and
// the previews of links.
document.addEventListener("click", (event) => {
  const button = (event.target as Element | null)?.closest?.(".yt-lite-play")
  const wrap = button?.closest<HTMLElement>(".yt-lite")
  if (!wrap) return

  const params = new URLSearchParams(wrap.dataset.params)
  params.set("autoplay", "1")
  params.set("rel", "0")
  params.set("playsinline", "1")

  const player = document.createElement("iframe")
  player.src = `https://www.youtube-nocookie.com/embed/${wrap.dataset.video}?${params}`
  player.title = wrap.dataset.title ?? "Video"
  player.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  player.allowFullscreen = true
  wrap.replaceChildren(player)
  player.focus()
})
