import { connectDB } from '../../../utils/mongoose'
import Action from '../../../models/Action'
import { getRouterParam, createError } from 'h3'

export default defineEventHandler(async (event) => {
  await connectDB()
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID requerido' })

  const action = await Action.findById(id).lean()
  if (!action) throw createError({ statusCode: 404, statusMessage: 'No encontrada' })
  return action
})
