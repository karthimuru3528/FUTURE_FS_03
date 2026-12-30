const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
require("dotenv").config();
const { Resend } = require("resend");

const app = express();
const PORT = process.env.PORT || 3000;

// --------------------------------------
// CONFIGURATION
// --------------------------------------

const DATA_DIR = path.join(__dirname, "data");
const MENU_FILE = path.join(DATA_DIR, "menu.json");

// Separate storage for both admin accounts
const MAIN_DIR = path.join(DATA_DIR, "main");
const DEMO_DIR = path.join(DATA_DIR, "demo");
const MAIN_MENU_FILE = path.join(MAIN_DIR, "menu.json");
const DEMO_MENU_FILE = path.join(DEMO_DIR, "menu.json");

const MAIN_ORDERS_FILE = path.join(MAIN_DIR, "orders.json");
const MAIN_BOOKINGS_FILE = path.join(MAIN_DIR, "bookings.json");

const DEMO_ORDERS_FILE = path.join(DEMO_DIR, "orders.json");
const DEMO_BOOKINGS_FILE = path.join(DEMO_DIR, "bookings.json");

// Customer reviews are copied to each admin account independently.
const MAIN_REVIEWS_FILE = path.join(MAIN_DIR, "reviews.json");
const DEMO_REVIEWS_FILE = path.join(DEMO_DIR, "reviews.json");

// Main Admin credentials
const ADMIN_ID = process.env.ADMIN_ID || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "kaapi123";

// Demo Admin credentials
const DEMO_ID = process.env.DEMO_ID || "demo";
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "deemo123";

// Login sessions
const sessions = new Map();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// --------------------------------------
// CREATE DATA FOLDERS
// --------------------------------------

for (const folder of [DATA_DIR, MAIN_DIR, DEMO_DIR]) {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
}

// --------------------------------------
// JSON HELPERS
// --------------------------------------

function readJSON(file, fallback = []) {
  try {
    if (!fs.existsSync(file)) return fallback;

    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    console.error("Could not read:", file, error);
    return fallback;
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// --------------------------------------
// DEFAULT MENU
// --------------------------------------

if (!fs.existsSync(MENU_FILE)) {
  writeJSON(MENU_FILE, [
    {
      id: 1,
      name: "Filter coffee",
      cat: "Drinks",
      price: 40,
      note: "Traditional South Indian filter coffee"
    },
    {
      id: 2,
      name: "Masala chai",
      cat: "Drinks",
      price: 35,
      note: "Ginger and cardamom"
    },
    {
      id: 3,
      name: "Idli",
      cat: "Tiffin",
      price: 90,
      note: "With coconut chutney and podi"
    },
    {
      id: 4,
      name: "Masala dosa",
      cat: "Tiffin",
      price: 110,
      note: "With sambar and two chutneys"
    },
    {
      id: 5,
      name: "Mysore pak",
      cat: "Sweets",
      price: 50,
      note: "Traditional Mysore sweet"
    }
  ]);
}

// Keep Main Admin and Demo Admin menu copies separate.
// The legacy data/menu.json remains as a compatibility backup.
if (!fs.existsSync(MAIN_MENU_FILE)) {
  writeJSON(MAIN_MENU_FILE, readJSON(MENU_FILE, []));
}
if (!fs.existsSync(DEMO_MENU_FILE)) {
  writeJSON(DEMO_MENU_FILE, readJSON(MENU_FILE, []));
}

// --------------------------------------
// MIGRATE OLD DATA
// --------------------------------------

const OLD_ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const OLD_BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

if (
  !fs.existsSync(MAIN_ORDERS_FILE) &&
  fs.existsSync(OLD_ORDERS_FILE)
) {
  const oldOrders = readJSON(OLD_ORDERS_FILE, []);

  const mainOrders = oldOrders.filter(order => !order.demo);
  const demoOrders = oldOrders.filter(order => order.demo);

  writeJSON(MAIN_ORDERS_FILE, mainOrders);

  if (!fs.existsSync(DEMO_ORDERS_FILE)) {
    writeJSON(DEMO_ORDERS_FILE, demoOrders);
  }

  console.log("Existing orders migrated successfully.");
}

if (
  !fs.existsSync(MAIN_BOOKINGS_FILE) &&
  fs.existsSync(OLD_BOOKINGS_FILE)
) {
  const oldBookings = readJSON(OLD_BOOKINGS_FILE, []);

  writeJSON(MAIN_BOOKINGS_FILE, oldBookings);

  console.log("Existing bookings migrated successfully.");
}

// Create empty files if they do not exist.
for (const file of [
  MAIN_ORDERS_FILE,
  MAIN_BOOKINGS_FILE,
  DEMO_ORDERS_FILE,
  DEMO_BOOKINGS_FILE,
  MAIN_REVIEWS_FILE,
  DEMO_REVIEWS_FILE
]) {
  if (!fs.existsSync(file)) {
    writeJSON(file, []);
  }
}

// --------------------------------------
// DEMO SAMPLE ORDERS
// --------------------------------------

function seedDemoOrders() {
  const orders = readJSON(DEMO_ORDERS_FILE, []);

  if (orders.length > 0) return;

  const menu = readJSON(MENU_FILE, []);

  function findItem(name) {
    return menu.find(item =>
      item.name.toLowerCase() === name.toLowerCase()
    );
  }

  const coffee = findItem("Filter coffee");
  const dosa = findItem("Masala dosa");
  const sweet = findItem("Mysore pak");
  const chai = findItem("Masala chai");

  const demoOrders = [];

  if (coffee && dosa) {
    demoOrders.push({
      id: crypto.randomUUID(),
      orderNumber: "KC-DEMO101",
      customerName: "Arun Kumar",
      customerPhone: "9876543210",
      items: [
        {
          id: coffee.id,
          name: coffee.name,
          price: Number(coffee.price),
          quantity: 2
        },
        {
          id: dosa.id,
          name: dosa.name,
          price: Number(dosa.price),
          quantity: 1
        }
      ],
      total: Number(coffee.price) * 2 + Number(dosa.price),
      status: "New",
      createdAt: new Date().toISOString(),
      demo: true
    });
  }

  if (sweet && chai) {
    demoOrders.push({
      id: crypto.randomUUID(),
      orderNumber: "KC-DEMO102",
      customerName: "Priya",
      customerPhone: "9876543211",
      items: [
        {
          id: sweet.id,
          name: sweet.name,
          price: Number(sweet.price),
          quantity: 2
        },
        {
          id: chai.id,
          name: chai.name,
          price: Number(chai.price),
          quantity: 1
        }
      ],
      total: Number(sweet.price) * 2 + Number(chai.price),
      status: "Preparing",
      createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
      demo: true
    });
  }

  writeJSON(DEMO_ORDERS_FILE, demoOrders);
}

seedDemoOrders();

// --------------------------------------
// ADMIN STORAGE SELECTION
// --------------------------------------

function getStorage(req) {
  if (req.adminRole === "demo") {
    return {
      orders: DEMO_ORDERS_FILE,
      bookings: DEMO_BOOKINGS_FILE
    };
  }

  return {
    orders: MAIN_ORDERS_FILE,
    bookings: MAIN_BOOKINGS_FILE
  };
}

function getMenuFile(req) {
  return req.adminRole === "demo" ? DEMO_MENU_FILE : MAIN_MENU_FILE;
}

// --------------------------------------
// ADMIN AUTHENTICATION
// --------------------------------------

function requireAdmin(req, res, next) {
  const key = req.headers["x-admin-key"];

  if (!key || !sessions.has(key)) {
    return res.status(401).json({
      message: "Please log in as admin."
    });
  }

  const session = sessions.get(key);

  req.adminRole = session.role;
  req.adminId = session.adminId;

  next();
}

// --------------------------------------
// COMMON HELPERS
// --------------------------------------

function cleanText(value) {
  return String(value || "").trim();
}

function validIndianPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// --------------------------------------
// PDF RECEIPT GENERATION
// --------------------------------------

function buildOrderReceiptPDF(order) {
  const amount = value => `INR ${Number(value || 0).toFixed(2)}`;

  const date = new Date(
    order.createdAt || Date.now()
  ).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata"
  });

  const lines = [
    { text: "KAAPI COURTYARD", bold: true, size: 20 },
    { text: "CUSTOMER BILL / RECEIPT", bold: true, size: 12 },
    { text: "", size: 10 },
    { text: `Order number: ${order.orderNumber || order.id || "-"}` },
    { text: `Order date: ${date}` },
    { text: `Customer: ${order.customerName || "Customer"}` },
    { text: `Email: ${order.customerEmail || "-"}` },
    { text: "", size: 10 },
    { text: "ITEM                         QTY       UNIT PRICE          AMOUNT", bold: true },
    { text: "--------------------------------------------------------------------------" }
  ];

  for (const item of (order.items || [])) {
    const name = String(item.name || "Item")
      .replace(/[^\x20-\x7E]/g, "?")
      .slice(0, 25);

    const qty = Number(item.quantity || 0);
    const price = Number(item.price || 0);

    const row =
      `${name.padEnd(28)} ${String(qty).padStart(3)}       ${amount(price).padStart(12)}      ${amount(price * qty).padStart(12)}`;

    lines.push({ text: row });
  }

  const total = Number(order.total || 0);

  lines.push(
    { text: "--------------------------------------------------------------------------" },
    { text: `Subtotal: ${amount(total)}`, bold: true },
    { text: `Total:    ${amount(total)}`, bold: true, size: 14 },
    { text: `Payment status: ${order.paymentStatus || "Not recorded"}` },
    { text: "", size: 10 },
    { text: "Thank you for visiting Kaapi Courtyard!", bold: true },
    { text: "We appreciate your order and hope to serve you again." },
    { text: "This is a computer-generated receipt." }
  );

  const wrapped = [];

  for (const line of lines) {
    const size = line.size || 10;

    const value = String(line.text ?? "")
      .replace(/[^\x20-\x7E]/g, "?");

    if (!value) {
      wrapped.push({ ...line, text: "", size });
      continue;
    }

    for (let i = 0; i < value.length; i += 88) {
      wrapped.push({
        ...line,
        text: value.slice(i, i + 88),
        size
      });
    }
  }

  const pageHeight = Math.max(842, 100 + wrapped.length * 19);
  let y = pageHeight - 55;

  const commands = [];

  for (const line of wrapped) {
    const font = line.bold ? "F2" : "F1";
    const size = line.size || 10;

    const safe = line.text
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");

    commands.push(
      `BT /${font} ${size} Tf 50 ${y} Td (${safe}) Tj ET`
    );

    y -= line.text ? 19 : 10;
  }

  const stream = commands.join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${Buffer.byteLength(stream, "ascii")} >>\nstream\n${stream}\nendstream`
  ];

  let pdf = "%PDF-1.4\n% Kaapi Courtyard receipt\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "ascii");

  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;

  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "ascii");
}

// --------------------------------------
// RESEND EMAIL RECEIPT
// --------------------------------------

async function sendOrderReceiptEmail(order, recipientOverride = "") {
  const { RESEND_API_KEY, RECEIPT_FROM } = process.env;

  if (!RESEND_API_KEY) {
    throw new Error(
      "Email is not configured. Add RESEND_API_KEY in Render Environment."
    );
  }

  const recipient = recipientOverride || order.customerEmail;

  if (!recipient) {
    throw new Error("This order has no customer email address.");
  }

  const resend = new Resend(RESEND_API_KEY);

  const itemRows = (order.items || []).map(item => {
    const amount = Number(item.price) * Number(item.quantity);

    return `<tr>
      <td style="padding:9px;border-bottom:1px solid #eee">${escapeHTML(item.name)}</td>
      <td style="padding:9px;text-align:center;border-bottom:1px solid #eee">${Number(item.quantity)}</td>
      <td style="padding:9px;text-align:right;border-bottom:1px solid #eee">₹${Number(item.price).toFixed(2)}</td>
      <td style="padding:9px;text-align:right;border-bottom:1px solid #eee">₹${amount.toFixed(2)}</td>
    </tr>`;
  }).join("");

  const total = Number(order.total || 0);

  const date = new Date(
    order.createdAt || Date.now()
  ).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata"
  });

  const paymentStatus = order.paymentStatus || "Not recorded";

  const html = `<!doctype html>
<html>
<body style="margin:0;background:#f7f4ef;font-family:Arial,sans-serif;color:#29251f">
  <div style="max-width:640px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden">
    <div style="background:#3b2b20;color:#fff;padding:24px;text-align:center">
      <h1 style="margin:0">Kaapi Courtyard</h1>
      <p>Good food. Great memories.</p>
    </div>

    <div style="padding:24px">
      <h2>Your order is completed!</h2>

      <p>Hello ${escapeHTML(order.customerName)},</p>

      <p>
        Thank you for ordering from Kaapi Courtyard.
        Here is your bill.
      </p>

      <p>
        <strong>Order:</strong> ${escapeHTML(order.orderNumber)}<br>
        <strong>Date:</strong> ${escapeHTML(date)}
      </p>

      <table style="width:100%;border-collapse:collapse">
        <thead>
          <tr style="background:#f5eee6">
            <th style="padding:9px;text-align:left">Item</th>
            <th>Qty</th>
            <th style="text-align:right">Price</th>
            <th style="padding:9px;text-align:right">Amount</th>
          </tr>
        </thead>

        <tbody>${itemRows}</tbody>
      </table>

      <div style="text-align:right;padding:18px 8px">
        <p><strong>Subtotal: ₹${total.toFixed(2)}</strong></p>
        <h2>Total: ₹${total.toFixed(2)}</h2>
        <p>Payment status: ${escapeHTML(paymentStatus)}</p>
      </div>

      <p>
        We appreciate your visit.
        Thank you, and hope to serve you again!
      </p>

      <p style="color:#777;font-size:12px">
        Automatically generated receipt.
      </p>
    </div>
  </div>
</body>
</html>`;

  const pdfBuffer = buildOrderReceiptPDF(order);

  const from =
    RECEIPT_FROM ||
    "Kaapi Courtyard <onboarding@resend.dev>";

  const { data, error } = await resend.emails.send({
    from,
    to: [recipient],
    subject: `Your Kaapi Courtyard receipt - ${order.orderNumber}`,

    text: `Kaapi Courtyard
Order ${order.orderNumber}
Date: ${date}
${(order.items || []).map(item =>
  `${item.name} x ${item.quantity} - ₹${(
    Number(item.price) * Number(item.quantity)
  ).toFixed(2)}`
).join("\n")}
Subtotal: ₹${total.toFixed(2)}
Total: ₹${total.toFixed(2)}
Payment status: ${paymentStatus}
Thank you for ordering from Kaapi Courtyard!`,

    html,

    attachments: [
      {
        filename: `Kaapi-Courtyard-${String(
          order.orderNumber || "receipt"
        ).replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`,

        content: pdfBuffer.toString("base64")
      }
    ]
  });

  if (error) {
    throw new Error(
      error.message || "Resend could not send the receipt email."
    );
  }

  return data;
}

// --------------------------------------
// ADMIN LOGIN
// --------------------------------------

app.post("/api/admin/login", (req, res) => {
  const { adminId, password } = req.body || {};

  let role = "";
  let authenticatedId = "";

  if (adminId === ADMIN_ID && password === ADMIN_PASSWORD) {
    role = "main";
    authenticatedId = ADMIN_ID;

  } else if (adminId === DEMO_ID && password === DEMO_PASSWORD) {
    role = "demo";
    authenticatedId = DEMO_ID;

  } else {
    return res.status(401).json({
      success: false,
      message: "Incorrect Admin ID or password."
    });
  }

  const adminKey = crypto.randomBytes(32).toString("hex");

  sessions.set(adminKey, {
    role,
    adminId: authenticatedId
  });

  return res.json({
    success: true,
    adminId: authenticatedId,
    role,
    adminKey,

    message: role === "demo"
      ? "Demo Admin login successful."
      : "Main Admin login successful."
  });
});

// --------------------------------------
// ADMIN LOGOUT
// --------------------------------------

app.post("/api/admin/logout", (req, res) => {
  const key = req.headers["x-admin-key"];

  if (key) {
    sessions.delete(key);
  }

  res.json({
    success: true,
    message: "Logged out successfully."
  });
});

// --------------------------------------
// MENU
// --------------------------------------

app.get("/api/menu", (req, res) => {
  const menu = readJSON(
    MAIN_MENU_FILE,
    readJSON(MENU_FILE, [])
  );

  res.json(menu.filter(item => item.available !== false));
});

// Admin menu management uses the logged-in account's own menu copy.
app.get("/api/admin/menu", requireAdmin, (req, res) => {
  res.json(readJSON(getMenuFile(req), []));
});

app.post("/api/admin/menu", requireAdmin, (req, res) => {
  const name = cleanText(req.body.name);
  const cat = cleanText(req.body.cat);
  const note = cleanText(req.body.note);
  const price = Number(req.body.price);
  const image = cleanText(req.body.image);

  if (
    name.length < 2 ||
    cat.length < 2 ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return res.status(400).json({
      message: "Enter a food name, category and valid price."
    });
  }

  const file = getMenuFile(req);
  const menu = readJSON(file, []);

  const item = {
    id: menu.reduce(
      (max, current) =>
        Math.max(max, Number(current.id) || 0),
      0
    ) + 1,

    name,
    cat,
    price: Math.round(price * 100) / 100,
    note,
    image,
    available: req.body.available !== false
  };

  menu.push(item);
  writeJSON(file, menu);

  res.status(201).json({
    success: true,
    item
  });
});

app.put("/api/admin/menu/:id", requireAdmin, (req, res) => {
  const file = getMenuFile(req);
  const menu = readJSON(file, []);

  const item = menu.find(
    entry => Number(entry.id) === Number(req.params.id)
  );

  if (!item) {
    return res.status(404).json({
      message: "Menu item not found."
    });
  }

  const name = cleanText(req.body.name);
  const cat = cleanText(req.body.cat);
  const price = Number(req.body.price);

  if (
    name.length < 2 ||
    cat.length < 2 ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return res.status(400).json({
      message: "Enter a food name, category and valid price."
    });
  }

  item.name = name;
  item.cat = cat;
  item.price = Math.round(price * 100) / 100;
  item.note = cleanText(req.body.note);
  item.image = cleanText(req.body.image);
  item.available = req.body.available !== false;

  writeJSON(file, menu);

  res.json({
    success: true,
    item
  });
});

app.patch("/api/admin/menu/:id/availability", requireAdmin, (req, res) => {
  const file = getMenuFile(req);
  const menu = readJSON(file, []);

  const item = menu.find(
    entry => Number(entry.id) === Number(req.params.id)
  );

  if (!item) {
    return res.status(404).json({
      message: "Menu item not found."
    });
  }

  item.available = Boolean(req.body.available);

  writeJSON(file, menu);

  res.json({
    success: true,
    item
  });
});

app.delete("/api/admin/menu/:id", requireAdmin, (req, res) => {
  const file = getMenuFile(req);
  const menu = readJSON(file, []);

  const updated = menu.filter(
    entry => Number(entry.id) !== Number(req.params.id)
  );

  if (updated.length === menu.length) {
    return res.status(404).json({
      message: "Menu item not found."
    });
  }

  writeJSON(file, updated);

  res.json({
    success: true,
    message: "Menu item deleted."
  });
});

// --------------------------------------
// CUSTOMER FOOD ORDER
// --------------------------------------

app.post("/api/orders", (req, res) => {
  const customerName = cleanText(req.body.customerName);
  const customerPhone = cleanText(req.body.customerPhone);
  const customerEmail = cleanText(req.body.customerEmail).toLowerCase();
  const requestedItems = req.body.items;

  if (customerName.length < 2) {
    return res.status(400).json({
      message: "Please enter your name."
    });
  }

  if (!validIndianPhone(customerPhone)) {
    return res.status(400).json({
      message: "Enter a valid 10-digit mobile number."
    });
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
    customerEmail.length > 254
  ) {
    return res.status(400).json({
      message: "Enter a valid email address for your receipt."
    });
  }

  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return res.status(400).json({
      message: "Your cart is empty."
    });
  }

  const menu = readJSON(
    MAIN_MENU_FILE,
    readJSON(MENU_FILE, [])
  );

  const items = [];

  for (const requested of requestedItems) {
    const menuItem = menu.find(
      item => Number(item.id) === Number(requested.id)
    );

    const quantity = Number(requested.quantity);

    if (
      !menuItem ||
      menuItem.available === false ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return res.status(400).json({
        message: "One of your order items is invalid."
      });
    }

    items.push({
      id: menuItem.id,
      name: menuItem.name,
      price: Number(menuItem.price),
      quantity
    });
  }

  const total = items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  const order = {
    id: crypto.randomUUID(),
    orderNumber: "KC-" + Date.now().toString().slice(-7),
    customerName,
    customerPhone,
    customerEmail,
    items,
    total,
    status: "New",
    createdAt: new Date().toISOString(),
    demo: false
  };

  // Save a copy in Main Admin storage.
  const mainOrders = readJSON(MAIN_ORDERS_FILE, []);
  mainOrders.unshift(order);
  writeJSON(MAIN_ORDERS_FILE, mainOrders);

  // Save the same new customer order in Demo Admin storage.
  const demoOrders = readJSON(DEMO_ORDERS_FILE, []);
  demoOrders.unshift({ ...order });
  writeJSON(DEMO_ORDERS_FILE, demoOrders);

  res.status(201).json({
    success: true,
    message: "Your order has been placed successfully!",
    order
  });
});

// --------------------------------------
// PUBLIC CUSTOMER ORDER TRACKING
// --------------------------------------

app.post("/api/orders/track", (req, res) => {
  const orderNumber = cleanText(req.body.orderNumber).toUpperCase();
  const customerPhone = cleanText(req.body.customerPhone);

  if (!orderNumber || !validIndianPhone(customerPhone)) {
    return res.status(400).json({
      message: "Enter your order number and valid 10-digit mobile number."
    });
  }

  const mainOrders = readJSON(MAIN_ORDERS_FILE, []);

  const order = mainOrders.find(item =>
    String(item.orderNumber || "").toUpperCase() === orderNumber &&
    item.customerPhone === customerPhone
  );

  if (!order) {
    return res.status(404).json({
      message: "Order not found. Check your order number and mobile number."
    });
  }

  return res.json({
    success: true,

    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      items: order.items,
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt || null
    }
  });
});

// --------------------------------------
// ADMIN VIEW ORDERS
// --------------------------------------

app.get("/api/orders", requireAdmin, (req, res) => {
  const storage = getStorage(req);

  res.json(readJSON(storage.orders, []));
});

// --------------------------------------
// UPDATE ORDER STATUS + SEND RECEIPT
// --------------------------------------

app.patch("/api/orders/:id/status", requireAdmin, async (req, res) => {
  const allowedStatuses = [
    "New",
    "Preparing",
    "Ready",
    "Completed",
    "Cancelled"
  ];

  const status = cleanText(req.body.status);

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid order status."
    });
  }

  const storage = getStorage(req);
  const orders = readJSON(storage.orders, []);

  const order = orders.find(
    item => item.id === req.params.id
  );

  if (!order) {
    return res.status(404).json({
      message: "Order not found."
    });
  }

  const previousStatus = order.status;

  order.status = status;
  order.updatedAt = new Date().toISOString();

  let receiptEmailMessage = "";

  if (
    status === "Completed" &&
    previousStatus !== "Completed" &&
    !order.receiptEmailAttemptedAt
  ) {
    order.receiptEmailAttemptedAt = new Date().toISOString();
    order.receiptEmailStatus = "sending";

    writeJSON(storage.orders, orders);

    try {
      await sendOrderReceiptEmail(order);

      order.receiptEmailStatus = "sent";
      order.receiptEmailSentAt = new Date().toISOString();

      receiptEmailMessage =
        " Receipt email sent to the customer.";

    } catch (emailError) {
      console.error(
        "Receipt email failed for",
        order.orderNumber,
        emailError
      );

      order.receiptEmailStatus = "failed";
      order.receiptEmailError = emailError.message;

      receiptEmailMessage =
        " Order completed, but receipt email failed. Check email configuration.";
    }
  }

  writeJSON(storage.orders, orders);

  return res.json({
    success: true,
    order,
    receiptEmailMessage
  });
});

// --------------------------------------
// DELETE ORDER
// --------------------------------------

app.delete("/api/orders/:id", requireAdmin, (req, res) => {
  const storage = getStorage(req);
  const orders = readJSON(storage.orders, []);

  const updated = orders.filter(
    item => item.id !== req.params.id
  );

  if (updated.length === orders.length) {
    return res.status(404).json({
      message: "Order not found."
    });
  }

  writeJSON(storage.orders, updated);

  res.json({
    success: true,
    message: "Order deleted."
  });
});

// --------------------------------------
// CUSTOMER TABLE RESERVATION
// --------------------------------------

app.post("/api/bookings", (req, res) => {
  const name = cleanText(req.body.name);
  const phone = cleanText(req.body.phone);
  const date = cleanText(req.body.date);
  const time = cleanText(req.body.time);
  const guests = Number(req.body.guests);

  if (name.length < 2) {
    return res.status(400).json({
      message: "Enter your name."
    });
  }

  if (!validIndianPhone(phone)) {
    return res.status(400).json({
      message: "Enter a valid mobile number."
    });
  }

  if (
    !date ||
    !time ||
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > 12
  ) {
    return res.status(400).json({
      message: "Please check your reservation details."
    });
  }

  const dateTime = new Date(`${date}T${time}:00+05:30`);

  if (
    Number.isNaN(dateTime.getTime()) ||
    dateTime <= new Date()
  ) {
    return res.status(400).json({
      message: "Please select a future date and time."
    });
  }

  if (time < "07:00" || time > "21:00") {
    return res.status(400).json({
      message: "Reservations are available between 7 AM and 9 PM."
    });
  }

  const booking = {
    id: crypto.randomUUID(),
    name,
    phone,
    date,
    time,
    guests,
    createdAt: new Date().toISOString()
  };

  // Save a copy in Main Admin storage.
  const mainBookings = readJSON(MAIN_BOOKINGS_FILE, []);
  mainBookings.unshift(booking);
  writeJSON(MAIN_BOOKINGS_FILE, mainBookings);

  // Save the same new booking in Demo Admin storage.
  const demoBookings = readJSON(DEMO_BOOKINGS_FILE, []);
  demoBookings.unshift({ ...booking });
  writeJSON(DEMO_BOOKINGS_FILE, demoBookings);

  res.status(201).json({
    success: true,
    message: "Your table reservation has been received!",
    booking
  });
});

// --------------------------------------
// ADMIN VIEW BOOKINGS
// --------------------------------------

app.get("/api/bookings", requireAdmin, (req, res) => {
  const storage = getStorage(req);

  res.json(readJSON(storage.bookings, []));
});

// --------------------------------------
// ADMIN DELETE BOOKING
// --------------------------------------

app.delete("/api/bookings/:id", requireAdmin, (req, res) => {
  const storage = getStorage(req);
  const bookings = readJSON(storage.bookings, []);

  const updated = bookings.filter(
    item => item.id !== req.params.id
  );

  if (updated.length === bookings.length) {
    return res.status(404).json({
      message: "Reservation not found."
    });
  }

  writeJSON(storage.bookings, updated);

  res.json({
    success: true,
    message: "Reservation deleted."
  });
});

// --------------------------------------
// CUSTOMER REVIEWS & RATINGS
// --------------------------------------

app.get("/api/reviews", (req, res) => {
  const reviews = readJSON(MAIN_REVIEWS_FILE, []);
  res.json(reviews);
});

app.post("/api/reviews", (req, res) => {
  const name = cleanText(req.body.name);
  const comment = cleanText(req.body.comment);
  const rating = Number(req.body.rating);

  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({
      message: "Please enter a name between 2 and 60 characters."
    });
  }

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return res.status(400).json({
      message: "Please choose a rating from 1 to 5 stars."
    });
  }

  if (comment.length < 5 || comment.length > 600) {
    return res.status(400).json({
      message: "Your review must be between 5 and 600 characters."
    });
  }

  const review = {
    id: crypto.randomUUID(),
    name,
    rating,
    comment,
    createdAt: new Date().toISOString()
  };

  for (const file of [
    MAIN_REVIEWS_FILE,
    DEMO_REVIEWS_FILE
  ]) {
    const reviews = readJSON(file, []);

    reviews.unshift({ ...review });

    writeJSON(file, reviews);
  }

  res.status(201).json({
    success: true,
    message: "Thank you! Your review has been submitted.",
    review
  });
});

app.get("/api/admin/reviews", requireAdmin, (req, res) => {
  const file = req.adminRole === "demo"
    ? DEMO_REVIEWS_FILE
    : MAIN_REVIEWS_FILE;

  res.json(readJSON(file, []));
});

app.delete("/api/admin/reviews/:id", requireAdmin, (req, res) => {
  const file = req.adminRole === "demo"
    ? DEMO_REVIEWS_FILE
    : MAIN_REVIEWS_FILE;

  const reviews = readJSON(file, []);

  const updated = reviews.filter(
    review => review.id !== req.params.id
  );

  if (updated.length === reviews.length) {
    return res.status(404).json({
      message: "Review not found."
    });
  }

  writeJSON(file, updated);

  res.json({
    success: true,
    message: "Review deleted."
  });
});

// --------------------------------------
// API TEST
// --------------------------------------

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Kaapi Courtyard API is running."
  });
});

// --------------------------------------
// START SERVER
// --------------------------------------

app.listen(PORT, () => {
  console.log(`Kaapi Courtyard running at http://localhost:${PORT}`);
  console.log(`Admin dashboard: http://localhost:${PORT}/admin.html`);
  console.log("Main Admin and Demo Admin storage are separated.");
});