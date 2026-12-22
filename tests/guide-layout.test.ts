import { chromium, type Locator } from "playwright"
import { createServer } from "vite"
import { expect, it } from "vitest"

async function bounds(locator: Locator) {
  await locator.waitFor()
  return locator.evaluate((element) => element.getBoundingClientRect().toJSON())
}

async function expectGuideTheme(guide: Locator, theme: "light" | "dark") {
  await expect.poll(() => guide.locator(".guide-stage").evaluate((stage) => {
    const panel = getComputedStyle(document.body)
    const lesson = getComputedStyle(stage)
    return {
      theme: lesson.colorScheme,
      sameBackground: lesson.backgroundColor === panel.backgroundColor,
      sameText: lesson.color === panel.color,
    }
  })).toEqual({ theme, sameBackground: true, sameText: true })
}

it("mantém o guia no tema do painel, com o diagrama completo e os controles separados no celular", async () => {
  const server = await createServer({
    root: "apps/web",
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "silent",
  })
  const browser = await chromium.launch()
  try {
    await server.listen()
    const page = await browser.newPage({ viewport: { width: 1887, height: 960 }, colorScheme: "dark" })
    page.setDefaultTimeout(6000)
    await page.route("**/api/**", (route) => route.fulfill({ json: [] }))
    await page.goto(server.resolvedUrls!.local[0])
    await page.getByRole("button", { name: "Guia interativo" }).click()
    const guide = page.getByRole("dialog")
    await guide.getByRole("navigation", { name: "Capítulos do guia" }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    await expectGuideTheme(guide, "dark")

    const api = await bounds(guide.getByText("Recebe pedidos"))
    const database = await bounds(guide.getByText("1 unidade", { exact: true }))
    const play = await bounds(guide.getByRole("button", { name: "Reproduzir" }))
    expect(api.right).toBeLessThan(database.left)
    expect(Math.abs(api.top - database.top)).toBeLessThan(2)
    expect(database.bottom).toBeLessThan(play.top)
    expect(play.bottom).toBeLessThan((await bounds(guide)).bottom)

    await page.emulateMedia({ colorScheme: "light" })
    await expectGuideTheme(guide, "light")
    await guide.getByRole("button", { name: /Usar o simulador/ }).click()
    const increase = guide.getByRole("button", { name: "Aumentar Unidades por pedido" })
    expect(await increase.evaluate((button) => getComputedStyle(button).colorScheme)).toBe("light")

    await page.setViewportSize({ width: 360, height: 800 })
    const menu = await bounds(guide.getByRole("button", { name: "Capítulos" }))
    const close = await bounds(guide.getByRole("button", { name: "Fechar guia" }))
    expect(menu.right).toBeLessThan(close.left)
  } finally {
    await browser.close()
    await server.close()
  }
}, 20000)
