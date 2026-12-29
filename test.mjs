import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const output = file => readFileSync('dist/client/' + file, 'utf8')
const page = (path = '') => output(path + 'index.html')
const sitemap = output('sitemap.xml')

import { resolve } from 'node:path'
import { createApp, handler } from './dist/server/entry.mjs'
import config from './kiem.config.json' with { type: 'json' }

const app = createApp(resolve('dist/client'), handler)
const request = path => app(new Request(new URL(path, config.site)))
const groups = [
  ['/nl/thuis/', '/fr/accueil/', '/en/home/'],
  ['/nl/steden/gent/', '/fr/villes/gand/', '/en/cities/ghent/'],
  ['/nl/steden/brugge/', '/en/cities/bruges/']
]

for (const group of groups) {
  for (const path of group) {
    const html = page(path.slice(1))
    assert.ok(html.includes('<html lang="' + path.split('/')[1] + '">'))
    assert.ok(html.includes('rel="canonical" href="' + config.site + path + '"'))
    assert.ok(sitemap.includes(config.site + path + '</loc>'))
    assert.equal((await request(path)).status, 200)
    for (const peer of group) {
      const language = peer.split('/')[1]
      assert.ok(html.includes('hreflang="' + language + '" href="' + config.site + peer + '"'))
      assert.ok(html.includes('lang="' + language + '" href="' + peer + '"'))
    }
  }
}

assert.ok(page('en/cities/ghent/').includes('€12.50'))
assert.ok(page('fr/villes/gand/').includes('9 mai 2027'))
assert.ok(page('nl/steden/gent/').includes('9 mei 2027'))
assert.ok(!page('en/cities/bruges/').includes('hreflang="fr"'))
assert.ok(!sitemap.includes('/fr/villes/bruges/'))
assert.equal((await request('/fr/villes/bruges/')).status, 404)
for (const { from, to, status } of config.redirects) {
  const response = await request(from + '?src=old')
  assert.equal(response.status, status)
  assert.equal(new URL(response.headers.get('location'), config.site).href, config.site + to + '?src=old')
  assert.equal((await request(to)).status, 200)
}
