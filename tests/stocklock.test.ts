import { execFileSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import type { INestApplication } from "@nestjs/common"
import { Client } from "pg"
import { chromium, type Page } from "playwright"
import { preview } from "vite"
import { afterAll, beforeAll, expect, it, vi } from "vitest"
import { createApp } from "../apps/api/dist/app.js"
import { databaseUrl } from "../apps/api/dist/prisma/database.js"

const dbName = "stocklock_test_" + randomUUID().replaceAll("-", "")
const adminUrl = new URL(databaseUrl())
const admin = new Client({ connectionString: adminUrl.href })
let db: Client
let created = false
let app: INestApplication
let api: string

beforeAll(async () => {
  if (!["localhost", "127.0.0.1"].includes(adminUrl.hostname)) {
    throw new Error("Os testes precisam do PostgreSQL local do StockLock.")
  }
  await admin.connect()
  await admin.query(`CREATE DATABASE "${dbName}"`)
  created = true
  const url = new URL("/" + dbName, adminUrl)
  vi.stubEnv("DATABASE_URL", url.href)
  execFileSync("npm", ["run", "db:migrate", "-w", "api"], { env: process.env })
  db = new Client({ connectionString: url.href })
  await db.connect()
  app = await createApp({ logger: false, abortOnError: false })
  await app.listen(0, "127.0.0.1")
  api = await app.getUrl()
}, 30000)

afterAll(async () => {
  await app?.close()
  await db?.end()
  if (created) await admin.query(`DROP DATABASE "${dbName}"`)
  await admin.end()
  vi.unstubAllEnvs()
})

function request(path: string, method = "GET", body?: object) {
  return fetch(api + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

async function createTestProduct(sku: string, stock: number) {
  const response = await request("/products", "POST", { name: " Teclado ", sku, stock })
  expect(response.status).toBe(201)
  return response.json()
}

it("documenta as rotas e valida o cadastro e os limites do saldo", async () => {
  const spec = await (await request("/docs-json")).json()
  expect(spec.paths["/inventory/{productId}"].patch).toBeDefined()
  expect(spec.paths["/inventory/{productId}/withdrawals"].post).toBeDefined()
  for (const bad of [{ stock: -1 }, { stock: 1.5 }, { stock: 100000 }, { stock: "3" },
    { sku: "  " }, { name: "" }, { sku: "a".repeat(21) }, { name: "a".repeat(61) }, { id: "injetado" }]) {
    const response = await request("/products", "POST", { name: "Mouse", sku: "M1", stock: 0, ...bad })
    expect(response.status).toBe(400)
  }
  expect((await request("/products/" + randomUUID())).status).toBe(404)
  expect((await request("/products/inválido")).status).toBe(400)
})

it("edita nome e SKU sem mudar o saldo nem gerar movimentações", async () => {
  const product = await createTestProduct("edit-1", 7)
  const productPath = "/products/" + product.id
  const historyPath = "/inventory/" + product.id + "/movements"
  const initialHistory = await (await request(historyPath)).json()

  const response = await request(productPath, "PATCH", { name: " Mouse ", sku: "edit-2" })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ ...product, name: "Mouse", sku: "EDIT-2" })
  expect(await (await request(historyPath)).json()).toEqual(initialHistory)
  expect((await request(productPath, "PATCH", { name: "Outro", expectedStock: 7 })).status).toBe(400)
})

it("cria, consulta, ajusta e arquiva sem perder o histórico nem liberar o SKU", async () => {
  const product = await createTestProduct(" tec-1 ", 5)
  expect(product).toMatchObject({ name: "Teclado", sku: "TEC-1", stock: 5 })
  const productPath = "/products/" + product.id
  const inventoryPath = "/inventory/" + product.id
  const duplicate = () => request("/products", "POST", { name: "Outro", sku: "tec-1", stock: 0 })
  expect((await duplicate()).status).toBe(409)
  expect((await request(productPath, "PATCH", { stock: null })).status).toBe(400)
  const updatedProduct = await request(productPath, "PATCH", { name: "Novo", stock: 9, expectedStock: 5 })
  expect(updatedProduct.status).toBe(200)
  expect(await updatedProduct.json()).toEqual({ ...product, name: "Novo", stock: 9 })
  const updatedStock = await request(inventoryPath, "PATCH", { stock: 1, expectedStock: 9 })
  expect(updatedStock.status).toBe(200)
  expect(await updatedStock.json()).toEqual({ productId: product.id, stock: 1 })
  expect((await request(inventoryPath, "PATCH", { stock: 1 })).status).toBe(200)
  expect((await request(inventoryPath, "PATCH", { stock: -1 })).status).toBe(400)
  expect((await request(productPath, "PATCH", { name: "Conflito", stock: 8, expectedStock: 9 })).status).toBe(409)
  expect(await (await request(productPath)).json()).toMatchObject({ name: "Novo", stock: 1 })
  expect((await request(productPath, "DELETE")).status).toBe(204)
  expect((await request(productPath)).status).toBe(404)
  expect(await (await request("/products")).json()).not.toContainEqual(expect.objectContaining({ id: product.id }))
  expect((await request(inventoryPath, "PATCH", { stock: 3 })).status).toBe(404)
  expect((await duplicate()).status).toBe(409)
  expect(await (await request(inventoryPath + "/movements")).json()).toMatchObject([
    { type: "OUT", quantity: 8, balanceBefore: 9, balanceAfter: 1 },
    { type: "IN", quantity: 4, balanceBefore: 5, balanceAfter: 9 },
    { type: "IN", quantity: 5, balanceBefore: 0, balanceAfter: 5 },
  ])
})

it("impede saldo negativo e reverte edições e baixas se a movimentação falhar", async () => {
  const { id } = await createTestProduct("rollback", 0)
  await expect(db.query("UPDATE inventory SET quantity = -1 WHERE product_id = $1", [id]))
    .rejects.toMatchObject({ code: "23514" })
  await db.query("ALTER TABLE stock_movements ADD CONSTRAINT fail_test CHECK (balance_after <> 42) NOT VALID")
  try {
    const response = await request("/products/" + id, "PATCH", { name: "Inválido", stock: 42 })
    expect(response.status).toBe(500)
    expect(await (await request("/products/" + id)).json()).toMatchObject({ name: "Teclado", stock: 0 })
    expect(await (await request("/inventory/" + id + "/movements")).json()).toEqual([])

    const product = await createTestProduct("rollback-baixa", 43)
    const path = "/inventory/" + product.id
    const withdrawal = await request(path + "/withdrawals", "POST", { units: 1, strategy: "atomic" })
    expect(withdrawal.status).toBe(500)
    expect(await (await request("/products/" + product.id)).json()).toMatchObject({ stock: 43 })
    expect(await (await request(path + "/movements")).json()).toHaveLength(1)
  } finally {
    await db.query("ALTER TABLE stock_movements DROP CONSTRAINT fail_test")
  }
})

it.each(["atomic", "optimistic", "pessimistic"])(
  "desconta somente pedidos aprovados sob concorrência com a estratégia %s",
  async (strategy) => {
    const { id } = await createTestProduct(strategy, 5)
    const path = "/inventory/" + id
    const orders = await Promise.all(Array.from({ length: 5 }, async () => {
      const response = await request(path + "/withdrawals", "POST", { units: 2, strategy })
      expect(response.status).toBe(200)
      return response.json()
    }))

    expect(orders.filter((order) => order.approved)).toEqual(expect.arrayContaining([
      { approved: true, before: 5, after: 3 },
      { approved: true, before: 3, after: 1 },
    ]))
    expect(orders.filter((order) => !order.approved)).toEqual(
      Array(3).fill({ approved: false, before: 1, after: 1 })
    )
    expect(await (await request("/products/" + id)).json()).toMatchObject({ stock: 1 })
    expect(await (await request(path + "/movements")).json()).toMatchObject([
      { type: "OUT", quantity: 2, balanceBefore: 3, balanceAfter: 1 },
      { type: "OUT", quantity: 2, balanceBefore: 5, balanceAfter: 3 },
      { type: "IN", quantity: 5, balanceBefore: 0, balanceAfter: 5 },
    ])
  }
)

it("rejeita baixas inválidas e impede a compra de um produto arquivado", async () => {
  const { id } = await createTestProduct("baixa", 1)
  const path = "/inventory/" + id + "/withdrawals"
  for (const invalid of [{ units: 0 }, { units: -1 }, { units: 1.5 }, { units: 100000 }, { strategy: "x" }]) {
    const response = await request(path, "POST", { units: 1, strategy: "atomic", ...invalid })
    expect(response.status).toBe(400)
  }
  expect((await request("/products/" + id, "DELETE")).status).toBe(204)
  expect((await request(path, "POST", { units: 1, strategy: "atomic" })).status).toBe(404)
  expect(await (await request("/inventory/" + id + "/movements")).json()).toHaveLength(1)
})

it("recusa um segundo ajuste baseado no mesmo saldo antigo", async () => {
  const { id } = await createTestProduct("ajuste", 10)
  const path = "/inventory/" + id
  const responses = await Promise.all([8, 12].map((stock) =>
    request(path, "PATCH", { stock, expectedStock: 10 })
  ))
  expect(responses.map((response) => response.status).sort()).toEqual([200, 409])
  const product = await (await request("/products/" + id)).json()
  expect([8, 12]).toContain(product.stock)
  expect(await (await request(path + "/movements")).json()).toMatchObject([
    { balanceBefore: 10, balanceAfter: product.stock, quantity: 2 },
    { balanceBefore: 0, balanceAfter: 10, quantity: 10 },
  ])
})

it("mantém ajustes e arquivamentos ao repetir o seed", async () => {
  const seed = () => execFileSync(process.execPath, ["apps/api/dist/prisma/seed.js"])
  seed()
  const { rows } = await db.query("SELECT id, sku FROM products WHERE sku IN ('TEC-001', 'MOU-002') ORDER BY sku")
  const [mouse, keyboard] = rows
  expect((await request("/inventory/" + mouse.id, "PATCH", { stock: 3 })).status).toBe(200)
  expect((await request("/products/" + keyboard.id, "DELETE")).status).toBe(204)
  seed()
  expect(await (await request("/products/" + mouse.id)).json()).toMatchObject({ stock: 3 })
  expect(await (await request("/inventory/" + mouse.id + "/movements")).json()).toHaveLength(2)
  expect((await request("/products/" + keyboard.id)).status).toBe(404)
})

async function withDashboard(test: (page: Page, writes: string[]) => Promise<void>) {
  vi.stubEnv("API_URL", api)
  const server = await preview({
    root: "apps/web",
    preview: { host: "127.0.0.1", port: 0 },
    logLevel: "silent",
  })
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 840 } })
    page.setDefaultTimeout(4000)
    const writes: string[] = []
    page.on("request", (req) => {
      if (req.method() !== "GET" && req.url().includes("/api/")) writes.push(req.method())
    })

    await page.goto(server.resolvedUrls!.local[0])
    await test(page, writes)
  } finally {
    await browser.close()
    await server.close()
  }
}

it("mantém o painel acessível quando outra aplicação responde com HTML no lugar da lista de produtos", async () => {
  await withDashboard(async (page) => {
    const errors: Error[] = []
    page.on("pageerror", (error) => errors.push(error))
    await page.route("**/api/products", (route) => route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<!doctype html><title>Outra aplicação</title>",
    }), { times: 1 })
    await page.reload()
    await page.getByText("Não foi possível carregar o estoque.").waitFor()
    await page.getByRole("button", { name: "Tentar novamente" }).click()
    await page.getByRole("button", { name: "Novo produto" }).waitFor()
    expect(errors).toEqual([])
  })
}, 15000)

it("permite comparar compras e desfazer uma transação no guia sem gravar no estoque", async () => {
  await withDashboard(async (page, writes) => {
    const button = (name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" })
    await button("Guia interativo").click()
    const guide = page.getByRole("dialog", { name: "Guia interativo do StockLock" })
    await button(/Bloqueio otimista/).click()
    await button(/^Etapa 4/).click()
    await guide.getByText("Recusada", { exact: true }).waitFor()
    await button("2 teclados").click()
    expect(await guide.getByText("Aprovada", { exact: true }).count()).toBe(2)

    await button(/Transações/).click()
    await button("Falha no histórico").click()
    await button(/^Etapa 4/).click()
    await guide.getByText("Sem saída", { exact: true }).waitFor()
    expect(await guide.getByText("1 unidade", { exact: true }).isVisible()).toBe(true)

    await page.setViewportSize({ width: 360, height: 800 })
    await button("Capítulos").click()
    await page.getByRole("menuitemradio", { name: /Usar o simulador/ }).click()
    await button("Diminuir Unidades por pedido").click()
    await guide.getByText("2 aprovados", { exact: true }).waitFor()
    await button("Próximo capítulo").click()
    await button(/A segunda compra usou uma leitura antiga/).click()
    await guide.getByText("Acertou!", { exact: true }).waitFor()
    await page.keyboard.press("Escape")
    await guide.waitFor({ state: "detached" })
    expect(writes).toEqual([])
  })
}, 20000)

it("mostra o carregamento do saldo e persiste o CRUD e as compras simuladas no painel", async () => {
  await withDashboard(async (page, writes) => {
    const button = (name: string) => page.getByRole("button", { name, exact: true })
    const spin = (name: string) => page.getByRole("spinbutton", { name, exact: true })
    const menu = (name: string) => page.getByRole("menuitem", { name, exact: true })
    await button("Novo produto").click()
    await page.getByLabel("Nome do produto").fill("Monitor de teste")
    await page.getByLabel("SKU", { exact: true }).fill("mon-browser")
    await spin("Saldo").fill("8")
    await button("Cadastrar produto").click()
    const balance = spin("Saldo de Monitor de teste")
    await balance.waitFor()
    await page.reload()
    expect(await balance.inputValue()).toBe("8")

    const spinner = page.getByRole("status", { name: "Atualizando Saldo de Monitor de teste" })
    for (const action of ["Aumentar", "Diminuir"]) {
      const pending = Promise.withResolvers<void>()
      await page.route("**/api/inventory/*", async (route) => {
        await pending.promise
        await route.continue()
      }, { times: 1 })
      await button(action + " Saldo de Monitor de teste").click()
      try {
        await spinner.waitFor()
        expect(await balance.isDisabled()).toBe(true)
        expect(await button("Simular").isDisabled()).toBe(true)
        expect(await spin("Saldo de Teclado").first().isEnabled()).toBe(true)
        expect(await spinner.evaluate((icon) => {
          const box = icon.getBoundingClientRect()
          const group = icon.parentElement!.getBoundingClientRect()
          return Math.abs(box.x + box.width / 2 - group.x - group.width / 2) < 1 &&
            Math.abs(box.y + box.height / 2 - group.y - group.height / 2) < 1
        })).toBe(true)
      } finally {
        pending.resolve()
      }
      await spinner.waitFor({ state: "hidden" })
      expect(await balance.inputValue()).toBe(action === "Aumentar" ? "9" : "8")
    }
    await balance.fill("125")
    expect(writes).toEqual(["POST", "PATCH", "PATCH"])
    await balance.press("Enter")
    await page.locator('[aria-label="Saldo de Monitor de teste"][aria-valuenow="125"]:enabled').waitFor()
    await expect.poll(() => writes.length).toBe(4)
    await balance.fill("12")
    await balance.press("Tab")
    await expect.poll(() => writes.length).toBe(5)
    await button("Ações de Monitor de teste").click()
    await menu("Histórico").click()
    await page.getByText("Saída −113").waitFor()
    expect(await page.getByRole("dialog").getByRole("listitem").count()).toBe(5)
    await page.keyboard.press("Escape")

    await button("Ações de Monitor de teste").click()
    await menu("Editar").click()
    await page.getByLabel("Nome do produto").fill("Monitor atualizado")
    await spin("Saldo").fill("5")
    await button("Salvar alterações").click()
    await spin("Saldo de Monitor atualizado").waitFor()
    await page.getByRole("radio", { name: "Selecionar Monitor atualizado" }).click()
    expect(await spin("Estoque inicial").count()).toBe(0)
    await spin("Unidades por pedido").fill("3")
    await button("Simular").click()
    await page.getByText("Estoque insuficiente").waitFor()

    const logs = page.getByRole("table", { name: "Registro de eventos de Monitor atualizado" })
    const filter = page.getByLabel("Filtrar eventos")
    expect(await logs.locator("tbody tr").count()).toBe(2)
    await filter.click()
    await page.getByRole("option", { name: "Aprovadas" }).click()
    expect(await logs.locator("tbody tr").count()).toBe(1)
    expect(await logs.innerText()).toContain("Compra de 3 unidades")
    expect(await logs.getByRole("cell", { name: "5 para 2" }).isVisible()).toBe(true)
    expect(await page.getByText("1 recusada", { exact: true }).isVisible()).toBe(true)
    await button("Limpar").click()
    await page.getByText("Execute uma simulação para ver os eventos.").waitFor()
    expect(await filter.innerText()).toBe("Todos os eventos")
    expect(await spin("Unidades por pedido").inputValue()).toBe("3")
    expect(writes).toEqual(["POST", "PATCH", "PATCH", "PATCH", "PATCH", "PATCH", "POST", "POST"])
    expect(await spin("Saldo de Monitor atualizado").inputValue()).toBe("2")
    await page.reload()
    expect(await spin("Saldo de Monitor atualizado").inputValue()).toBe("2")
    await button("Ações de Monitor atualizado").click()
    await menu("Histórico").click()
    await page.getByText("Saída −3").waitFor()
    await page.keyboard.press("Escape")

    await page.getByRole("radio", { name: "Selecionar Monitor atualizado" }).click()
    await page.getByText("Sequencial", { exact: true }).click()
    await page.route("**/api/inventory/*/withdrawals", (route) => route.abort(), { times: 1 })
    await button("Simular").click()
    await page.getByText("Interrompida", { exact: true }).waitFor()
    expect(await page.getByRole("alert").innerText()).toContain("Não foi possível confirmar")
    expect(await spin("Saldo de Monitor atualizado").inputValue()).toBe("2")
    expect(writes.length).toBe(9)
    await button("Simular novamente").click()
    await page.getByText("2 aprovadas", { exact: true }).waitFor()
    expect(await spin("Saldo de Monitor atualizado").inputValue()).toBe("0")

    await page.setViewportSize({ width: 390, height: 844 })
    await button("Ativar modo escuro").click()
    await button("Ações de Monitor atualizado").click()
    await menu("Excluir").click()
    const deletion = page.waitForResponse((res) => res.request().method() === "DELETE")
    await button("Excluir").click()
    expect((await deletion).status()).toBe(204)
    await page.getByRole("alertdialog").waitFor({ state: "hidden" })
    await spin("Saldo de Monitor atualizado").waitFor({ state: "detached" })
    await page.reload()
    await button("Novo produto").waitFor()
    expect(await spin("Saldo de Monitor atualizado").count()).toBe(0)
    expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)

    await page.route("**/api/products", (route) => route.abort())
    await page.reload()
    await button("Tentar novamente").waitFor()
    await page.unroute("**/api/products")
    await button("Tentar novamente").click()
    await button("Novo produto").waitFor()
  })
}, 30000)
