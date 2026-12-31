import mongoose from "mongoose";

const connectToMongoDB = async () => {
	try {
		if (!process.env.MONGO_DB_URI) {
			throw new Error("MONGO_DB_URI is missing");
		}
		await mongoose.connect(process.env.MONGO_DB_URI);
		console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
	} catch (error) {
		console.error("Error connecting to MongoDB:", error.message);
		throw error;
	}
};

export default connectToMongoDB;