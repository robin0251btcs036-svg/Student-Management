
package com.sms.servlet;

import com.sms.dao.StudentDAO;
import com.sms.model.Student;

import com.google.gson.Gson;
import com.google.gson.JsonSyntaxException;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/students/*")
public class StudentServlet extends HttpServlet {

    private StudentDAO studentDAO = new StudentDAO();
    private Gson gson = new Gson();

    // Get all students or search students
    @Override
    protected void doGet(HttpServletRequest request,
                         HttpServletResponse response)
            throws ServletException, IOException {

        String pathInfo = request.getPathInfo();

        try {
            if (pathInfo == null || pathInfo.equals("/")) {

                String search = request.getParameter("search");

                if (search != null && !search.trim().isEmpty()) {
                    sendJson(response, 200,
                            studentDAO.searchStudents(search));
                } else {
                    sendJson(response, 200,
                            studentDAO.getAllStudents());
                }

            } else {

                int id = Integer.parseInt(pathInfo.substring(1));

                Student student = studentDAO.getStudentById(id);

                if (student != null) {
                    sendJson(response, 200, student);
                } else {
                    sendError(response, 404, "Student not found");
                }
            }

        } catch (NumberFormatException e) {
            sendError(response, 400, "Invalid student ID");
        } catch (SQLException e) {
            getServletContext().log("Database error", e);
            sendError(response, 500, "Database operation failed");
        }
    }

    // Add a new student
    @Override
    protected void doPost(HttpServletRequest request,
                          HttpServletResponse response)
            throws ServletException, IOException {

        try {
            Student student = gson.fromJson(
                    request.getReader(), Student.class);

            String error = validateStudent(student);

            if (error != null) {
                sendError(response, 400, error);
                return;
            }

            boolean result = studentDAO.addStudent(student);

            if (result) {
                sendJson(response, 201, student);
            } else {
                sendError(response, 500, "Unable to add student");
            }

        } catch (JsonSyntaxException e) {
            sendError(response, 400, "Invalid JSON data");
        } catch (SQLException e) {
            getServletContext().log("Database error", e);

            if ("23000".equals(e.getSQLState())) {
                sendError(response, 409,
                        "Student email already exists");
            } else {
                sendError(response, 500,
                        "Database operation failed");
            }
        }
    }

    // Update student details
    @Override
    protected void doPut(HttpServletRequest request,
                         HttpServletResponse response)
            throws ServletException, IOException {

        try {
            String pathInfo = request.getPathInfo();

            if (pathInfo == null || pathInfo.equals("/")) {
                sendError(response, 400, "Student ID is required");
                return;
            }

            int id = Integer.parseInt(pathInfo.substring(1));

            Student student = gson.fromJson(
                    request.getReader(), Student.class);

            String error = validateStudent(student);

            if (error != null) {
                sendError(response, 400, error);
                return;
            }

            student.setId(id);

            boolean result = studentDAO.updateStudent(student);

            if (result) {
                sendJson(response, 200, student);
            } else {
                sendError(response, 404, "Student not found");
            }

        } catch (NumberFormatException e) {
            sendError(response, 400, "Invalid student ID");
        } catch (JsonSyntaxException e) {
            sendError(response, 400, "Invalid JSON data");
        } catch (SQLException e) {
            getServletContext().log("Database error", e);
            sendError(response, 500, "Database operation failed");
        }
    }

    // Delete a student
    @Override
    protected void doDelete(HttpServletRequest request,
                            HttpServletResponse response)
            throws ServletException, IOException {

        try {
            String pathInfo = request.getPathInfo();

            if (pathInfo == null || pathInfo.equals("/")) {
                sendError(response, 400, "Student ID is required");
                return;
            }

            int id = Integer.parseInt(pathInfo.substring(1));

            boolean result = studentDAO.deleteStudent(id);

            if (result) {
                sendJson(response, 200,
                        Map.of("message", "Student deleted successfully"));
            } else {
                sendError(response, 404, "Student not found");
            }

        } catch (NumberFormatException e) {
            sendError(response, 400, "Invalid student ID");
        } catch (SQLException e) {
            getServletContext().log("Database error", e);
            sendError(response, 500, "Database operation failed");
        }
    }

    // Validate student information
    private String validateStudent(Student student) {

        if (student == null) {
            return "Student information is required";
        }

        if (student.getName() == null ||
                student.getName().trim().isEmpty()) {
            return "Student name is required";
        }

        if (student.getEmail() == null ||
                !student.getEmail().matches(
                        "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            return "Valid email is required";
        }

        if (student.getCourse() == null ||
                student.getCourse().trim().isEmpty()) {
            return "Course is required";
        }

        if (student.getSemester() < 1 ||
                student.getSemester() > 8) {
            return "Semester must be between 1 and 8";
        }

        return null;
    }

    // Send JSON response
    private void sendJson(HttpServletResponse response,
                          int status, Object data)
            throws IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.setStatus(status);

        response.getWriter().write(gson.toJson(data));
    }

    // Send error response
    private void sendError(HttpServletResponse response,
                           int status, String message)
            throws IOException {

        Map<String, String> error = new HashMap<>();
        error.put("error", message);

        sendJson(response, status, error);
    }
}
