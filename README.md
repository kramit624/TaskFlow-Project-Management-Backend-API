# 🧠 TaskFlow – Project Management Backend API

A scalable and production-ready RESTful backend API for a Trello/Notion-style project management system.
Built with Node.js, Express, MongoDB, and JWT authentication.

This API supports board collaboration, task management, drag-and-drop persistence, and activity tracking.

---
## 🚀 Tech Stack

* Node.js

* Express.js
* MongoDB (Mongoose)
* JWT Authentication (HTTP-only cookies)
* Jest + Supertest (Integration Testing)
* MongoDB Memory Server (Isolated test DB)
* ImageKit (with test mocking)

---

### 🔐 Authentication

* User Registration

* Secure Login (JWT stored in HTTP-only cookies)

* Protected Routes Middleware

* Get Current User (/auth/me)

* Password hashing

* Secure JWT verification

---

### 📋 Boards

* Create Board

* Get All Boards (per user)

* Get Single Board

* Add Members to Board

* Delete Board

Boards are user-scoped and secured via authentication middleware.

---

📂 Lists

* Create List inside Board

* Get Lists by Board

* Update List Title

* Reorder Lists (Drag & Drop persistence)

* Delete List

List order can be dynamically updated and stored in database.

---

### 📝 Tasks

* Create Task

* Get Tasks by Board

* Update Task (title & description)

* Move Task between lists (Drag & Drop API)

* Delete Task

**Tasks are associated with:**

* Board

* List

* User


---


### 📊 Activity Logging

* Activity route for tracking board actions

* Maintains event history

* Useful for audit and collaboration tracking

---

### 🧪 Testing (Jest + Supertest)

This project includes integration testing with:

* In-memory MongoDB (isolated test database)

* Authentication flow testing

* Protected route testing

* Cookie-based JWT testing

* External service mocking (ImageKit)


Run Test:
```
npm test
```

### 🧱 Project Structure
```
src/
│
├── controllers/
├── routes/
├── models/
├── middleware/
├── config/
├── utils/
├── test/
│
├── app.js
└── server.js
```

Architecture follows modular MVC structure.

---

### 🔒 Security Features

* HTTP-only cookies for JWT

* Password hashing

* Protected route middleware

* Environment variable configuration

* External service mocking during testing

---
### 📦 API Base Routes
```
/api/auth
/api/boards
/api/lists
/api/tasks
/api/activity
```

---
### 🌍 Environment Variables Required
```
PORT=
MONGO_URI=
JWT_SECRET=
IMAGEKIT_PRIVATE_KEY=
```

---

### 🧠 Key Backend Concepts Demonstrated

* RESTful API design

* Authentication & authorization

* Middleware architecture

* Scalable folder structure

* Database relationship modeling

* Drag-and-drop state persistence

* Integration testing

* External service mocking

* Cookie-based session handling

---

### 🏗 Deployment Ready

This backend is structured for deployment on:

* Render

* Railway

* AWS

* DigitalOcean

---

### 🎯 Ideal Use Case

This API powers a collaborative project management application similar to Trello or Notion, enabling:

* Team-based task organization

* Visual workflow management

* Structured board collaboration

* Activity tracking
---

### 👨‍💻 Author

***AMIT RAJ***
-
*BACKEND AI DEVELOPER*