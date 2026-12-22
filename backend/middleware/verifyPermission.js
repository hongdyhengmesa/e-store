'use strict';

const { roleHasPermission } = require('../constants/access');

// Must run AFTER authJwt, which populates req.user with a numeric roleId.
const verifyPermission = (permission) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  if (!roleHasPermission(req.user.roleId, permission)) {
    return res.status(403).json({ message: 'Access denied' });
  }

  return next();
};

module.exports = verifyPermission;
