import mongoose from 'mongoose'

// Reutilizamos la conexión en desarrollo/HMR
const g = globalThis as unknown as { _mongoose?: typeof mongoose }

export async function connectDB () {
  if (g._mongoose) return g._mongoose

  const { mongodbUri } = useRuntimeConfig()
  if (!mongodbUri) throw new Error('Falta MONGODB_URI en runtimeConfig')

  mongoose.set('strictQuery', true)
  await mongoose.connect(mongodbUri)

  g._mongoose = mongoose
  return mongoose
}
