(function () {
  function getCookie(name) {
    const cookies = document.cookie ? document.cookie.split(';') : []
    for (const cookie of cookies) {
      const [key, ...value] = cookie.trim().split('=')
      if (key === name) return decodeURIComponent(value.join('='))
    }
    return ''
  }

  function syncEditor(wrapper) {
    const editor = wrapper.querySelector('[data-content-editor]')
    const source = wrapper.querySelector('[data-content-source]')
    if (editor && source) source.value = editor.innerHTML
  }

  function uploadImage(wrapper, file) {
    const editor = wrapper.querySelector('[data-content-editor]')
    const formData = new FormData()
    formData.append('image', file)
    editor.classList.add('is-uploading')

    fetch(editor.dataset.uploadUrl, {
      method: 'POST',
      body: formData,
      credentials: 'same-origin',
      headers: {'X-CSRFToken': getCookie('csrftoken')},
    })
      .then(response => response.json().then(data => ({ok: response.ok, data})))
      .then(({ok, data}) => {
        if (!ok) throw new Error(data.error || 'آپلود تصویر انجام نشد.')
        const image = document.createElement('img')
        image.src = data.url
        image.alt = 'تصویر مقاله'
        image.className = 'article-inline-image'
        editor.focus()
        document.execCommand('insertHTML', false, image.outerHTML)
        syncEditor(wrapper)
      })
      .catch(error => window.alert(error.message))
      .finally(() => editor.classList.remove('is-uploading'))
  }

  function initialize(wrapper) {
    const editor = wrapper.querySelector('[data-content-editor]')
    const source = wrapper.querySelector('[data-content-source]')
    if (!editor || !source) return

    wrapper.querySelectorAll('[data-command]').forEach(button => {
      button.addEventListener('click', () => {
        editor.focus()
        document.execCommand(button.dataset.command, false, button.dataset.value || null)
        syncEditor(wrapper)
      })
    })

    const input = wrapper.querySelector('[data-image-input]')
    wrapper.querySelector('[data-action="image"]').addEventListener('click', () => input.click())
    input.addEventListener('change', event => {
      if (event.target.files[0]) uploadImage(wrapper, event.target.files[0])
      event.target.value = ''
    })

    editor.addEventListener('input', () => syncEditor(wrapper))
    editor.addEventListener('blur', () => syncEditor(wrapper))
    const form = editor.closest('form')
    if (form) form.addEventListener('submit', () => syncEditor(wrapper))
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.elder-rich-editor').forEach(initialize)
  })
})()
