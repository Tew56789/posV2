const AuditLog = require('../models/AuditLog');
const logger = require('./logger');

const recordAudit = async (
  req,
  {
    action,
    entityType,
    entityId,
    status = 'success',
    metadata = {},
  }
) => {
  if (!entityId) return;

  try {
    await AuditLog.create({
      action,
      entity_type: entityType,
      entity_id: entityId,
      actor_id: req.user?._id || null,
      request_id: req.requestId || null,
      status,
      metadata,
      ip: req.ip || null,
      user_agent: req.get ? req.get('user-agent') : null,
    });
  } catch (error) {
    logger.error('audit_log_write_failed', error, {
      requestId: req.requestId || null,
      action,
      entityType,
      entityId: String(entityId),
    });
  }
};

module.exports = {
  recordAudit,
};
