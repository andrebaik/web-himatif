import api from '@/lib/axios'
import type { ApiResponse, Aspirasi, AspirasiPublic, AspirasiStatus } from '@/types'

export interface AspirasiInput {
  nama: string
  kategori: string
  pesan: string
  kontak?: string
  is_anonymous?: boolean
  website?: string
}

export async function getPublishedAspirasiApi() {
  const res = await api.get<ApiResponse<AspirasiPublic[]>>('/aspirasi')
  return res.data
}

export async function getAllAspirasiApi() {
  const res = await api.get<ApiResponse<Aspirasi[]>>('/aspirasi/admin')
  return res.data
}

export async function createAspirasiApi(data: AspirasiInput) {
  const res = await api.post<ApiResponse<void>>('/aspirasi', data)
  return res.data
}

export async function setAspirasiStatusApi(id: number, status: AspirasiStatus) {
  const res = await api.patch<ApiResponse<Aspirasi>>(`/aspirasi/${id}/status`, { status })
  return res.data
}

export async function replyAspirasiApi(id: number, tanggapan: string) {
  const res = await api.patch<ApiResponse<Aspirasi>>(`/aspirasi/${id}/reply`, { tanggapan })
  return res.data
}

export async function deleteAspirasiApi(id: number) {
  const res = await api.delete<ApiResponse<void>>(`/aspirasi/${id}`)
  return res.data
}
