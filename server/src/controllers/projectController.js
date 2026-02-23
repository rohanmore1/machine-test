const { Project, User } = require('../models');
const { validationResult } = require('express-validator');

exports.create = async (req, res, next) => {
  try{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, description } = req.body;
    const project = await Project.create({ name, description });
    res.status(201).json(project);
  }catch(err){ next(err); }
}

exports.update = async (req, res, next) => {
  try{
    const { id } = req.params;
    const project = await Project.findByPk(id);
    if(!project) return res.status(404).json({ message: 'Not found' });
    await project.update(req.body);
    res.json(project);
  }catch(err){ next(err); }
}

exports.remove = async (req, res, next) => {
  try{
    const { id } = req.params;
    const project = await Project.findByPk(id);
    if(!project) return res.status(404).json({ message: 'Not found' });
    await project.destroy();
    res.status(204).send();
  }catch(err){ next(err); }
}

exports.list = async (req, res, next) => {
  try{
  const page = Number.parseInt(req.query.page) || 1;
  const limit = Number.parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { count, rows } = await Project.findAndCountAll({ limit, offset });
    res.json({ total: count, page, limit, data: rows });
  }catch(err){ next(err); }
}

exports.assignUsers = async (req, res, next) => {
  try{
    const { id } = req.params; // project id
    const { userIds } = req.body; // array
    const project = await Project.findByPk(id);
    if(!project) return res.status(404).json({ message: 'Not found' });
    const users = await User.findAll({ where: { id: userIds } });
    await project.setUsers(users);
    res.json({ message: 'Assigned' });
  }catch(err){ next(err); }
}
