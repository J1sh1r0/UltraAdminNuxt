import { connectDB } from '../utils/mongoose'

export default defineEventHandler(async () => {
  const m = await connectDB()
  return { ok: true, version: m.version }
})
