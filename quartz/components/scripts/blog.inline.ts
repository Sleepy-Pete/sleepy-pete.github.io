// The buttons above the Blog list show one group of entries at a time.
// Without JavaScript the whole list shows.
document.addEventListener("nav", () => {
  const blog = document.querySelector(".blog")
  if (!blog) return

  const buttons = [...blog.querySelectorAll<HTMLButtonElement>(".blog-filters button")]

  const show = (group: string) => {
    buttons.forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.group === group)),
    )
    blog.querySelectorAll<HTMLElement>(".blog-year").forEach((year) => {
      const entries = [...year.querySelectorAll<HTMLElement>(".blog-entry")]
      entries.forEach((entry) => (entry.hidden = group !== "" && entry.dataset.group !== group))
      year.hidden = entries.every((entry) => entry.hidden)
    })
  }

  buttons.forEach((button) =>
    button.addEventListener("click", () => show(button.dataset.group ?? "")),
  )
})
