require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('./models');

const authRoutes = require('./routes/authRoutes');
const templateRoutes = require('./routes/templateRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'medical-reporting-app' });
});

app.use('/api/auth', authRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/users', userRoutes);

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function bootstrap() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const adminEmail = 'admin@hospital.local';
    const adminExists = await User.findOne({ where: { email: adminEmail } });
    if (!adminExists) {
      const passwordHash = await bcrypt.hash('Admin@123', 10);
      await User.create({
        fullName: 'System Admin',
        email: adminEmail,
        passwordHash,
        role: 'admin',
        specialty: 'Administration'
      });
      console.log('Seeded default admin: admin@hospital.local / Admin@123');
    }

    app.listen(PORT, () => {
      console.log(`Medical reporting app is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start application:', error.message);
    process.exit(1);
  }
}

bootstrap();
