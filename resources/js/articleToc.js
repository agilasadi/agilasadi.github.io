const ACTIVE_LINE = 0.3
const BOTTOM_SLACK_PX = 2

export function bootArticleToc(root = document) {
    const links = Array.from(root.querySelectorAll('.article-toc a[href^="#"]'))
    const entries = links
        .map((link) => ({ link, target: root.getElementById(link.getAttribute('href').slice(1)) }))
        .filter((entry) => entry.target)

    if (entries.length === 0) {
        return
    }

    let current = null
    let ticking = false

    function activeEntry() {
        const scrolling = root.scrollingElement || root.documentElement
        const atBottom = window.scrollY > 0
            && window.innerHeight + window.scrollY >= scrolling.scrollHeight - BOTTOM_SLACK_PX

        if (atBottom) {
            return entries[entries.length - 1]
        }

        const line = window.innerHeight * ACTIVE_LINE
        let active = entries[0]

        for (const entry of entries) {
            if (entry.target.getBoundingClientRect().top <= line) {
                active = entry
            }
        }

        return active
    }

    function update() {
        ticking = false
        const next = activeEntry()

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
