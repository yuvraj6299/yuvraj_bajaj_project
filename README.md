# 🛒 ShopEase – Full Stack E-Commerce Application

Welcome to **ShopEase!** 🚀

ShopEase is a full-stack e-commerce application developed using **Angular, Java Spring Boot, Microservices Architecture and MySQL**. It provides a platform where users can browse products, manage shopping carts, place orders and manage payments.

The application follows a microservices architecture, where each business functionality is developed and maintained as an independent service.

---

## 📋 Features

### 👤 User Management
- User registration and login.
- Manage user information.
- User service for handling customer-related operations.

### 🛍️ Product Management
- Display available products.
- Browse product information.
- Manage product details.

### 🛒 Shopping Cart
- Add products to the shopping cart.
- Update cart information.
- Manage cart items.

### 📦 Order Management
- Place customer orders.
- Manage order information.
- Track order details.

### 💳 Payment Management
- Handle payment-related operations.
- Maintain payment information.

### ⚙️ Microservices Architecture
- Independent services for different business functionalities.
- API Gateway for centralized request routing.
- Eureka Service Registry for service discovery.
- Centralized configuration using Config Server.

---

## 🛠️ Technology Stack

### Frontend
- Angular
- TypeScript
- HTML
- CSS

### Backend
- Java
- Spring Boot
- Spring Cloud
- Spring Data JPA
- REST APIs
- Maven

### Database
- MySQL

### Microservices Components
- API Gateway
- Eureka Service Registry
- Config Server
- User Service
- Product Service
- Cart Service
- Order Service
- Payment Service

### Tools
- Visual Studio Code
- Spring Tool Suite / IntelliJ IDEA
- Postman
- Git and GitHub
- Maven

---

## 🏗️ Project Architecture

The ShopEase application consists of the following services:

| Service | Responsibility |
|---|---|
| Config Server | Centralized configuration management |
| Service Registry | Service registration and discovery |
| API Gateway | Routes client requests to backend services |
| User Service | User management |
| Product Service | Product management |
| Cart Service | Shopping cart management |
| Order Service | Order management |
| Payment Service | Payment management |

---

## 📁 Project Structure

```text
ShopEase/
│
├── backend/
│   ├── api-gateway/
│   ├── service-registry/
│   ├── user-service/
│   ├── product-service/
│   ├── cart-service/
│   ├── order-service/
│   └── payment-service/
│
└── frontend/
    └── shopease-angular/
```

---

## 💾 Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/yuvraj6299/yuvraj_bajaj_project.git
```

Navigate to the project directory:

```bash
cd yuvraj_bajaj_project
```

### Step 2: Set Up the Database

1. Install and start MySQL.
2. Create the following databases:

```sql
CREATE DATABASE shopease_users;
CREATE DATABASE shopease_products;
CREATE DATABASE shopease_carts;
CREATE DATABASE shopease_orders;
CREATE DATABASE shopease_payments;
```

3. Configure database connection details in the respective Spring Boot application YAML configuration files.

### Step 3: Set Up the Backend

Open each backend service in your Java IDE.

Navigate to the service directory and build the application:

```bash
mvn clean install
```

Start the services in the appropriate order:

1. Config Server
2. Service Registry
3. User Service
4. Product Service
5. Cart Service
6. Order Service
7. Payment Service
8. API Gateway

### Step 4: Set Up the Frontend

Navigate to the Angular project:

```bash
cd frontend/shopease-angular
```

Install dependencies:

```bash
npm install
```

Start the Angular application:

```bash
ng serve
```

### Step 5: Run the Application

Open your browser and navigate to:

```text
http://localhost:4200
```

The Angular frontend communicates with the backend through the API Gateway.

---

## 🔄 Application Workflow

1. The user accesses the Angular frontend.
2. The frontend sends API requests to the API Gateway.
3. The API Gateway routes requests to the appropriate microservice.
4. Eureka Service Registry helps services discover each other.
5. Backend services communicate with their respective databases.
6. The response is returned to the frontend through the API Gateway.

---

## 🔗 GitHub Repository

**ShopEase – Full Stack E-Commerce Application**

https://github.com/yuvraj6299/yuvraj_bajaj_project

---

## 👨‍💻 Author

Developed as a Full Stack E-Commerce Microservices Project.

---

## 🎉 Happy Coding!

Thank you for exploring ShopEase!
