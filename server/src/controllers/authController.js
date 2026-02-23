const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { validationResult } = require('express-validator');

exports.register = async (req, res, next) => {
  try{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password } = req.body;
    const existing = await User.findOne({ where: { email } });
    if(existing) return res.status(400).json({ message: 'Email in use' });

    const user = await User.create({ name, email, password, role: 'manager' });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  }catch(err){ next(err); }
}

exports.login = async (req, res, next) => {
  try{
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if(!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await user.validatePassword(password);
    if(!ok) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  }catch(err){ next(err); }
}

// Admin only: create a developer user (manager can't create developers by signup requirement)
exports.createUserByAdmin = async (req, res, next) => {
  try{
    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ where: { email } });
    if(existing) return res.status(400).json({ message: 'Email in use' });
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  }catch(err){ next(err); }
}
