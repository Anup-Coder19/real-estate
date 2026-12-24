import mongoose from 'mongoose';

const { Schema } = mongoose;

// One conversation per (listing, two participants). Messages hang off it.
const conversationSchema = new Schema(
  {
    listing: { type: Schema.Types.ObjectId, ref: 'Listing', required: true },
    participants: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
    lastMessage: { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

conversationSchema.index({ participants: 1, lastMessageAt: -1 });
conversationSchema.index({ listing: 1, participants: 1 });

export default mongoose.model('Conversation', conversationSchema);
