const express = require('express');
const { authenticate } = require('../middleware/auth');
const { ReportSubmission, ReportAssignment, TemplateField, ReportTemplate, User } = require('../models');

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  try {
    const { templateId, patientName, patientId, reportData } = req.body;

    if (!templateId || !patientName || !patientId || !reportData) {
      return res.status(400).json({ message: 'templateId, patientName, patientId and reportData are required.' });
    }

    if (req.user.role !== 'admin') {
      const assignment = await ReportAssignment.findOne({
        where: { templateId, userId: req.user.id }
      });
      if (!assignment) {
        return res.status(403).json({ message: 'Template is not assigned to this user.' });
      }
    }

    const fields = await TemplateField.findAll({ where: { templateId } });
    const missingRequired = fields
      .filter((field) => field.required)
      .find((field) => reportData[field.label] === undefined || reportData[field.label] === '');

    if (missingRequired) {
      return res.status(400).json({ message: `Required field missing: ${missingRequired.label}` });
    }

    const submission = await ReportSubmission.create({
      templateId,
      submittedBy: req.user.id,
      patientName,
      patientId,
      reportDataJson: JSON.stringify(reportData)
    });

    return res.status(201).json(submission);
  } catch (error) {
    return res.status(500).json({ message: 'Could not submit report.', error: error.message });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { submittedBy: req.user.id };

    const submissions = await ReportSubmission.findAll({
      where,
      include: [
        { model: ReportTemplate, attributes: ['id', 'title', 'category'] },
        { model: User, as: 'submittedByUser', attributes: ['id', 'fullName', 'role'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    const withData = submissions.map((submission) => ({
      ...submission.toJSON(),
      reportData: JSON.parse(submission.reportDataJson)
    }));

    return res.json(withData);
  } catch (error) {
    return res.status(500).json({ message: 'Could not fetch submissions.', error: error.message });
  }
});

module.exports = router;
