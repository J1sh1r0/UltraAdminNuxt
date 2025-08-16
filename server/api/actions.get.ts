import { connectDB } from '../utils/mongoose'
import Action from '../models/Action'

export default defineEventHandler(async () => {
  await connectDB()
  const acciones = await Action.find().sort({ fecha: -1 }).lean()
  return acciones
})
