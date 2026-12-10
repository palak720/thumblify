/*import mongoose from 'mongoose';
import dns from 'node:dns';

// Fix Node.js DNS resolution on Windows
dns.setServers(['8.8.8.8', '8.8.4.4']);


const connectDB =async() =>{
    try{
        mongoose.connection.on('connected',()=>console.log
        ('MongoDB connected'))
        await mongoose.connect(process.env.MONGODB_URI as string)
    }catch(error) {
        console.error('Error connecting to MongoDB',error)

    }
}
export default connectDB;*/




import mongoose from 'mongoose';

let cachedPromise: Promise<typeof mongoose> | null = null;

const connectDB = async () => {
    try {
        // Already connected
        if (mongoose.connection.readyState === 1) {
            return mongoose;
        }

        const mongoURI = process.env.MONGODB_URI;

        if (!mongoURI) {
            throw new Error('MONGODB_URI is missing');
        }

        // Reuse connection promise in warm serverless instances
        if (!cachedPromise) {
            cachedPromise = mongoose.connect(mongoURI);
        }

        await cachedPromise;

        console.log('MongoDB connected');

        return mongoose;

    } catch (error) {
        cachedPromise = null;
        console.error('Error connecting to MongoDB:', error);
        throw error;
    }
};

export default connectDB;
