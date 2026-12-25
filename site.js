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
  })
})()
