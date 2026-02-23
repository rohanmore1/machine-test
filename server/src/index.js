require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');
const userRoutes = require('./routes/users');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 4000;

async function start(){
  try{
    // Attempt to sync models. SQLite can throw on ALTER-like operations during rapid restarts;
    // catch and continue so dev server doesn't crash repeatedly. In production use migrations.
    try{
      await sequelize.sync();
      console.log('Database synced');
    }catch(syncErr){
      console.warn('Warning: sequelize.sync() failed — continuing startup. Error:', syncErr.message || syncErr);
      // fallthrough: continue without blocking server start
    }
    // ensure an admin exists
    const { User } = require('./models');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'adminpass';
    const admin = await User.findOne({ where: { email: adminEmail } });
    if(!admin){
      await User.create({ name: 'Admin', email: adminEmail, password: adminPassword, role: 'admin' });
      console.log('Created default admin:', adminEmail);
    }

    // create demo project / developer / task for convenience if none exist
    const { Project, Task } = require('./models');
    const projCount = await Project.count();
    if(projCount === 0){
      const demo = await Project.create({ name: 'Demo Project', description: 'Auto-created demo project' });
      // create a demo developer user if none
      const dev = await User.findOne({ where: { role: 'developer' } }) || await User.create({ name: 'Dev', email: 'dev@example.com', password: 'devpass', role: 'developer' });
      // assign user to project
      await demo.setUsers([dev]);
      // Ensure there are 10 example developers available for assignment
      const existingDevCount = await User.count({ where: { role: 'developer' } });
      if(existingDevCount < 10){
        const sampleDevs = [
          { name: 'Aarti Shukla', email: 'aarti.shukla@example.com' },
          { name: 'Rohan Mehta', email: 'rohan.mehta@example.com' },
          { name: 'Sneha Kapoor', email: 'sneha.kapoor@example.com' },
          { name: 'Vikram Singh', email: 'vikram.singh@example.com' },
          { name: 'Neha Sharma', email: 'neha.sharma@example.com' },
          { name: 'Karan Patel', email: 'karan.patel@example.com' },
          { name: 'Priya Rao', email: 'priya.rao@example.com' },
          { name: 'Aman Verma', email: 'aman.verma@example.com' },
          { name: 'Tara Iyer', email: 'tara.iyer@example.com' },
          { name: 'Siddharth Jain', email: 'siddharth.jain@example.com' }
        ];

        const created = [];
        for(const d of sampleDevs){
          const [u, createdFlag] = await User.findOrCreate({ where: { email: d.email }, defaults: { name: d.name, email: d.email, password: 'devpass', role: 'developer' } });
          if(createdFlag) created.push(u);
          // add to demo project if not already
          try{ await demo.addUser(u); }catch(e){}
        }
        if(created.length) console.log('Seeded developers:', created.map(x=>`${x.id}:${x.name}`).join(', '));
      }
      // create a task
      await Task.create({ title: 'Demo Task', description: 'A task for demo', status: 'todo', ProjectId: demo.id, assignedToId: dev.id });
      console.log('Created demo project, developer and task (dev@example.com / devpass)');
    }

    app.listen(PORT, ()=> console.log(`Server running on ${PORT}`));
  }catch(err){
    console.error(err);
    process.exit(1);
  }
}

start();
