let invoiceCounter = parseInt(localStorage.getItem("invoiceCounter")) || 1;
const validUsername = "admin";
const validPassword = "Guelma24";

function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (username === validUsername && password === validPassword) {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("appContainer").style.display = "block";

    generateInvoiceNumber();
    setCurrentDate();
    updatePreview();
    bindInputs();
    addServiceEventListeners();
  } else {
    alert("Identifiants incorrects. Veuillez réessayer.");
  }
}

function logout() {
  if (confirm("Voulez-vous vraiment vous déconnecter?")) {
    document.getElementById("loginPage").style.display = "flex";
    document.getElementById("appContainer").style.display = "none";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
  }
}

function generateInvoiceNumber() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const number = String(invoiceCounter).padStart(3, "0");
  const invoiceNum = `FAC-${year}${month}-${number}`;
  document.getElementById("invoiceNumber").value = invoiceNum;
}

function setCurrentDate() {
  const today = new Date();
  const dateString = today.toISOString().split("T")[0];
  document.getElementById("invoiceDate").value = dateString;
}

function bindInputs() {
  const fields = [
    "clientName",
    "clientAddress",
    "clientPhone",
    "vehicleMake",
    "vehicleModel",
    "vehiclePlate",
    "invoiceNumber",
    "invoiceDate",
    "taxRate"
  ];
  fields.forEach(id => document.getElementById(id).addEventListener("input", updatePreview));
}

function addService() {
  const container = document.getElementById("servicesContainer");
  const serviceItem = document.createElement("div");
  serviceItem.className = "service-item";
  serviceItem.innerHTML = `
    <div>
      <label>Description du Service</label>
      <select class="service-type">
        <option value="Changement 4 pneus">Changement 4 pneus</option>
        <option value="Changement 2 pneus avant">Changement 2 pneus avant</option>
        <option value="Changement 2 pneus arrière">Changement 2 pneus arrière</option>
        <option value="Changement 1 pneu">Changement 1 pneu</option>
        <option value="Équilibrage">Équilibrage</option>
        <option value="Géométrie">Géométrie</option>
        <option value="Réparation pneu">Réparation pneu</option>
        <option value="Autre">Autre (personnalisé)</option>
      </select>
      <input type="text" class="custom-service" style="display:none; margin-top:6px" placeholder="Description personnalisée" />
    </div>
    <div>
      <label>Taille de pneu</label>
      <input type="text" class="tire-size" placeholder="Ex: 205/55 R16" />
    </div>
    <div>
      <label>Quantité</label>
      <input type="number" class="quantity" value="1" min="1">
    </div>
    <div>
      <label>Prix Unitaire (€)</label>
      <input type="number" class="unit-price" value="0" min="0" step="0.01">
    </div>
    <div>
      <label>Total (€)</label>
      <input type="number" class="total-price" readonly>
    </div>
    <div>
      <button type="button" class="btn btn-danger" onclick="removeService(this)">Supprimer</button>
    </div>
  `;
  container.appendChild(serviceItem);
  addServiceEventListeners();
  updatePreview();
}

function removeService(button) {
  const item = button.closest(".service-item");
  item.remove();
  updatePreview();
}

function addServiceEventListeners() {
  document.querySelectorAll(".service-item").forEach(service => {
    const typeSelect = service.querySelector(".service-type");
    const customInput = service.querySelector(".custom-service");

    typeSelect.addEventListener("change", () => {
      customInput.style.display = typeSelect.value === "Autre" ? "block" : "none";
      updatePreview();
    });

    ["input"].forEach(evt => {
      service.querySelectorAll("input, select").forEach(el => {
        el.addEventListener(evt, updatePreview);
      });
    });
  });
}

function updatePreview() {
  const val = id => document.getElementById(id).value;
  const setText = (id, text) => document.getElementById(id).textContent = text;

  setText("previewClientName", val("clientName"));
  setText("previewClientAddress", val("clientAddress"));
  setText("previewClientPhone", val("clientPhone"));
  setText("previewVehicleMake", val("vehicleMake"));
  setText("previewVehicleModel", val("vehicleModel"));
  setText("previewVehiclePlate", val("vehiclePlate"));
  setText("previewInvoiceNumber", val("invoiceNumber"));
  setText("previewDate", val("invoiceDate"));
  setText("previewTaxRate", val("taxRate"));

  const tbody = document.getElementById("previewServices");
  tbody.innerHTML = "";
  let subtotal = 0;

  document.querySelectorAll(".service-item").forEach(service => {
    const type = service.querySelector(".service-type").value;
    const custom = service.querySelector(".custom-service").value;
    const size = service.querySelector(".tire-size").value;
    const desc = type === "Autre" ? custom : type;
    const qty = parseFloat(service.querySelector(".quantity").value) || 0;
    const unit = parseFloat(service.querySelector(".unit-price").value) || 0;
    const total = qty * unit;

    service.querySelector(".total-price").value = total.toFixed(2);
    subtotal += total;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${desc}${size ? ` (${size})` : ""}</td>
      <td>${qty}</td>
      <td>${unit.toFixed(2)} €</td>
      <td>${total.toFixed(2)} €</td>
    `;
    tbody.appendChild(row);
  });

  const taxRate = parseFloat(val("taxRate")) || 0;
  const taxAmount = subtotal * (taxRate / 100);
  const totalAmount = subtotal + taxAmount;

  setText("subtotal", subtotal.toFixed(2) + " €");
  setText("taxAmount", taxAmount.toFixed(2) + " €");
  setText("totalAmount", totalAmount.toFixed(2) + " €");
}

function newInvoice() {
  location.reload();
}

async function generatePDF() {
    const loading = document.getElementById("loading");
    loading.style.display = "flex";
  
    const doc = new jspdf.jsPDF("p", "pt", "a4");
    const element = document.querySelector(".invoice-preview");
  
    // Fixer une largeur max adaptée avant la capture
    const scale = 2; // meilleure qualité
    const canvas = await html2canvas(element, {
      scale,
      useCORS: true,
      windowWidth: 800,  // largeur forcée
      windowHeight: element.scrollHeight, // hauteur dynamique
    });
  
    const imgData = canvas.toDataURL("image/png");
    const pdfWidth = doc.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
  
    doc.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  
    const filename = document.getElementById("invoiceNumber").value + ".pdf";
    doc.save(filename);
  
    loading.style.display = "none";
  
    invoiceCounter++;
    localStorage.setItem("invoiceCounter", invoiceCounter);
  }
  

