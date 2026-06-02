# Ethara — Inventory & Order Management System

Live URL - https://inventory-app-frontend-hazel.vercel.app/

A full-stack application for managing products, customers, orders, and inventory tracking.

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | FastAPI (Python) |
| Database | PostgreSQL |
| Frontend | React 18 |
| Containerization | Docker + Docker Compose |
| Frontend Server | Nginx |

---

## 🚀 Quick Start (Docker)

### Prerequisites
- Docker & Docker Compose installed

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/inventory-app.git
cd inventory-app
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your values (especially change the password)
```

### 3. Start all services
```bash
docker compose up --build -d
```

### 4. Access the application
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

---

## 📁 Project Structure

```
inventory-app/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── models.py        # SQLAlchemy models
│   ├── schemas.py       # Pydantic schemas
│   ├── crud.py          # Database operations
│   ├── database.py      # DB connection
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/client.js   # Axios API calls
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Customers.js
│   │   │   └── Orders.js
│   │   ├── App.js
│   │   └── index.css
│   ├── public/index.html
│   ├── nginx.conf
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 📡 API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List all products |
| GET | `/products/{id}` | Get product by ID |
| POST | `/products` | Create product (unique SKU) |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/customers` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| POST | `/customers` | Create customer (unique email) |
| PUT | `/customers/{id}` | Update customer |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/orders` | List all orders |
| GET | `/orders/{id}` | Get order by ID |
| POST | `/orders` | Create order (validates stock) |
| PUT | `/orders/{id}/status` | Update order status |
| DELETE | `/orders/{id}` | Delete order (restores stock) |

### Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Dashboard statistics |
| GET | `/health` | Health check |

---

## ✅ Business Rules Implemented

- **Unique Product SKUs** — Returns 400 if SKU already exists
- **Unique Customer Emails** — Returns 400 if email already registered
- **Inventory Validation** — Cannot order more than available stock
- **Automatic Stock Reduction** — Stock decreases when order is placed
- **Stock Restoration** — Stock is restored when an order is deleted
- **Insufficient Stock Guard** — Orders blocked when any item has insufficient stock

---

## 🌐 Deployment

### Backend — Render.com (Free)
1. Create account at [render.com](https://render.com)
2. New → Web Service → connect your GitHub repo
3. **Root Directory:** `backend`
4. **Build Command:** `pip install -r requirements.txt`
5. **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variable: `DATABASE_URL` (from Render PostgreSQL add-on)

### Database — Render PostgreSQL (Free)
1. New → PostgreSQL → create
2. Copy the "External Database URL" into backend's `DATABASE_URL` env var

### Frontend — Vercel (Free)
1. Create account at [vercel.com](https://vercel.com)
2. Import your GitHub repo
3. **Root Directory:** `frontend`
4. **Build Command:** `npm run build`
5. **Output Directory:** `build`
6. Add environment variable: `REACT_APP_API_URL=https://your-backend.onrender.com`

### Docker Hub (Image Publishing)
```bash
# Build and push backend
docker build -t yourdockerhub/inventory-backend:latest ./backend
docker push yourdockerhub/inventory-backend:latest

# Build and push frontend
docker build -t yourdockerhub/inventory-frontend:latest ./frontend
docker push yourdockerhub/inventory-frontend:latest
```

---

## 🛠️ Local Development (without Docker)

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:8000 npm start
```

---

- Adarsh Pratap Singh Chauhan
