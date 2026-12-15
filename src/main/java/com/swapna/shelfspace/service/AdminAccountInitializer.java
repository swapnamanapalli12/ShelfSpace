
package com.swapna.shelfspace.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.swapna.shelfspace.entity.UserAccount;
import com.swapna.shelfspace.repository.UserAccountRepository;

@Component
public class AdminAccountInitializer implements CommandLineRunner {

    private final UserAccountRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    public AdminAccountInitializer(
            UserAccountRepository repository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (adminEmail == null || adminEmail.isBlank()
                || adminPassword == null || adminPassword.isBlank()) {

            System.out.println(
                "Admin account not initialized. Configure admin credentials."
            );
            return;
        }

        String email = adminEmail.trim().toLowerCase();

        if (repository.existsByEmail(email)) {
            System.out.println("Admin account already exists.");
            return;
        }

        UserAccount admin = new UserAccount();

        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole("ADMIN");

        repository.save(admin);

        System.out.println("Admin account initialized successfully.");
    }
}

