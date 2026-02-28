const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TemplateField = sequelize.define(
  'TemplateField',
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
    label: {
      type: DataTypes.STRING,
      allowNull: false
    },
    fieldType: {
      type: DataTypes.ENUM('text', 'textarea', 'number', 'date', 'select', 'checkbox'),
      allowNull: false
    },
    required: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    optionsJson: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    placeholder: {
      type: DataTypes.STRING,
      allowNull: true
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    tableName: 'template_fields',
    timestamps: true
  }
);

module.exports = TemplateField;
