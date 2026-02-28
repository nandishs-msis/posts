const sequelize = require('../config/database');
const User = require('./user');
const ReportTemplate = require('./reportTemplate');
const TemplateField = require('./templateField');
const ReportAssignment = require('./reportAssignment');
const ReportSubmission = require('./reportSubmission');

User.belongsToMany(ReportTemplate, {
  through: ReportAssignment,
  foreignKey: 'userId',
  otherKey: 'templateId',
  as: 'assignedTemplates'
});

ReportTemplate.belongsToMany(User, {
  through: ReportAssignment,
  foreignKey: 'templateId',
  otherKey: 'userId',
  as: 'assignedUsers'
});

ReportTemplate.hasMany(TemplateField, {
  foreignKey: 'templateId',
  as: 'fields',
  onDelete: 'CASCADE'
});
TemplateField.belongsTo(ReportTemplate, { foreignKey: 'templateId' });

ReportTemplate.hasMany(ReportSubmission, {
  foreignKey: 'templateId',
  as: 'submissions',
  onDelete: 'CASCADE'
});
ReportSubmission.belongsTo(ReportTemplate, { foreignKey: 'templateId' });

User.hasMany(ReportSubmission, {
  foreignKey: 'submittedBy',
  as: 'submittedReports'
});
ReportSubmission.belongsTo(User, { foreignKey: 'submittedBy', as: 'submittedByUser' });

module.exports = {
  sequelize,
  User,
  ReportTemplate,
  TemplateField,
  ReportAssignment,
  ReportSubmission
};
