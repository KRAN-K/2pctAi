// Startup diagnostics: if the UI has not mounted a few seconds after load,
// print the error and WebView version on screen instead of a blank page.
(function () {
  var errors = []
  function add(m) { errors.push(String(m).slice(0, 400)) }
  window.addEventListener('error', function (e) {
    add((e.message || 'error') + (e.filename ? ' @ ' + e.filename.split('/').pop() + ':' + e.lineno : ''))
  })
  window.addEventListener('unhandledrejection', function (e) {
    add('promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason))
  })
  setTimeout(function () {
    var root = document.getElementById('root')
    if (root && root.childElementCount > 0) return
    var d = document.createElement('div')
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;color:#000;padding:16px;overflow:auto;font:12px monospace;white-space:pre-wrap'
    d.textContent = '2%Ai+ failed to start\n\n' + navigator.userAgent + '\n\n' + (errors.join('\n\n') || 'No JS errors captured (script may have been blocked).')
    document.body.appendChild(d)
  }, 6000)
})()
