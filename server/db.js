import mongoose from 'mongoose'

export async function connectDb() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pms'
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri)
  console.log('[pms] MongoDB connected:', uri.replace(/\/\/.*@/, '//***@'))
}
