# 🎓 StudentHub — Student Management System

A web-based Student Management System developed using **Java Servlets, JDBC, MySQL, HTML, CSS and JavaScript**. The application provides an interactive dashboard to manage student records, perform CRUD operations, visualize academic statistics and view individual student profiles.

---

## 📌 Project Overview

StudentHub is a Java-based web application designed to simplify student record management.

It allows an administrator to manage student information through a graphical user interface. The application uses Java Servlets to handle HTTP requests, JDBC to communicate with MySQL, and HTML, CSS and JavaScript to create an interactive frontend.

The project demonstrates the integration of frontend technologies, Java backend development, database connectivity and web application deployment.

## ✨ Features

### 1. Student Management (CRUD)
- Add new student records.
- View all registered students.
- Update existing student information.
- Delete student records.
- Search students by ID, name or course.

### 2. Interactive Dashboard
- Total registered students.
- Total available courses.
- Visible student count.
- Active semesters.
- Course-wise student distribution.
- Semester-wise student distribution.

### 3. Individual Student Profiles
- View individual student information.
- Student ID and full name.
- Email address and phone number.
- Course and current semester.
- Registration date.

### 4. User Interface
- Modern dashboard design.
- Responsive layout.
- Student registration form.
- Searchable student records table.
- Interactive notifications.
- Doughnut and bar charts.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Java 17 | Backend programming |
| Jakarta Servlets 6.0 | HTTP request handling |
| JDBC | Database connectivity |
| MySQL 8.0 | Relational database |
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend interactions |
| Gson 2.13.1 | JSON processing |
| Chart.js 4.6.4 | Dashboard visualizations |
| Apache Tomcat 10.1 | Servlet container |
| Apache Maven 3.10.2 | Build and dependency management |

## 🏗️ Application Architecture

The application follows a simple layered architecture.

```text
             USER
               |
               v
       HTML / CSS / JavaScript
               |
               v
           Fetch API
               |
               v
        Java StudentServlet
               |
               v
          StudentDAO
               |
               v
             JDBC
               |
               v
        MySQL Database
```

### Architecture Components

**Frontend:** Provides the graphical interface through which administrators interact with student records.

**Servlet Layer:** Receives HTTP requests, validates data and sends JSON responses.

**DAO Layer:** Performs database operations such as INSERT, SELECT, UPDATE and DELETE.

**Model Layer:** Represents student information through Java objects.

**Database Connection Layer:** Establishes connections between the Java application and MySQL.

**Database:** Stores student records permanently.

## 📂 Project Structure

```text
StudentManagementSystem/
│
├── pom.xml
├── README.md
├── .gitignore
│
├── database/
│   └── schema.sql
│
├── docs/
│   └── screenshots/
│
└── src/
    └── main/
        │
        ├── java/
        │   └── com/
        │       └── sms/
        │           │
        │           ├── model/
        │           │   └── Student.java
        │           │
        │           ├── dao/
        │           │   └── StudentDAO.java
        │           │
        │           ├── servlet/
        │           │   └── StudentServlet.java
        │           │
        │           └── util/
        │               └── DBConnection.java
        │
        ├── resources/
        │   └── db.properties
        │
        └── webapp/
            │
            ├── index.html
            │
            ├── css/
            │   └── style.css
            │
            ├── js/
            │   └── script.js
            │
            └── WEB-INF/
                └── web.xml
```

## ⚙️ Requirements

Before running the application, install:

1. Java JDK 17 or later.
2. Apache Maven 3.10.2 or compatible version.
3. MySQL Server 8.0.
4. Apache Tomcat 10.1.
5. Visual Studio Code or another Java IDE.

## 🚀 Installation and Setup

### Step 1: Clone the Repository

Open your terminal and execute:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd StudentManagementSystem
```

### Step 2: Configure MySQL Database

Start your MySQL server.

Open MySQL Workbench or MySQL command-line client.

Execute the SQL file:

```text
database/schema.sql
```

Alternatively, execute:

```sql
CREATE DATABASE IF NOT EXISTS student_management;

USE student_management;
```

The schema file creates the `students` table and inserts sample records.

### Step 3: Configure Database Credentials

Open:

```text
src/main/resources/db.properties
```

Configure your local MySQL details:

```properties
db.url=jdbc:mysql://localhost:3306/student_management
db.username=root
db.password=YOUR_MYSQL_PASSWORD
```

Replace `YOUR_MYSQL_PASSWORD` with your actual MySQL password.

**Security Note:** Never upload your actual database password to a public GitHub repository. Keep the real `db.properties` file out of version control and commit a `db.properties.example` file containing placeholder credentials instead.

### Step 4: Build the Application

Open the terminal in the project root.

Execute:

```bash
mvn clean package
```

Maven downloads the required dependencies, compiles the Java source files and packages the application.

After a successful build, the WAR file is generated inside:

```text
target/student-management-system.war
```

### Step 5: Deploy Using Apache Tomcat

Copy the generated WAR file into the Tomcat `webapps` directory.

Example:

```text
apache-tomcat-10.1/
    └── webapps/
        └── student-management-system.war
```

Start the Tomcat server.

On Windows, use:

```powershell
startup.bat
```

Wait for Tomcat to deploy the application.

### Step 6: Open the Application

Open your browser and visit:

```text
http://localhost:8080/student-management-system/
```

The StudentHub dashboard should now be accessible.

## 🔌 REST API Endpoints

The application uses Java Servlets to expose the following endpoints:

Base URL:

```text
/api/students
```

| HTTP Method | Endpoint | Function |
|---|---|---|
| GET | `/api/students` | Retrieve all students |
| GET | `/api/students/{id}` | Retrieve a student by ID |
| GET | `/api/students?search={keyword}` | Search students |
| POST | `/api/students` | Add a new student |
| PUT | `/api/students/{id}` | Update student details |
| DELETE | `/api/students/{id}` | Delete a student |

### Example JSON Request

```json
{
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "9876543210",
    "course": "B.Tech CSE",
    "semester": 3
}
```

## 🗄️ Database Design

Database Name:

```text
student_management
```

Table Name:

```text
students
```

| Column | Data Type | Description |
|---|---|---|
| id | INT | Primary key, auto increment |
| name | VARCHAR(100) | Student name |
| email | VARCHAR(120) | Unique email address |
| phone | VARCHAR(20) | Phone number |
| course | VARCHAR(100) | Academic course |
| semester | INT | Current semester |
| created_at | TIMESTAMP | Registration timestamp |

## 🔐 Basic Security Measures

The application implements basic security practices:

- PreparedStatement for parameterized SQL queries.
- Server-side validation of student information.
- Unique email constraint in MySQL.
- JSON-based communication.
- HTML escaping when displaying student information.
- Database credentials maintained separately from Java source code.

Note: An administrator authentication and role-based access system is not currently included.

## 🧪 Testing

The following application operations should be tested:

- Add a student.
- Display all student records.
- Search for a student.
- Update student details.
- Delete a student.
- Open individual student profiles.
- Verify course-wise dashboard statistics.
- Verify semester-wise dashboard statistics.
- Check database records after modifications.

## 🔮 Future Improvements

Possible future enhancements include:

- Administrator login and logout.
- Session-based authentication.
- Student attendance management.
- Student marks and examination management.
- Advanced search and filtering.
- Pagination and sorting.
- CSV and Excel report generation.
- Student profile photographs.
- Additional academic analytics.

## 📚 Learning Outcomes

This project provides practical experience with:

- Java Object-Oriented Programming.
- Java Servlets and HTTP request-response handling.
- JDBC and MySQL integration.
- CRUD operations.
- PreparedStatement and SQL queries.
- HTML, CSS and JavaScript.
- Fetch API and JSON communication.
- Maven dependency management.
- Apache Tomcat deployment.
- Web application architecture.

## 👨‍💻 Project Information

**Project Name:** StudentHub – Student Management System

**Project Type:** Java Web Application

**Programming Language:** Java

**Backend:** Java Servlets and JDBC

**Frontend:** HTML, CSS and JavaScript

**Database:** MySQL

**Server:** Apache Tomcat 10.1

**Build Tool:** Maven

---

*Developed as a B.Tech Computer Science academic project.*
