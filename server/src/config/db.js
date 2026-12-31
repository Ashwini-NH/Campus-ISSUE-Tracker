import mongoose from 'mongoose';

// Opens one Mongoose connection for the whole process; throws if MongoDB is unreachable.
export async function connectDB(uri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
