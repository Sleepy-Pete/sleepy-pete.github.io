// Draws the places where a film was shown: a world map, a larger map of Europe,
// and the same places as a list. The outlines are two pictures in static/maps
// (from Natural Earth, public domain). The points are calculated here from
// latitude and longitude, so a new place needs only a line in the data file.
//
// The site of Studio Syro uses the same file. Change both together.

export type Place = {
  country: string
  lat: number
  lon: number
  /** Side of the point on which its name stands */
  label: "left" | "right" | "top" | "bottom"
}
export type Screening = { year: number; place: string; name: string }
export type FilmMapData = { places: Record<string, Place>; screenings: Screening[] }

type Point = [x: number, y: number]
type View = {
  project: (lat: number, lon: number) => Point
  /** Edges of the picture, in units of the earth's radius */
  frame: { left: number; right: number; top: number; bottom: number }
}

const rad = (degrees: number) => (degrees * Math.PI) / 180

// Equal Earth projection, with 10 degrees east in the middle
function equalEarth(lat: number, lon: number): Point {
  const m = Math.sqrt(3) / 2
  const t = Math.asin(m * Math.sin(rad(lat)))
  const [a, b, c, d] = [1.340264, -0.081106, 0.000893, 0.003796]
  const slope = a + 3 * b * t ** 2 + 7 * c * t ** 6 + 9 * d * t ** 8
  return [
    (rad(lon - 10) * Math.cos(t)) / (m * slope),
    t * (a + b * t ** 2 + c * t ** 6 + d * t ** 8),
  ]
}

// Lambert azimuthal equal-area projection around 45 degrees north, 4.5 degrees east
function europe(lat: number, lon: number): Point {
  const [p, p0, l] = [rad(lat), rad(45), rad(lon - 4.5)]
  const k = Math.sqrt(
    2 / (1 + Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)),
  )
  return [
    k * Math.cos(p) * Math.sin(l),
    k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)),
  ]
}

export const VIEWS: Record<"world" | "europe", View> = {
  world: { project: equalEarth, frame: { left: -2.62, right: 2.62, top: 1.24, bottom: -0.96 } },
  europe: {
    project: europe,
    frame: { left: -0.165, right: 0.225, top: 0.15, bottom: -0.162 },
  },
}

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")

function position(view: View, { lat, lon }: Place) {
  const [x, y] = view.project(lat, lon)
  const { left, right, top, bottom } = view.frame
  return { x: (100 * (x - left)) / (right - left), y: (100 * (top - y)) / (top - bottom) }
}

const inside = ({ x, y }: { x: number; y: number }) => x > 0 && x < 100 && y > 0 && y < 100
const at = ({ x, y }: { x: number; y: number }) => `left:${x.toFixed(2)}%;top:${y.toFixed(2)}%`

export function filmMap({ places, screenings }: FilmMapData): string {
  const names = Object.keys(places).filter((name) => screenings.some((s) => s.place === name))
  const missing = screenings.find((s) => !places[s.place])
  if (missing) throw new Error(`Film map: "${missing.place}" has no position`)

  const inEurope = names.filter((name) => inside(position(VIEWS.europe, places[name])))
  const elsewhere = names.filter((name) => !inEurope.includes(name))
  const countries = new Set(names.map((name) => places[name].country))

  const pin = (view: View, name: string) => {
    const shown = screenings
      .filter((s) => s.place === name)
      .map((s) => `<span>${escape(s.name)}, ${s.year}</span>`)
      .join("")
    const spot = position(view, places[name])
    const edge = spot.x > 66 ? " film-map-pin-end" : spot.x < 34 ? " film-map-pin-start" : ""
    return `<div class="film-map-pin film-map-label-${places[name].label}${edge}" style="${at(spot)}"><span class="film-map-name">${escape(name)}</span><span class="film-map-tip">${shown}</span></div>`
  }

  const spots = inEurope.map((name) => position(VIEWS.world, places[name]))
  const xs = spots.map((s) => s.x)
  const ys = spots.map((s) => s.y)
  const box = [
    Math.min(...xs) - 1.4,
    Math.min(...ys) - 3,
    Math.max(...xs) + 1.4,
    Math.max(...ys) + 3,
  ]
  const boxStyle = `left:${box[0].toFixed(2)}%;top:${box[1].toFixed(2)}%;width:${(box[2] - box[0]).toFixed(2)}%;height:${(box[3] - box[1]).toFixed(2)}%`

  const years = [...new Set(screenings.map((s) => s.year))].sort((a, b) => b - a)
  const row = (s: Screening) =>
    `<li><strong>${escape(s.name)}</strong><span>${escape(s.place)}, ${escape(places[s.place].country)}</span></li>`

  return [
    `<div class="film-map">`,
    `<div class="film-map-numbers"><div><strong>${screenings.length}</strong><span>presentations</span></div><div><strong>${names.length}</strong><span>cities and regions</span></div><div><strong>${countries.size}</strong><span>countries</span></div></div>`,
    // The maps are pictures of the list below, so screen readers skip them
    `<div class="film-map-view film-map-world" aria-hidden="true"><div class="film-map-land"></div>`,
    ...spots.map((spot) => `<div class="film-map-dot" style="${at(spot)}"></div>`),
    `<div class="film-map-box" style="${boxStyle}"><span class="film-map-name">Europe</span></div>`,
    ...elsewhere.map((name) => pin(VIEWS.world, name)),
    `</div>`,
    `<div class="film-map-view film-map-europe" aria-hidden="true"><div class="film-map-land"></div>`,
    ...inEurope.map((name) => pin(VIEWS.europe, name)),
    `</div>`,
    `<details class="film-map-list"><summary>All ${screenings.length} presentations</summary>`,
    `<dl>`,
    ...years.map(
      (year) =>
        `<div><dt>${year}</dt><dd><ul>${screenings
          .filter((s) => s.year === year)
          .map(row)
          .join("")}</ul></dd></div>`,
    ),
    `</dl>`,
    `</details>`,
    `</div>`,
  ].join("\n")
}
