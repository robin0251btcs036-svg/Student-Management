package com.sms.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

import java.util.Properties;
import java.io.InputStream;
import java.io.IOException;

public class DBConnection {

    // Method to establish database connection
    public static Connection getConnection() throws SQLException {

        Properties properties = new Properties();

        // Read database configuration file
        try (InputStream input = DBConnection.class
                .getClassLoader()
                .getResourceAsStream("db.properties")) {

            if (input == null) {
                throw new SQLException("db.properties file not found!");
            }

            properties.load(input);

        } catch (IOException e) {
            throw new SQLException("Unable to read database configuration.", e);
        }

        // Get database details from properties file
        String url = properties.getProperty("db.url");
        String username = properties.getProperty("db.username");
        String password = properties.getProperty("db.password");

        if (url == null || username == null || password == null) {
            throw new SQLException("Database configuration is incomplete!");
        }

        // Establish the database connection
        // Load MySQL JDBC Driver
try {
    Class.forName("com.mysql.cj.jdbc.Driver");
} catch (ClassNotFoundException e) {
    throw new SQLException("MySQL JDBC Driver not found!", e);
}

// Establish database connection
return DriverManager.getConnection(url, username, password);
    }
}
