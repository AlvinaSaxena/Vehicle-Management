# 🚗 Salesforce Vehicle Management System

A Salesforce-based Vehicle Management application built with **Lightning Web Components (LWC)**, **Apex**, and **Experience Cloud**. The project features a custom, purple-themed customer portal and a registration workflow that creates related Salesforce records and provisions an Experience Cloud user.

---

## 🔍 Features
- **Customer Registration:** Custom LWC registration form for new customers.
- **Automated Record Creation:** Apex logic creates related **Account**, **Contact**, and customer records.
- **Experience Cloud User Provisioning:** Registration creates a portal user associated with the customer.
- **Customer Portal:** Branded Experience Cloud pages with custom styling and navigation.
- **Salesforce Data Integration:** Frontend components interact with Salesforce data through Apex.

---

## 🛠️ System Architecture
1. **Experience Cloud** → Customer-facing website and portal.
2. **Lightning Web Components** → Registration interface and interactive pages.
3. **Apex** → Server-side registration and record-creation logic.
4. **Salesforce Objects** → Account, Contact, customer-related records, and User.
5. **Experience Cloud Authentication** → Access for registered portal users.

---

## 📋 Prerequisites
- Access to a Salesforce org with the required Experience Cloud capabilities and permissions.
- Salesforce CLI (`sf`).
- Visual Studio Code with the Salesforce Extension Pack.
- Appropriate permissions to deploy metadata, configure an Experience Cloud site, and manage external users.

---

## 🚀 Installation and Setup

### 1. Clone the repository
```bash
git clone https://github.com/AlvinaSaxena/Vehicle-Management-Salesforce.git
cd Vehicle-Management-Salesforce
```

> If your published repository has a different name, use its actual **Code → HTTPS** clone URL instead.

### 2. Authenticate to your Salesforce org
```bash
sf org login web --alias VehicleManagement --set-default
```

### 3. Deploy project metadata
From the Salesforce DX project root:
```bash
sf project deploy start --source-dir force-app --target-org VehicleManagement
```

> Deployment may require additional org configuration, permission sets, Experience Cloud site setup, and metadata dependencies. Review the deployment output and configure the portal for your target org. Do not assume that deploying `force-app` alone creates a fully operational site.

### 4. Configure and test
- Verify required objects, fields, Apex classes, LWCs, and permissions.
- Configure the Experience Cloud site and its authentication/registration settings.
- Publish the site after validating its pages and access settings.
- Register a **test customer** and confirm the expected Account, Contact, customer, and User records are created.

---

## 📂 Project Structure
```text
Vehicle-Management-Salesforce/
├── force-app/
│   └── main/
│       └── default/      # Salesforce metadata (Apex, LWC, objects, etc.)
├── manifest/              # Metadata manifest, if included
├── config/                # Salesforce project configuration
├── scripts/               # Project scripts
├── sfdx-project.json      # Salesforce DX project definition
├── .gitignore             # Local and sensitive files excluded from Git
└── README.md              # Project documentation
```

---

## 💻 How It Works
1. A customer opens the **Experience Cloud portal**.
2. The customer completes the **LWC registration form**.
3. The component calls **Apex** to process the registration.
4. Salesforce creates the related **Account**, **Contact**, and customer records.
5. The system provisions the related **Experience Cloud user**.
6. The customer can access the portal according to the configured authentication and permissions.

---

## 🎥 Project Demonstration

A complete walkthrough can showcase the homepage, registration form, portal design, and resulting Salesforce records.

**Demo video:** Add a link to your sanitized project walkthrough here after recording and uploading it.

> Use test data only. Hide credentials, personal identifiers, internal Salesforce URLs, and any company information.

---

## 📸 Screenshots

Suggested screenshots to add in a `screenshots/` folder:
- Homepage and portal branding
- Customer registration form
- Registration confirmation
- Customer portal pages

Add images here after reviewing them for sensitive information.

---

## 🧰 Technologies Used
| Technology | Purpose |
|---|---|
| Salesforce Platform | Application data and business logic |
| Apex | Backend processing and record creation |
| Lightning Web Components | Custom user interface |
| Experience Cloud | Customer-facing portal |
| Salesforce CLI / VS Code | Development and metadata deployment |
| HTML / CSS / JavaScript | LWC presentation and interactions |

---

## 🔐 Security and Privacy
- Never commit Salesforce authentication files (`.sf/`, `.sfdx/`), access tokens, or secrets.
- Use fictional data in screenshots and demo recordings.
- Review Apex sharing, CRUD/FLS enforcement, and external-user permissions before deployment.
- Confirm that you have permission to share training materials or code created using company resources.

---

## 📌 Future Enhancements
Potential extensions (not claimed as implemented):
- Vehicle inventory and booking management
- Service request tracking
- Customer notifications and status updates
- Reports and dashboards

---

## 👩‍💻 Author
**Alvina Saxena**  
GitHub: [@AlvinaSaxena](https://github.com/AlvinaSaxena)

---

## 📄 License
No license has been specified. Reuse permissions should be determined by the repository owner and any applicable training or employer agreements.
