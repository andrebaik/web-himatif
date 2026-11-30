import api from '@/lib/axios'
import type { ApiResponse, ProdukHukum } from '@/types'

export async function getPublishedProdukHukumApi() {
  const res = await api.get<ApiResponse<ProdukHukum[]>>('/produk-hukum')
  return res.data
}

export async function getAllProdukHukumApi() {
  const res = await api.get<ApiResponse<ProdukHukum[]>>('/produk-hukum/admin')
  return res.data
}

export async function createProdukHukumApi(data: FormData) {
  const res = await api.post<ApiResponse<ProdukHukum>>('/produk-hukum', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function updateProdukHukumApi(id: number, data: FormData) {
  const res = await api.post<ApiResponse<ProdukHukum>>(`/produk-hukum/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export async function setProdukHukumPublishedApi(id: number, isPublished?: boolean) {
  const res = await api.patch<ApiResponse<ProdukHukum>>(
    `/produk-hukum/${id}/publish`,
    isPublished === undefined ? {} : { is_published: isPublished }
  )
  return res.data
}

export async function deleteProdukHukumApi(id: number) {
  const res = await api.delete<ApiResponse<void>>(`/produk-hukum/${id}`)
  return res.data
}
