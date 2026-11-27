import fs from 'node:fs'
import type { AddressInfo } from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApp } from './app.ts'
import type { AppConfig } from './config.ts'
import { createUsageRepository } from './features/usage/usage.repository.ts'
import { openDatabase } from './shared/db.ts'

const pricing = {
  'orion-mini': [{ inputPerMTok: 1, outputPerMTok: 5, cachedInputPerMTok: 0.1 }],
}

const config: AppConfig = {
  port: 0,
  dbPath: ':memory:',
  timeZone: 'Asia/Ho_Chi_Minh',
  monthlyBudgetUsd: 30,
}

const indexHtml = '<!doctype html><html><body><div id="root">dashboard</div></body></html>'

const listen = async (webDistDir?: string) => {
  const repository = createUsageRepository(openDatabase(':memory:'))
  const server = createApp({ repository, pricing, config, webDistDir }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  return { server, baseUrl: `http://localhost:${(server.address() as AddressInfo).port}` }
}

describe('serving the built dashboard (EXP-116)', () => {
  let distDir: string
  let server: ReturnType<ReturnType<typeof createApp>['listen']>
  let baseUrl: string

  beforeAll(async () => {
    distDir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-dist-'))
    fs.mkdirSync(path.join(distDir, 'assets'))
    fs.writeFileSync(path.join(distDir, 'index.html'), indexHtml)
    fs.writeFileSync(path.join(distDir, 'assets', 'app.js'), 'console.log("app")')
    ;({ server, baseUrl } = await listen(distDir))
  })

  afterAll(() => {
    server.close()
    fs.rmSync(distDir, { recursive: true, force: true })
  })

  it('serves index.html at / (scenario 1)', async () => {
    const res = await fetch(`${baseUrl}/`)

    expect(res.status).toBe(200)
    expect(await res.text()).toBe(indexHtml)
  })

  it('serves built assets (scenario 2)', async () => {
    const res = await fetch(`${baseUrl}/assets/app.js`)

    expect(res.status).toBe(200)
    expect(await res.text()).toBe('console.log("app")')
  })

  it('keeps API routes first (scenario 3)', async () => {
    const res = await fetch(`${baseUrl}/api/health`)

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })

  it('does not answer an unknown API path with the dashboard (scenario 4)', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`)

    expect(res.status).toBe(404)
    expect(await res.text()).not.toBe(indexHtml)
  })
})

describe('without a built dashboard (EXP-116)', () => {
  let server: ReturnType<ReturnType<typeof createApp>['listen']>
  let baseUrl: string

  beforeAll(async () => {
    ;({ server, baseUrl } = await listen())
  })

  afterAll(() => {
    server.close()
  })

  it('answers /api/health and 404 for / (scenario 5)', async () => {
    const health = await fetch(`${baseUrl}/api/health`)
    const root = await fetch(`${baseUrl}/`)

    expect(health.status).toBe(200)
    expect(root.status).toBe(404)
  })
})
