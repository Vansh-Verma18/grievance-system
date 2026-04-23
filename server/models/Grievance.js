const mongoose = require('mongoose');

const grievanceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [5, 'Title must be at least 5 characters'],
    maxlength: [150, 'Title cannot exceed 150 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['Academic', 'Hostel', 'Transport', 'Other'],
      message: 'Category must be Academic, Hostel, Transport, or Other'
    }
  },
  date: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: {
      values: ['Pending', 'In Review', 'Resolved'],
      message: 'Status must be Pending, In Review, or Resolved'
    },
    default: 'Pending'
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for search performance
grievanceSchema.index({ title: 'text', description: 'text' });
grievanceSchema.index({ student: 1 });
grievanceSchema.index({ category: 1 });
grievanceSchema.index({ status: 1 });

module.exports = mongoose.model('Grievance', grievanceSchema);
