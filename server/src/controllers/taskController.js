const { Task, Project, User } = require('../models');
const { validationResult } = require('express-validator');

const { Op } = require('sequelize');

exports.create = async (req, res, next) => {
  try{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { title, description, projectId, assignedToId } = req.body;
    const status = req.body.status;
    // projectId is optional
    let projectIdValue = null;
    if(projectId){
      const project = await Project.findByPk(projectId);
      if(!project) return res.status(400).json({ message: 'Invalid project' });
      projectIdValue = project.id;
    }
    // if assignedToId is provided, verify user exists and is a developer
    let assignedId = null;
    if(assignedToId){
      const user = await User.findByPk(assignedToId);
      if(!user) return res.status(400).json({ message: 'Assigned user not found' });
      if(user.role !== 'developer') return res.status(400).json({ message: 'Assigned user must be a developer' });
      assignedId = user.id;
    }

    const createPayload = { title, description, ProjectId: projectIdValue, assignedToId: assignedId };
    if(status) createPayload.status = status;
    const task = await Task.create(createPayload);
    res.status(201).json(task);
  }catch(err){ next(err); }
}

exports.update = async (req, res, next) => {
  try{
    const { id } = req.params;
    const task = await Task.findByPk(id);
    if(!task) return res.status(404).json({ message: 'Not found' });
    const { title, description, projectId, assignedToId, status } = req.body;

    // validate projectId if provided
    if(projectId !== undefined && projectId !== null){
      const project = await Project.findByPk(projectId);
      if(!project) return res.status(400).json({ message: 'Invalid project' });
      task.ProjectId = project.id;
    }

    // validate assignedToId if provided
    if(assignedToId !== undefined){
      if(assignedToId === null){
        task.assignedToId = null;
      }else{
        const user = await User.findByPk(assignedToId);
        if(!user) return res.status(400).json({ message: 'Assigned user not found' });
        if(user.role !== 'developer') return res.status(400).json({ message: 'Assigned user must be a developer' });
        task.assignedToId = user.id;
      }
    }

    if(title !== undefined) task.title = title;
    if(description !== undefined) task.description = description;
    if(status !== undefined) task.status = status;

    await task.save();
    res.json(task);
  }catch(err){ next(err); }
}

exports.changeStatus = async (req, res, next) => {
  try{
    const { id } = req.params;
    const { status } = req.body;
    const task = await Task.findByPk(id);
    if(!task) return res.status(404).json({ message: 'Not found' });
    // only developer can call (middleware will enforce role)
    await task.update({ status });
    res.json(task);
  }catch(err){ next(err); }
}

exports.remove = async (req, res, next) => {
  try{
    const { id } = req.params;
    const task = await Task.findByPk(id);
    if(!task) return res.status(404).json({ message: 'Not found' });
    await task.destroy();
    res.json({ message: 'Deleted' });
  }catch(err){ next(err); }
}

exports.list = async (req, res, next) => {
  try{
    const where = {};
    if(req.query.status) where.status = req.query.status;
    if(req.query.assignedToId) where.assignedToId = req.query.assignedToId;
    if(req.query.projectId) where.ProjectId = req.query.projectId;
    if(req.query.q){
      const q = req.query.q.trim();
      if(q.length) where[Op.or] = [ { title: { [Op.like]: `%${q}%` } }, { description: { [Op.like]: `%${q}%` } } ];
    }
    // pagination params
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;

    const { rows, count } = await Task.findAndCountAll({ where, include: [{ model: User, as: 'assignedTo', attributes: ['id','name','email'] }, Project], limit, offset, order: [['createdAt','DESC']] });

    const totalPages = Math.max(1, Math.ceil(count / limit));
    res.json({ data: rows, meta: { total: count, page, limit, totalPages } });
  }catch(err){ next(err); }
}
