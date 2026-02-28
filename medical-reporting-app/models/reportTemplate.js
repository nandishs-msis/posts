const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReportTemplate = sequelize.define(
  'ReportTemplate',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  },
  {
    tableName: 'report_templates',
    timestamps: true
  }
);

module.exports = ReportTemplate;
