// server/models/Action.ts
import mongoose from 'mongoose'
const { Schema, model, models } = mongoose

const ActionSchema = new Schema(
  {
    tecnico: { type: String, required: true },
    tipo: { type: String, required: true },
    fecha: { type: Date, required: true },
    comentario: { type: String, default: '' },
    imagenes: { type: [String], default: [] }
  },
  {
    timestamps: true,
    collection: 'actions'
    // versionKey: false, // opcional si quieres evitar "__v"
  }
)

export default models.Action || model('Action', ActionSchema)
