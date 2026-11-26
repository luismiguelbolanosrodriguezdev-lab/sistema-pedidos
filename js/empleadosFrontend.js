const ROLE_LABELS = {
  owner: "Dueño",
  admin: "Administrador",
  cashier: "Cajero",
  cook: "Cocinero",
};

const MANAGEABLE_ROLES = {
  owner: ["admin", "cashier", "cook"],
  admin: ["cashier", "cook"],
};

const tbody = document.getElementById("employeesTableBody");
const form = document.getElementById("formEmployee");
const message = document.getElementById("employeeMessage");
const nameInput = document.getElementById("employeeName");
const emailInput = document.getElementById("employeeEmail");
const passwordInput = document.getElementById("employeePassword");
const roleSelect = document.getElementById("employeeRole");
const saveButton = document.getElementById("saveEmployeeButton");
const cancelButton = document.getElementById("cancelEmployeeEdit");

let currentUser = null;
let editingId = null;
let employeesCache = [];

function canManage(actorRole, targetRole) {
  return MANAGEABLE_ROLES[actorRole]?.includes(targetRole) ?? false;
}

function fillRoleOptions() {
  roleSelect.innerHTML = "";
  (MANAGEABLE_ROLES[currentUser.role] ?? []).forEach((role) => {
    const option = document.createElement("option");
    option.value = role;
    option.textContent = ROLE_LABELS[role];
    roleSelect.appendChild(option);
  });
}

function startEdit(employee) {
  editingId = employee.id;
  nameInput.value = employee.name;
  roleSelect.value = employee.role;
  emailInput.value = employee.email;
  emailInput.disabled = true;
  passwordInput.value = "";
  passwordInput.disabled = true;
  saveButton.value = "Guardar cambios";
  cancelButton.hidden = false;
  message.textContent = "";
}

function resetForm() {
  form.reset();
  editingId = null;
  emailInput.disabled = false;
  passwordInput.disabled = false;
  saveButton.value = "Agregar empleado";
  cancelButton.hidden = true;
}

async function loadEmployees() {
  try {
    
    const response = await apiFetch("/api/users");

    if (!response.ok) {
      throw new Error(
        "No se pudo obtener la lista de empleados " + response.status,
      );
    }
    employeesCache = await response.json();

    tbody.innerHTML = "";
    employeesCache.forEach((employee) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.textContent = employee.name;

      const emailCell = document.createElement("td");
      emailCell.textContent = employee.email;

      const roleCell = document.createElement("td");
      roleCell.textContent = ROLE_LABELS[employee.role] ?? employee.role;

      const statusCell = document.createElement("td");
      statusCell.textContent = employee.is_active ? "Activo" : "Deshabilitado";

      const actionsCell = document.createElement("td");
      const editable =
        employee.id !== currentUser.id &&
        canManage(currentUser.role, employee.role);
      if (editable) {
        const editButton = document.createElement("input");
        editButton.type = "button";
        editButton.value = "Editar";
        editButton.dataset.id = employee.id;
        editButton.dataset.action = "edit";

        const toggleButton = document.createElement("input");
        toggleButton.type = "button";
        toggleButton.value = employee.is_active ? "Deshabilitar" : "Habilitar";
        toggleButton.dataset.id = employee.id;
        toggleButton.dataset.action = employee.is_active ? "deactivate" : "activate";

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(toggleButton);
      }

      row.append(nameCell, emailCell, roleCell, statusCell, actionsCell);
      tbody.appendChild(row);
    });
  } catch (error) {
    console.error(error);
    message.textContent = "No se pudo cargar la lista de empleados.";
  }
}

async function saveEmployee(event) {
  event.preventDefault();
  message.textContent = "";

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const role = roleSelect.value;

  const isEditing = editingId !== null;
  const path =
    isEditing ? `/api/users/${editingId}` : "/api/users" ;
  const method = isEditing ?  "PUT" : "POST";
  const body = isEditing ? {name, role} : { name, email, password, role};

  saveButton.disabled = true;

  try {
    const response = await apiFetch(path, {
      method,
      body: JSON.stringify(body),
});
const data = await response.json();


    if (!response.ok) {
    message.textContent = data.error || "No se pudo guardar al empleado";
    return;
   }
    resetForm();
    message.textContent = isEditing ? "Cambios guardados" : "Empleado creado" ;
    loadEmployees();
  } catch (error) {
    console.error(error);
    message.textContent = "No se pudo conectar con el servidor. Inténtalo de nuevo.";
  } finally{
    saveButton.disabled = false;
  }
}


async function setEmployeeActive(id, isActive) {
  message.textContent = "";
  try {
    const response = await apiFetch(`/api/users/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ is_active: isActive }),
          });

    const data = await response.json();

    if (!response.ok) {
          message.textContent = data.error || "No se pudo cambiar el estado del empleado";
          return;
        }
    if (editingId === id) resetForm();
        loadEmployees();
      } catch (error) {
    console.error(error);
    window.alert("Error al cambiar el estado del empleado: " + error);
  }
}

tbody.addEventListener("click", (event) => {
  const button = event.target;
  const action = button.dataset.action;
  if (!action) return;
  const id = Number(button.dataset.id);

  if (action === "edit") {
    const employee = employeesCache.find((e) => e.id === id);
    if (employee) startEdit(employee);
  }
  if (action === "deactivate") {
    if (!window.confirm("¿Deshabilitar a este empleado? No podrá iniciar sesión.")) return;
    setEmployeeActive(id, false);
  }
  if (action === "activate") {
    setEmployeeActive(id, true);
  }
});

form.addEventListener("submit", saveEmployee);
cancelButton.addEventListener("click", resetForm);
document.getElementById("logoutButton").addEventListener("click", logout);

async function init() {
  currentUser = await requireLogin();
  if (!currentUser) return;

  if (!["owner", "admin"].includes(currentUser.role)) {
    window.location.href = "productos.html";
    return;
  }

  document.getElementById("userInfo").textContent =
    `${currentUser.name} (${ROLE_LABELS[currentUser.role]})`;
  fillRoleOptions();
  loadEmployees();
}

init();