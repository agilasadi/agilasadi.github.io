const LAND_SLACK_PX = 1
const TAIL_MIN_VIEWPORT = 0.25

export function sectionStarts(landings, contentEnd, maxScroll, tailMin) {
    const starts = landings.map((landing) => Math.max(0, landing))
    let anchor = 0

    starts.forEach((start, index) => {
        if (start <= maxScroll - tailMin) {
            anchor = index
        }
    })

    const from = starts[anchor]
    const height = contentEnd - from

    for (let index = anchor + 1; index < starts.length; index += 1) {
        starts[index] = from + (maxScroll - from) * ((starts[index] - from) / height)
    }

    return starts
}

export function readingPosition(starts, maxScroll, scroll) {
    let active = 0

    starts.forEach((start, index) => {
        if (start <= scroll + LAND_SLACK_PX) {
            active = index
        }
    })

    const end = starts[active + 1] ?? maxScroll
    const span = end - starts[active]
    const read = span > 0 ? (scroll - starts[active]) / span : 1

    return { active, read: Math.min(1, Math.max(0, read)) }
}

export function bootArticleToc(root = document) {
    const body = root.querySelector('.article-body')
    const links = Array.from(root.querySelectorAll('.article-toc a[href^="#"]'))
    const entries = links
        .map((link) => ({ link, target: root.getElementById(link.getAttribute('href').slice(1)) }))
        .filter((entry) => entry.target)

    if (!body || entries.length === 0) {
        return
    }

    let current = null
    let ticking = false

    function measure() {
        const scrolling = root.scrollingElement || root.documentElement
        const scroll = window.scrollY
        const maxScroll = scrolling.scrollHeight - window.innerHeight
        const landings = entries.map(({ target }) => (
            target.getBoundingClientRect().top + scroll - parseFloat(getComputedStyle(target).scrollMarginTop)
        ))
        const starts = sectionStarts(
            landings,
            body.getBoundingClientRect().bottom + scroll,
            maxScroll,
            window.innerHeight * TAIL_MIN_VIEWPORT,
        )

        return readingPosition(starts, maxScroll, scroll)
    }

    function update() {
        ticking = false
        const { active, read } = measure()

        entries.forEach(({ link }, index) => {
            const value = index < active ? 1 : index > active ? 0 : read
            link.style.setProperty('--section-read', value.toFixed(3))
        })

        const next = entries[active]

        if (next === current) {
            return
        }

        if (current) {
            current.link.removeAttribute('aria-current')
            current.link.closest('li')?.classList.remove('is-active')
        }

        next.link.setAttribute('aria-current', 'location')
        next.link.closest('li')?.classList.add('is-active')
        current = next
    }

    function requestUpdate() {
        if (ticking) {
            return
        }

        ticking = true
        requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)
    window.addEventListener('hashchange', requestUpdate)
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => bootArticleToc())
} else {
    bootArticleToc()
}
