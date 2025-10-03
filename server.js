const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://scottyhtml_db_user:ctbagmC0QBftiYsP@school.8s2tgon.mongodb.net/userInfoDB?retryWrites=true&w=majority&appName=school';

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB!'))
.catch(err => console.log('MongoDB connection error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  car: {
    type: String,
    required: true
  },
  favoriteColor: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);

// Routes
// GET all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new user
app.post('/api/users', async (req, res) => {
  try {
    const { name, age, car, favoriteColor } = req.body;
    
    // Basic validation
    if (!name || !age || !car || !favoriteColor) {
      return res.status(400).json({ message: 'All fields are required!' });
    }

    const newUser = new User({
      name,
      age,
      car,
      favoriteColor
    });

    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, age, car, favoriteColor } = req.body;
    
    // Basic validation
    if (!name || !age || !car || !favoriteColor) {
      return res.status(400).json({ message: 'All fields are required!' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        name,
        age,
        car,
        favoriteColor
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found!' });
    }

    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE user
app.delete('/api/users/:id', async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found!' });
    }

    res.json({ message: 'User deleted successfully!', user: deletedUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'User Info Manager API is running!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

