import { bootPointerRing } from './pointerRing.js'
import { bootPointerTexture } from './pointerTexture.js'

export const READING_SCROLL_PX = 1

function boot() {
    const texture = bootPointerTexture()
    let reading = window.scrollY >= READING_SCROLL_PX

    bootPointerRing(document, {
        onPosition: (...args) => {
            if (!reading) {
                texture.gather(...args)
            }
        },
        onLeave: texture.disperse,
    })

    window.addEventListener('scroll', () => {
        const next = window.scrollY >= READING_SCROLL_PX

        if (next && !reading) {
            texture.disperse()
        }

        reading = next
    }, { passive: true })

    texture.setEnabled(true)

    const toggle = document.querySelector('[data-dots-toggle]')

    if (toggle) {
        toggle.addEventListener('pointerdown', (event) => event.stopPropagation())
        toggle.addEventListener('click', () => {
            const next = toggle.getAttribute('aria-checked') !== 'true'
            const rect = toggle.getBoundingClientRect()
            toggle.setAttribute('aria-checked', String(next))
            texture.setEnabled(next, {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
            })
        })
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot)
} else {
    boot()
}
