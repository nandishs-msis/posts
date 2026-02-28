const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReportAssignment = sequelize.define(
  'ReportAssignment',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    templateId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    assignedBy: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  },
  {
    tableName: 'report_assignments',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'templateId']
      }
    ]
  }
);

module.exports = ReportAssignment;
