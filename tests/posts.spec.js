import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

test('crea, filtra, recarga y elimina sin volver a listar durante las mutaciones', async ({ page, request }) => {
  const name = `Prueba ${randomUUID()}`
  const description = 'Publicación creada desde el navegador.'
  let listRequests = 0
  let post

  page.on('request', item => {
    if (item.method() === 'GET' && new URL(item.url()).pathname === '/api/posts') listRequests++
  })

  try {
    await page.goto('/')
    await expect(page.getByRole('table', { name: 'Posts' })).toHaveAttribute('aria-busy', 'false')
    expect(listRequests).toBe(1)

    await page.getByLabel('Nombre', { exact: true }).fill(name)
    await page.getByLabel('Descripción', { exact: true }).fill(description)
    const creation = page.waitForResponse(response => response.request().method() === 'POST')
    await page.getByRole('button', { name: 'Crear post' }).click()
    const created = await creation
    expect(created.status()).toBe(201)
    post = await created.json()
    expect(post).toEqual({ id: expect.any(Number), name, description })
    const row = page.getByRole('row').filter({ hasText: name })
    await expect(row).toContainText(description)

    await page.getByRole('searchbox').fill(`sin coincidencias ${name}`)
    await page.getByRole('button', { name: 'Buscar' }).click()
    await expect(row).toHaveCount(0)
    await expect(page.getByRole('status')).toContainText('No hay coincidencias')
    await page.getByRole('searchbox').fill(name.toUpperCase())
    await page.getByRole('button', { name: 'Buscar' }).click()
    await expect(row).toBeVisible()
    expect(listRequests).toBe(1)

    await page.reload()
    await expect(row).toBeVisible()
    expect(listRequests).toBe(2)

    const deletion = page.waitForResponse(response => response.request().method() === 'DELETE')
    await row.getByRole('button', { name: `Eliminar ${name}` }).click()
    const deleted = await deletion
    expect(deleted.status()).toBe(200)
    expect(await deleted.json()).toEqual(post)
    await expect(row).toHaveCount(0)
    expect(listRequests).toBe(2)
    expect((await request.delete(`/api/posts/${post.id}`)).status()).toBe(404)
  } finally {
    if (post) await request.delete(`/api/posts/${post.id}`)
  }
})

test('rechaza campos vacíos e identificadores inválidos sin modificar los posts', async ({ request }) => {
  const invalidPost = await request.post('/api/posts', { data: { name: ' ', description: 'Texto' } })
  expect(invalidPost.status()).toBe(400)
  expect(await invalidPost.json()).toHaveProperty('error')
  expect((await request.delete('/api/posts/invalido')).status()).toBe(400)
})

test('muestra el error inicial sin habilitar la creación sobre una lista incompleta', async ({ page }) => {
  await page.route('**/api/posts', route => route.fulfill({ status: 503, json: { error: 'Servicio no disponible.' } }))
  await page.goto('/')
  await expect(page.getByRole('alert')).toHaveText('Servicio no disponible.')
  await expect(page.getByRole('textbox', { name: 'Nombre', exact: true })).toBeDisabled()
  await expect(page.getByRole('table', { name: 'Posts' })).toHaveAttribute('aria-busy', 'false')
})
