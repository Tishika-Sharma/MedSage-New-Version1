import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/medsage';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  full_name: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const profileSchema = new mongoose.Schema({
  user_id: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  full_name: String,
  age: Number,
  gender: String,
  weight_kg: Number,
  height_cm: Number,
  health_goal: String,
  blood_type: String,
  chronic_conditions: [String],
  allergies: [String],
  smoking: String,
  alcohol: String,
  exercise_frequency: String,
  diet_type: String,
  meal_preference: String,
  workout_location: String,
  available_equipment: String,
  wake_up_time: String,
  sleep_time: String,
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Profile = mongoose.model('Profile', profileSchema);

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');

    // Clear existing test accounts
    await User.deleteMany({ email: { $in: ['testuser@example.com', 'john@example.com', 'jane@example.com'] } });
    await Profile.deleteMany({ email: { $in: ['testuser@example.com', 'john@example.com', 'jane@example.com'] } });

    // Create test accounts
    const testAccounts = [
      {
        email: 'testuser@example.com',
        password: 'test123',
        full_name: 'Test User',
        profile: {
          age: 28,
          gender: 'male',
          weight_kg: 75,
          height_cm: 180,
          health_goal: 'maintenance',
          blood_type: 'O+',
          chronic_conditions: [],
          allergies: [],
          smoking: 'never',
          alcohol: 'occasional',
          exercise_frequency: '3-4/week',
          diet_type: 'balanced',
          meal_preference: 'non-veg',
          workout_location: 'gym',
          available_equipment: 'dumbbells, barbell',
          wake_up_time: '07:00',
          sleep_time: '23:00'
        }
      },
      {
        email: 'john@example.com',
        password: 'john123',
        full_name: 'John Doe',
        profile: {
          age: 35,
          gender: 'male',
          weight_kg: 85,
          height_cm: 185,
          health_goal: 'muscle_gain',
          blood_type: 'A+',
          chronic_conditions: ['Hypertension'],
          allergies: ['Peanuts'],
          smoking: 'never',
          alcohol: 'none',
          exercise_frequency: '5+/week',
          diet_type: 'high-protein',
          meal_preference: 'non-veg',
          workout_location: 'gym',
          available_equipment: 'full-gym',
          wake_up_time: '06:00',
          sleep_time: '22:00'
        }
      },
      {
        email: 'jane@example.com',
        password: 'jane123',
        full_name: 'Jane Smith',
        profile: {
          age: 32,
          gender: 'female',
          weight_kg: 65,
          height_cm: 168,
          health_goal: 'weight_loss',
          blood_type: 'B+',
          chronic_conditions: ['Thyroid Disorder'],
          allergies: ['Gluten', 'Dairy'],
          smoking: 'never',
          alcohol: 'occasional',
          exercise_frequency: '3-4/week',
          diet_type: 'balanced',
          meal_preference: 'veg',
          workout_location: 'home',
          available_equipment: 'yoga mat',
          wake_up_time: '06:30',
          sleep_time: '23:30'
        }
      }
    ];

    for (const account of testAccounts) {
      // Hash password
      const hashedPassword = await bcryptjs.hash(account.password, 10);

      // Create user
      const user = await User.create({
        email: account.email,
        password: hashedPassword,
        full_name: account.full_name
      });

      // Create profile
      await Profile.create({
        user_id: user._id.toString(),
        email: user.email,
        full_name: user.full_name,
        ...account.profile
      });

      console.log(`✅ Created test account: ${account.email} (password: ${account.password})`);
    }

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Test Accounts:');
    console.log('1. Email: testuser@example.com | Password: test123');
    console.log('2. Email: john@example.com | Password: john123');
    console.log('3. Email: jane@example.com | Password: jane123');

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
