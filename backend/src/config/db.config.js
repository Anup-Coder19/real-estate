import mongoose from 'mongoose';
import { envConfig } from './env.config';

const connectDB = async()=>{
    mongoose.connection.on('connected', ()=>{
        console.log("Database connected Successfully!");
    });
    await mongoose.connect(`${envConfig.MONGODB_URI}/basobasNepal`);
}

export default connectDB;