# EquiFlow

EquiFlow is a role-based investment and equity crowdfunding platform designed to connect **issuers**, **investors**, and **administrators** in one streamlined system.

The platform provides:
- **Issuers** with tools to manage KYC, campaigns, investor visibility, and reporting
- **Investors** with access to campaigns and portfolio tracking
- **Admins** with oversight and platform management capabilities

---

## Features

### Issuer Dashboard
- Profile and KYC management
- Campaign creation and monitoring
- Investor tracking
- Reports and insights

### Investor Dashboard
- Browse available campaigns
- View investment portfolio
- Track campaign participation

### Admin Dashboard
- Manage users and platform activity
- Review KYC/compliance workflows
- Monitor campaigns and reports

---

## Tech Stack

### Frontend
- React
- TypeScript
- Redux Toolkit
- React Router
- CSS / Inline Styling 

### Backend
- Node.js 
- REST API 
- C#
- .NET
- Dapper ORM

### Database
- MySQL 

### Authentication
- JWT

### Other Tools
- Vite 
- Axios

---

## Project Structure

```bash
EquiFlow/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.css
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── backend/
│   ├── Controllers/
│   ├── Data/
│   ├── Dto/
│   ├── Features/
│   ├── Models/
│   ├── Properties/
│   ├── wwwroot
│   └── Program.cs
│
├── README.md
└── .gitignore