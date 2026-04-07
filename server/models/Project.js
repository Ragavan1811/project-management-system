import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  color: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
  createdAt: { type: Number, default: () => Date.now() },
})

export const Project = mongoose.model('Project', projectSchema)
