// Startup diagnostics. Shows a small "JS running" badge right away, and if the
// app is still on its loading screen (or empty) after 7s, prints a report.
(function () {
  var logs = []
  function add(m) { logs.push(String(m).slice(0, 500)); if (logs.length > 40) logs.shift() }
  window.addEventListener('error', function (e) {
    add('ERROR: ' + (e.message || 'error') + (e.filename ? ' @ ' + e.filename.split('/').pop() + ':' + e.lineno : ''))
  })
  window.addEventListener('unhandledrejection', function (e) {
    add('REJECTION: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason))
  })
  ;['error', 'warn'].forEach(function (k) {
    var orig = console[k]
    console[k] = function () {
      try { add(k.toUpperCase() + ': ' + Array.prototype.slice.call(arguments).join(' ')) } catch (_) {}
      return orig.apply(console, arguments)
    }
  })
  function badge() {
    var b = document.createElement('div')
    b.textContent = 'JS ok'
    b.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99998;font:10px monospace;color:#999;pointer-events:none'
    document.body.appendChild(b)
    setTimeout(function () { b.remove() }, 4000)
  }
  if (document.body) badge(); else document.addEventListener('DOMContentLoaded', badge)
  setTimeout(function () {
    var root = document.getElementById('root')
    var stuck = !!document.getElementById('initial-loader') || !root || root.childElementCount === 0
    if (!stuck) return
    var d = document.createElement('div')
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff;color:#000;padding:16px;overflow:auto;font:12px monospace;white-space:pre-wrap'
    d.textContent = '2%Ai+ is stuck on startup\n\nurl: ' + location.href +
      '\ntauri bridge: ' + (typeof window.__TAURI_INTERNALS__) +
      '\nroot children: ' + (root ? root.childElementCount : 'no root') +
      '\nloader present: ' + !!document.getElementById('initial-loader') +
      '\n\n' + navigator.userAgent + '\n\n' + (logs.join('\n\n') || 'No JS errors captured.')
    document.body.appendChild(d)
  }, 7000)
})()
