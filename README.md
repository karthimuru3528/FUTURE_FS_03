# ☕ Kaapi Courtyard
### Full-Stack Restaurant Management & Online Ordering System

<p align="center">

**A modern restaurant management platform for online food ordering, table reservations, kitchen operations, and automated customer billing.**

</p>

<p align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

</p>

---

## 🌐 Live Demo

| Resource | Link |
|---|---|
| Live Website | [Visit Kaapi Courtyard](https://future-fs-03-qqly.onrender.com) |
| Admin Dashboard | [Open Admin Dashboard](https://future-fs-03-1-ptxj.onrender.com//admin.html) |
| Demo Video | [Watch Project Demonstration](https://github.com/user-attachments/assets/e33153c6-7253-42ac-af53-f697adf5ec12) |
| GitHub Repository | [View Source Code](https://github.com/karthimuru3528/FUTURE_FS_03.git) |

---

## 🎥 Project Demonstration

Watch the project demonstration to explore the customer ordering process, admin dashboard, kitchen management, reservations, and automated email receipts.

**▶ [Watch Kaapi Courtyard Demo Video](https://github.com/user-attachments/assets/e33153c6-7253-42ac-af53-f697adf5ec12)**

---

## 📌 About the Project

**Kaapi Courtyard** is a full-stack restaurant management web application developed to simplify restaurant operations and improve the customer experience.

The application provides two main interfaces:

- **Customer Website:** Customers can explore the menu, place food orders, book tables, track orders, and submit reviews.
- **Admin Dashboard:** Administrators can manage orders, kitchen operations, reservations, menu items, reviews, and sales information.

The system also provides separate Main Admin and Demo Admin accounts for independent management and project demonstrations.

---

## ✨ Features

### 👥 Customer Website
- Responsive restaurant website.
- Browse food items and menu categories.
- View food descriptions, images, and prices.
- Place food orders online.
- Book restaurant tables.
- Track order status.
- Submit customer reviews and star ratings.
- Receive automated email receipts with PDF invoices.

### 🛠️ Admin Dashboard
- Secure administrator login.
- Dashboard with sales and order statistics.
- View and manage customer orders.
- Update order preparation status.
- Kitchen order management.
- Add, edit, and delete menu items.
- Manage food item availability.
- View and manage table reservations.
- Customer review moderation.
- Sales reports and revenue statistics.

### 🍽️ Kitchen Order Management

Orders progress through the following stages:

`New → Preparing → Ready → Completed`

Administrators can also cancel orders when necessary.

### 📧 Automated Email Receipts
- Automatically sends receipts when orders are completed.
- Sends receipts to the customer's email address.
- Generates PDF invoices.
- Attaches PDF bills to email notifications.
- Supports both Main Admin and Demo Admin workflows.

### 🔐 Main Admin & Demo Admin

The application supports two independent administrator accounts.

| Feature | Main Admin | Demo Admin |
|---|---|---|
| View customer orders | Yes | Yes |
| Manage orders | Yes | Yes |
| Manage reservations | Yes | Yes |
| Manage menu | Yes | Yes |
| Manage reviews | Yes | Yes |
| Independent data storage | Yes | Yes |
| Email receipts | Yes | Yes |

**Data independence:**
- New customer orders are copied into both accounts.
- New customer reservations are copied into both accounts.
- Each account maintains its own independent records.
- Demo Admin changes do not affect Main Admin.
- Main Admin changes do not affect Demo Admin.

---

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend framework and REST APIs |
| JSON | File-based data storage |
| Nodemailer | Automated email notifications |
| PDF Generation | Invoice generation |
| dotenv | Environment configuration |

---

## 📂 Project Structure

kaapi-courtyard/
│
├── public/
│   ├── index.html
│   ├── admin.html
│   ├── app.js
│   └── style.css
│
├── data/
│   ├── main/
│   ├── demo/
│   └── menu.json
│
├── server.js
├── package.json
├── package-lock.json
├── .env
├── .gitignore
└── README.md

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js
- npm
- Visual Studio Code
- Git

### Step 1: Clone the Repository

git clone YOUR_GITHUB_REPOSITORY_URL

### Step 2: Navigate to the Project Folder

cd kaapi-courtyard

### Step 3: Install Dependencies

npm install

### Step 4: Configure Environment Variables

Create a `.env` file in the root directory.

PORT=3000

ADMIN_ID=admin
ADMIN_PASSWORD=your_main_admin_password

DEMO_ID=demo
DEMO_PASSWORD=your_demo_admin_password

SMTP_USER=your_email@gmail.com
SMTP_PASS=your_google_app_password

RECEIPT_FROM="Kaapi Courtyard <your_email@gmail.com>"


Configure your Gmail SMTP credentials using a Google App Password.

### Step 5: Start the Application


npm start

### Step 6: Access the Application

**Customer Website:**

`http://localhost:3000`

**Admin Dashboard:**

`http://localhost:3000/admin.html`

---

## 🔑 Demo Admin Access

Default development credentials, if unchanged:

| Field | Demo Credentials |
|---|---|
| Admin ID | `demo` |
| Password | `deemo123` |

Main Admin credentials are private and should not be published.

---

## 📧 Email Configuration

Kaapi Courtyard uses Nodemailer with Gmail SMTP for automated customer receipts.

To enable email functionality:

1. Enable Google 2-Step Verification.
2. Generate a Google App Password.
3. Configure `SMTP_USER` and `SMTP_PASS`.
4. Restart the application.
5. Complete an order through the customer website.
6. Mark the order as Completed in the Admin Dashboard.

The customer receives an email containing the order details and PDF invoice.

---

## 🔒 Security Considerations

- Environment variables are stored separately in `.env`.
- Admin accounts use separate sessions.
- Main Admin and Demo Admin maintain independent data.
- SMTP credentials must remain private.
- Production deployment should use secure authentication and persistent database storage.

**Never commit your `.env` file or private credentials to GitHub.**

---

## 🚀 Future Enhancements

- Online payment gateway integration.
- Advanced inventory management.
- Customer loyalty and rewards system.
- Advanced analytics and reporting.
- WhatsApp order notifications.
- Cloud database integration.
- Improved administrator access controls.

---

## 👨‍💻 Developer

**Developed by:** **Karthikeyan M*

**GitHub:** [Karthikeyan M](https://github.com/karthimuru3528)

**Project:** Kaapi Courtyard – Restaurant Management System

---

## 📄 License

This project is developed for educational, internship, and portfolio purposes.

---

<p align="center">

**☕ Kaapi Courtyard**

*Good Food. Great Memories.*

⭐ If you like this project, consider giving the repository a star!

</p>
