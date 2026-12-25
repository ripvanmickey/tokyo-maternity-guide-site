(() => {
  // Browsers skip unsupported formats. Also recover if a WebP request fails.
  document.addEventListener('error', ({ target }) => {
    if (target instanceof HTMLImageElement && target.matches('picture.shot img')) {
      target.parentNode.querySelector('source')?.remove()
    }
  }, true)
  const root = document.documentElement
  const jp = root.lang === 'ja'
  // One campaign, with exclusive end dates in Japan. Do not repeat next year.
  const start = Date.parse('2026-12-24T00:00:00+09:00')
  const newYear = Date.parse('2026-12-26T00:00:00+09:00')
  const end = Date.parse('2027-01-08T00:00:00+09:00')
  const now = Date.now()
  if (now >= start && now < end) {
    root.classList.add('winter')
    root.classList.toggle('new-year', now >= newYear)
  }
  document.addEventListener('DOMContentLoaded', () => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    if (!reduce.matches && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            target.classList.remove('pending')
            observer.unobserve(target)
          }
        }
      })
      document.querySelectorAll('.reveal').forEach(item => {
        item.classList.add('pending')
        observer.observe(item)
      })
    }

    const lang = document.querySelector('.lang')
    function syncSection() {
      const sections = [...document.querySelectorAll('main > section')]
      const current = sections.filter(s => s.getBoundingClientRect().top <= innerHeight / 3).pop()
      lang.hash = current && current.id !== 'home' ? current.id : ''
    }
    lang.addEventListener('click', syncSection)

    for (const card of document.querySelectorAll('.card')) {
      const dialog = document.getElementById(card.getAttribute('aria-controls'))
      card.addEventListener('click', () => {
        dialog.showModal()
        dialog.querySelector('.popup').scrollTop = 0
      })
      dialog.querySelector('.close').addEventListener('click', () => dialog.close())
      dialog.addEventListener('click', e => {
        if (e.target === dialog) dialog.close()
      })
      dialog.addEventListener('close', () => card.focus({ preventScroll: true }))
    }
    for (const button of document.querySelectorAll('.copy')) {
      const label = button.textContent
      let timer
      button.addEventListener('click', async () => {
        const product = '在日待产手册'
        try {
          await navigator.clipboard.writeText(product)
          button.textContent = jp ? 'コピーしました' : '已复制'
          clearTimeout(timer)
          timer = setTimeout(() => { button.textContent = label }, 2000)
        } catch {
          window.prompt(jp ? '名前をコピーしてください' : '请长按复制名称', product)
        }
      })
    }

    // 页尾三张卡片：鼠标靠近哪个角，哪个角往里沉，对角翘起
    // 用 offset 尺寸判断位置，不受倾斜影响；正中间留一小块不切换，避免来回晃
    const rockers = [...document.querySelectorAll('.ways > div,.author')]
    const level = el => { el.style.removeProperty('--x'); el.style.removeProperty('--y') }
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return
      for (const el of rockers) {
        const box = el.offsetParent.getBoundingClientRect()
        const x = (e.clientX - box.left - el.offsetLeft) / el.offsetWidth * 2 - 1
        const y = (e.clientY - box.top - el.offsetTop) / el.offsetHeight * 2 - 1
        if (Math.abs(x) > 1 || Math.abs(y) > 1) { level(el); continue }
        for (const [name, v] of [['--x', x], ['--y', y]])
          if (Math.abs(v) > .12 || !el.style.getPropertyValue(name)) el.style.setProperty(name, v < 0 ? -1 : 1)
      }
    })
    document.documentElement.addEventListener('pointerleave', () => rockers.forEach(level))
  })
})()
