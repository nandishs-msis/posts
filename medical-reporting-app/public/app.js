let token = '';
let currentUser = null;
let templates = [];

const loginForm = document.getElementById('loginForm');
const authCard = document.getElementById('authCard');
const dashboardCard = document.getElementById('dashboardCard');
const welcome = document.getElementById('welcome');
const adminPanel = document.getElementById('adminPanel');
const templateForm = document.getElementById('templateForm');
const addFieldBtn = document.getElementById('addFieldBtn');
const fieldsContainer = document.getElementById('fieldsContainer');
const templateList = document.getElementById('templateList');
const assignForm = document.getElementById('assignForm');
const assignTemplate = document.getElementById('assignTemplate');
const assignUsers = document.getElementById('assignUsers');
const submissionTemplate = document.getElementById('submissionTemplate');
const submissionForm = document.getElementById('submissionForm');
const dynamicFields = document.getElementById('dynamicFields');
const submissionList = document.getElementById('submissionList');

document.getElementById('logoutBtn').addEventListener('click', () => window.location.reload());

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    alert('Login failed.');
    return;
  }

  const data = await response.json();
  token = data.token;
  currentUser = data.user;
  authCard.classList.add('hidden');
  dashboardCard.classList.remove('hidden');
  welcome.textContent = `Welcome ${currentUser.fullName} (${currentUser.role})`;
  adminPanel.classList.toggle('hidden', currentUser.role !== 'admin');

  if (currentUser.role === 'admin') {
    addFieldBuilder();
    await loadUsers();
  }

  await refreshTemplates();
  await loadSubmissions();
});

addFieldBtn.addEventListener('click', () => addFieldBuilder());

function addFieldBuilder() {
  const wrap = document.createElement('div');
  wrap.className = 'field-builder';
  wrap.innerHTML = `
    <input placeholder="Field label" class="field-label" required />
    <select class="field-type">
      <option value="text">text</option>
      <option value="textarea">textarea</option>
      <option value="number">number</option>
      <option value="date">date</option>
      <option value="select">select</option>
      <option value="checkbox">checkbox</option>
    </select>
    <input placeholder="Placeholder" class="field-placeholder" />
    <input placeholder="Options (comma separated for select)" class="field-options" />
    <label><input type="checkbox" class="field-required" /> Required</label>
    <button type="button" class="secondary remove-field">Remove</button>
  `;
  wrap.querySelector('.remove-field').addEventListener('click', () => wrap.remove());
  fieldsContainer.appendChild(wrap);
}

templateForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const fieldBlocks = [...document.querySelectorAll('.field-builder')];
  const fields = fieldBlocks.map((block, index) => {
    const type = block.querySelector('.field-type').value;
    const optionsRaw = block.querySelector('.field-options').value;
    return {
      label: block.querySelector('.field-label').value,
      fieldType: type,
      placeholder: block.querySelector('.field-placeholder').value,
      required: block.querySelector('.field-required').checked,
      sortOrder: index,
      options: type === 'select' ? optionsRaw.split(',').map((x) => x.trim()).filter(Boolean) : null
    };
  });

  const payload = {
    title: document.getElementById('templateTitle').value,
    category: document.getElementById('templateCategory').value,
    description: document.getElementById('templateDescription').value,
    fields
  };

  const response = await authFetch('/api/templates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    alert('Could not create template.');
    return;
  }

  templateForm.reset();
  fieldsContainer.innerHTML = '';
  addFieldBuilder();
  await refreshTemplates();
});

assignForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const templateId = assignTemplate.value;
  const userIds = [...assignUsers.selectedOptions].map((option) => Number(option.value));

  const response = await authFetch(`/api/templates/${templateId}/assign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userIds })
  });

  if (!response.ok) {
    alert('Assignment failed.');
    return;
  }

  alert('Assignment updated.');
});

submissionTemplate.addEventListener('change', () => renderDynamicForm(submissionTemplate.value));

submissionForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const selected = templates.find((template) => String(template.id) === submissionTemplate.value);
  if (!selected) return;

  const reportData = {};
  selected.fields.forEach((field) => {
    const node = document.getElementById(`field_${field.id}`);
    reportData[field.label] = field.fieldType === 'checkbox' ? node.checked : node.value;
  });

  const payload = {
    templateId: selected.id,
    patientName: document.getElementById('patientName').value,
    patientId: document.getElementById('patientId').value,
    reportData
  };

  const response = await authFetch('/api/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.json();
    alert(err.message || 'Submission failed.');
    return;
  }

  submissionForm.reset();
  dynamicFields.innerHTML = '';
  await loadSubmissions();
  alert('Report submitted.');
});

async function loadUsers() {
  const response = await authFetch('/api/users');
  if (!response.ok) return;

  const users = await response.json();
  assignUsers.innerHTML = users
    .filter((user) => user.role !== 'admin')
    .map((user) => `<option value="${user.id}">${user.fullName} (${user.role})</option>`)
    .join('');
}

async function refreshTemplates() {
  const response = await authFetch('/api/templates');
  if (!response.ok) return;
  templates = await response.json();

  templateList.innerHTML = templates
    .map(
      (template) => `
      <div class="template-item">
        <strong>${template.title}</strong> - ${template.category}<br/>
        <small>${template.description || ''}</small>
        <pre>${template.fields.map((f) => `${f.label} [${f.fieldType}]${f.required ? ' *required' : ''}`).join('\n')}</pre>
      </div>
    `
    )
    .join('');

  const options = templates.map((template) => `<option value="${template.id}">${template.title}</option>`).join('');
  submissionTemplate.innerHTML = `<option value="">Select template</option>${options}`;

  if (currentUser?.role === 'admin') {
    assignTemplate.innerHTML = options;
  }
}

function renderDynamicForm(templateId) {
  const template = templates.find((item) => String(item.id) === String(templateId));
  if (!template) {
    dynamicFields.innerHTML = '';
    return;
  }

  dynamicFields.innerHTML = template.fields
    .map((field) => {
      const id = `field_${field.id}`;
      if (field.fieldType === 'textarea') {
        return `<label>${field.label}${field.required ? '*' : ''}</label><textarea id="${id}" placeholder="${field.placeholder || ''}" ${field.required ? 'required' : ''}></textarea>`;
      }
      if (field.fieldType === 'select') {
        const options = JSON.parse(field.optionsJson || '[]')
          .map((item) => `<option value="${item}">${item}</option>`)
          .join('');
        return `<label>${field.label}${field.required ? '*' : ''}</label><select id="${id}" ${field.required ? 'required' : ''}><option value="">Select</option>${options}</select>`;
      }
      if (field.fieldType === 'checkbox') {
        return `<label><input type="checkbox" id="${id}" /> ${field.label}</label>`;
      }
      return `<label>${field.label}${field.required ? '*' : ''}</label><input id="${id}" type="${field.fieldType}" placeholder="${field.placeholder || ''}" ${field.required ? 'required' : ''} />`;
    })
    .join('');
}

async function loadSubmissions() {
  const response = await authFetch('/api/submissions');
  if (!response.ok) return;

  const submissions = await response.json();
  submissionList.innerHTML = submissions
    .map(
      (item) => `
      <div class="submission-item">
        <strong>${item.patientName}</strong> (${item.patientId}) - ${item.ReportTemplate?.title || 'Unknown Template'}<br/>
        <small>Submitted by ${item.submittedByUser?.fullName || 'Unknown'} at ${new Date(item.createdAt).toLocaleString()}</small>
        <pre>${JSON.stringify(item.reportData, null, 2)}</pre>
      </div>
    `
    )
    .join('');
}

function authFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`
    }
  });
}
