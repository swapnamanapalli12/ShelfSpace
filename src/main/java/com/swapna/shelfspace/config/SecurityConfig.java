

package com.swapna.shelfspace.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

import com.swapna.shelfspace.service.CustomUserDetailsService;

@Configuration
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;

    public SecurityConfig(CustomUserDetailsService userDetailsService) {
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider();

        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());

        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        CookieCsrfTokenRepository csrfRepository =
                CookieCsrfTokenRepository.withHttpOnlyFalse();

        csrfRepository.setCookiePath("/");

        CsrfTokenRequestAttributeHandler csrfHandler =
                new CsrfTokenRequestAttributeHandler();

        http

            // CSRF Protection
            .csrf(csrf -> csrf
                .csrfTokenRepository(csrfRepository)
                .csrfTokenRequestHandler(csrfHandler)
            )

            // Authentication Provider
            .authenticationProvider(authenticationProvider())

            // Session Management
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
            )

            // URL Authorization
            .authorizeHttpRequests(auth -> auth

                // Public Pages
                .requestMatchers(
                    "/",
                    "/index.html",
                    "/login.html",
                    "/register.html",
                    "/css/**",
                    "/js/**",
                    "/images/**"
                ).permitAll()

                // Public Authentication APIs
                .requestMatchers(
                    "/api/auth/register",
                    "/api/auth/login",
                    "/api/auth/csrf"
                ).permitAll()

                // Other Authentication APIs
                .requestMatchers("/api/auth/**")
                    .authenticated()

                // Public Book Viewing APIs
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/books",
                    "/api/books/**"
                ).permitAll()

                // Admin Only Book Operations
                .requestMatchers("/api/books/**")
                    .hasRole("ADMIN")

                // Admin Only Member Operations
                .requestMatchers("/api/members/**")
                    .hasRole("ADMIN")

                // Student and Admin Can Access Member's Loans API
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/loans/member/**"
                ).hasAnyRole("ADMIN", "STUDENT")

                // Admin Only Loan Operations
                .requestMatchers("/api/loans/**")
                    .hasRole("ADMIN")

                // Admin Only Pages
                .requestMatchers(
                    "/admin-dashboard.html",
                    "/members.html",
                    "/loans.html"
                ).hasRole("ADMIN")

                // Student Only Page
                .requestMatchers("/student-dashboard.html")
                    .hasRole("STUDENT")

                // All Other Requests Require Authentication
                .anyRequest().authenticated()
            );

        return http.build();
    }
}
