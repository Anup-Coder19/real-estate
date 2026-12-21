import mongoose from "mongoose";

const { Schema } = mongoose;

const favoriteSchema = new mongoose.Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        listing: {
            type: Schema.Types.ObjectId,
            ref: "listing",
            required: true, 
            index: true,
        },
    },
    {
        timestamps: true,
    }

);
favoriteSchema.index(
    {
    user: 1,
    listing: 1,
    },
    {
        unique: true,
    }
);
const Favorite = mongoose.model("favorite", favoriteSchema);
export default Favorite;

