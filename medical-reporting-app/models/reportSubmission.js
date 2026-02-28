const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReportSubmission = sequelize.define(
  'ReportSubmission',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    templateId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    submittedBy: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    patientName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    patientId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    reportDataJson: {
      type: DataTypes.TEXT('long'),
      allowNull: false
    }
  },
  {
    tableName: 'report_submissions',
    timestamps: true
  }
);

module.exports = ReportSubmission;
