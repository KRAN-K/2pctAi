// Startup diagnostics. Shows a small "JS running" badge right away, and if the
// app is still on its loading screen (or empty) after 7s, prints a report.
(function () {
  var logs = []
  function add(m) { logs.push(String(m).slice(0, 500)); if (logs.length > 40) logs.shift() }
  window.addEventListener('error', function (e) {
    add('ERROR: ' + (e.message || 'error') + (e.filename ? ' @ ' + e.filename.split('/').pop() + ':' + e.lineno : ''))
  })
  // Resource load errors do not bubble: capture them on the way down.
  window.addEventListener('error', function (e) {
    var t = e.target
    if (t && t !== window && (t.src || t.href)) add('RESOURCE FAILED: ' + (t.src || t.href))
  }, true)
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
    // Test-load the main module and report exactly what happens.
    var m = document.querySelector('script[type=module][src]')
    if (m) {
      var src = m.getAttribute('src')
      fetch(src).then(function (r) {
        return r.text().then(function (t) {
          d.textContent += '\n\nmodule ' + src + '\nfetch status ' + r.status + ' type ' + r.headers.get('content-type') + ' bytes ' + t.length + '\nstart: ' + t.slice(0, 80).replace(/\n/g, ' ')
        })
      }).catch(function (err) { d.textContent += '\n\nfetch of ' + src + ' failed: ' + err })
      import(src).then(function () { d.textContent += '\n\nimport() succeeded' })
        .catch(function (err) { d.textContent += '\n\nimport() failed: ' + (err && (err.stack || err.message) || err) })
    } else { d.textContent += '\n\nNo module script tag found in the page.' }
  }, 7000)
})()
