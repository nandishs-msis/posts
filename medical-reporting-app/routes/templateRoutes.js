const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { ReportTemplate, TemplateField, User, ReportAssignment } = require('../models');

const router = express.Router();

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, category, description, fields } = req.body;
    if (!title || !category || !Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({ message: 'title, category and at least one field are required.' });
    }

    const template = await ReportTemplate.create({
      title,
      category,
      description,
      createdBy: req.user.id
    });

    const fieldRecords = fields.map((field, index) => ({
      templateId: template.id,
      label: field.label,
      fieldType: field.fieldType,
      required: !!field.required,
      optionsJson: field.options ? JSON.stringify(field.options) : null,
      placeholder: field.placeholder || null,
      sortOrder: field.sortOrder ?? index
    }));

    await TemplateField.bulkCreate(fieldRecords);

    const createdTemplate = await ReportTemplate.findByPk(template.id, {
      include: [{ model: TemplateField, as: 'fields' }]
    });

    return res.status(201).json(createdTemplate);
  } catch (error) {
    return res.status(500).json({ message: 'Could not create template.', error: error.message });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const templates = await ReportTemplate.findAll({
        include: [{ model: TemplateField, as: 'fields' }],
        order: [['createdAt', 'DESC']]
      });
      return res.json(templates);
    }

    const user = await User.findByPk(req.user.id, {
      include: [
        {
          model: ReportTemplate,
          as: 'assignedTemplates',
          include: [{ model: TemplateField, as: 'fields' }],
          through: { attributes: [] }
        }
      ]
    });

    return res.json(user ? user.assignedTemplates : []);
  } catch (error) {
    return res.status(500).json({ message: 'Could not fetch templates.', error: error.message });
  }
});

router.post('/:templateId/assign', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { templateId } = req.params;
    const { userIds } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: 'userIds is required.' });
    }

    const assignments = userIds.map((userId) => ({
      userId,
      templateId,
      assignedBy: req.user.id
    }));

    await ReportAssignment.bulkCreate(assignments, { ignoreDuplicates: true });

    return res.json({ message: 'Assignments updated.' });
  } catch (error) {
    return res.status(500).json({ message: 'Could not assign template.', error: error.message });
  }
});

module.exports = router;
