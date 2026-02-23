const { User } = require('../models');

exports.list = async (req, res, next) => {
  try{
    const where = {};
    if(req.query.role) where.role = req.query.role;
    const users = await User.findAll({ where, attributes: ['id','name','email','role'] });
    res.json(users);
  }catch(err){ next(err); }
}
