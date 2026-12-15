# ShelfSpace – Library Management System
## Project Demo
Watch the complete working demo of ShelfSpace Library Management System:

[Watch ShelfSpace Project Demo on LinkedIn](https://lnkd.in/p/dqCw5gta)


A full-stack Library Management System developed using Java, Spring Boot, Spring Data JPA, Hibernate, MySQL, HTML, CSS, and JavaScript.

ShelfSpace is a web-based application designed to simplify library operations by providing separate functionalities for administrators and students. It helps manage books, members, borrowing activities, returns, and overdue fines through an easy-to-use interface.

## Project Overview

ShelfSpace provides a centralized platform for managing library resources and student borrowing activities.

The application has two main roles:

- **Admin:** Manages books, members, library transactions, and inventory.
- **Student:** Registers, logs in, explores available books, and views personal borrowing details.

The backend is developed using Spring Boot and REST APIs, while MySQL is used to store application data.

## Key Features

### 1. Admin Module

- Secure admin login.
- Admin dashboard with library statistics.
- Add new books to the library.
- Update existing book details.
- Delete books.
- View and manage book inventory.
- Add and manage library members.
- Issue books to members.
- Process book returns.
- Track issued and returned books.
- Calculate overdue fines.
- View library management information.

### 2. Student Module

- Student registration.
- Secure student login.
- Student dashboard.
- Explore available books.
- View book details and availability.
- View personal borrowing information.
- Check issued and returned books.
- Logout functionality.

### 3. Security Features

- Spring Security integration.
- Role-based access control for Admin and Student.
- BCrypt password hashing.
- Session-based authentication.
- CSRF protection.
- Separate access permissions for different user roles.

### 4. Fine Calculation

The application calculates overdue fines based on the number of late days.

**Fine Calculation:**

Fine = Number of Late Days × ₹5

## Technologies Used

| Category | Technologies |
|---|---|
| Programming Language | Java 24 |
| Backend Framework | Spring Boot 3.4.5 |
| ORM Framework | Hibernate |
| Data Persistence | Spring Data JPA |
| Database | MySQL 8 |
| Security | Spring Security |
| Frontend | HTML5, CSS3, JavaScript |
| API Development | REST APIs |
| API Testing | Postman |
| IDE | Spring Tools Suite (STS) |
| Version Control | Git and GitHub |

## Project Architecture

ShelfSpace follows a layered architecture.

1. **Frontend Layer:** HTML, CSS, and JavaScript provide the user interface.
2. **Controller Layer:** Handles incoming HTTP requests and REST API endpoints.
3. **Service Layer:** Contains business logic and application operations.
4. **Repository Layer:** Communicates with the database using Spring Data JPA.
5. **Database Layer:** MySQL stores books, members, user accounts, and loan records.

**Application Flow:**

Frontend → REST Controller → Service → Repository → MySQL Database

## Main Modules

- Book Management
- Member Management
- Loan Management
- Authentication and Authorization
- Admin Dashboard
- Student Dashboard

## Database Entities

The application uses the following main entities:

- **Book:** Stores book details, quantity, and availability.
- **Member:** Stores library member information.
- **Loan:** Maintains book issue, return, and fine details.
- **UserAccount:** Stores login information and user roles.

## Project Structure

```text
ShelfSpace/
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/swapna/shelfspace/
│       │       ├── config/
│       │       ├── controller/
│       │       ├── dto/
│       │       ├── entity/
│       │       ├── repository/
│       │       ├── service/
│       │       └── ShelfSpaceApplication.java
│       │
│       └── resources/
│           ├── static/
│           │   ├── css/
│           │   ├── js/
│           │   └── html files
│           └── application.properties
│
├── .gitignore
├── pom.xml
├── mvnw
└── mvnw.cmd
```

## Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Install the following software:

- Java JDK 24
- MySQL Server 8
- Spring Tools Suite (STS) or Eclipse
- Postman (optional, for API testing)
- Git (optional)

### Step 1: Clone the Repository

```bash
git clone https://github.com/swapnamanapalli12/ShelfSpace.git
```

### Step 2: Open the Project

1. Open Spring Tools Suite.
2. Import the cloned project as an Existing Maven Project.
3. Select the ShelfSpace folder.
4. Wait for Maven dependencies to download.

### Step 3: Configure MySQL

Make sure MySQL Server is running.

The application uses the following database configuration:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/shelfspace?createDatabaseIfNotExist=true
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

server.port=8080
```

Configure these environment variables before running the application:

- DB_USERNAME
- DB_PASSWORD
- ADMIN_EMAIL
- ADMIN_PASSWORD

Use your own MySQL username/password and admin login credentials. Do not commit actual credentials to GitHub.

### Step 4: Run the Application

1. Open `ShelfSpaceApplication.java`.
2. Right-click the file.
3. Select Run As → Spring Boot App.
4. Wait until the application starts successfully.

### Step 5: Open the Application

Open your browser and visit:

```text
http://localhost:8080
```

## API Testing

REST APIs can be tested using Postman.

Main API modules include:

- Authentication APIs
- Book Management APIs
- Member Management APIs
- Loan Management APIs

## Future Enhancements

- Email notifications for due dates.
- Advanced book search and filtering.
- Book reservation functionality.
- Report generation.
- Enhanced dashboard analytics.

## Learning Outcomes

Through this project, I gained practical experience in:

- Developing REST APIs using Spring Boot.
- Implementing CRUD operations.
- Integrating MySQL with Spring Data JPA and Hibernate.
- Implementing authentication and role-based authorization.
- Password encryption using BCrypt.
- Connecting frontend pages with backend APIs.
- Testing APIs using Postman.
- Managing source code using Git and GitHub.

## Author

**Manapalli Swapna**

GitHub: https://github.com/swapnamanapalli12

LinkedIn: https://www.linkedin.com/in/swapna-manapalli-9895512ba/

---

**ShelfSpace – Making Library Management Simple and Organized.**
