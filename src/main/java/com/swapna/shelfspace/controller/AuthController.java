
package com.swapna.shelfspace.controller;

import java.util.HashMap;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import com.swapna.shelfspace.dto.LoginRequest;
import com.swapna.shelfspace.dto.RegisterRequest;
import com.swapna.shelfspace.entity.UserAccount;
import com.swapna.shelfspace.repository.UserAccountRepository;
import com.swapna.shelfspace.service.AuthService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final UserAccountRepository userRepository;

    public AuthController(
            AuthService authService,
            AuthenticationManager authenticationManager,
            UserAccountRepository userRepository) {

        this.authService = authService;
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
    }

    // CSRF TOKEN
    @GetMapping("/csrf")
    public ResponseEntity<Map<String, String>> getCsrfToken(
            CsrfToken csrfToken) {

        Map<String, String> response = new HashMap<>();

        response.put("token", csrfToken.getToken());

        return ResponseEntity.ok(response);
    }

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request) {

        try {

            authService.register(request);

            Map<String, Object> response = new HashMap<>();

            response.put("message", "Registration successful");

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException ex) {

            Map<String, Object> response = new HashMap<>();

            response.put("message", ex.getMessage());

            return ResponseEntity.badRequest().body(response);
        }
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest) {

        try {

            String email = request.getEmail().trim().toLowerCase();

            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    email,
                                    request.getPassword()
                            )
                    );

            // Protect against session fixation
            HttpSession existingSession = httpRequest.getSession(false);

            if (existingSession != null) {
                httpRequest.changeSessionId();
            }

            // Create security context
            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);

            SecurityContextHolder.setContext(context);

            // Save security context in session
            HttpSession session = httpRequest.getSession(true);

            session.setAttribute(
                    HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
                    context
            );

            UserAccount account = userRepository.findByEmail(email)
                    .orElseThrow();

            Map<String, Object> response = new HashMap<>();

            response.put("message", "Login successful");
            response.put("email", account.getEmail());
            response.put("role", account.getRole());

            response.put(
                    "memberId",
                    account.getMember() == null
                            ? null
                            : account.getMember().getId()
            );

            return ResponseEntity.ok(response);

        } catch (AuthenticationException ex) {

            SecurityContextHolder.clearContext();

            Map<String, Object> response = new HashMap<>();

            response.put("message", "Invalid email or password");

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(response);
        }
    }

    // CURRENT LOGGED-IN USER
    @GetMapping("/me")
    public ResponseEntity<?> currentUser(
            Authentication authentication) {

        if (authentication == null) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        UserAccount account = userRepository
                .findByEmail(authentication.getName())
                .orElse(null);

        if (account == null) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        Map<String, Object> response = new HashMap<>();

        response.put("email", account.getEmail());
        response.put("role", account.getRole());

        response.put(
                "memberId",
                account.getMember() == null
                        ? null
                        : account.getMember().getId()
        );

        return ResponseEntity.ok(response);
    }

    // LOGOUT
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpServletRequest request) {

        SecurityContextHolder.clearContext();

        HttpSession session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        Map<String, Object> response = new HashMap<>();

        response.put("message", "Logout successful");

        return ResponseEntity.ok(response);
    }
}
