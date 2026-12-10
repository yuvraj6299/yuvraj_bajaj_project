
package com.shopease.user;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository repo;

    private final BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder();

    @Value("${shopease.admin-registration-code}")
    private String adminRegistrationCode;

    private static final String SECRET =
            "ShopEase-Local-Development-Secret-Key-Change-Before-Deploy-2026";

    public UserController(UserRepository r) {
        repo = r;
    }

    // Registration request
    public record RegisterRequest(

            @NotBlank
            String name,

            @Email
            @NotBlank
            String email,

            @NotBlank
            @Size(min = 8)
            String password,

            @NotBlank
            String role,

            String adminCode

    ) {}

    // Login request
    public record LoginRequest(

            @Email
            @NotBlank
            String email,

            @NotBlank
            String password

    ) {}

    // User response
    public record UserView(
            Long id,
            String name,
            String email,
            String role
    ) {}

    // Login response
    public record AuthResponse(
            String token,
            UserView user
    ) {}

    // REGISTER API
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest r) {

        String email = r.email().trim().toLowerCase(Locale.ROOT);

        String role = r.role().trim().toUpperCase(Locale.ROOT);

        // Check duplicate email
        if (repo.findByEmail(email).isPresent()) {

            return ResponseEntity.status(409)
                    .body(Map.of(
                            "message",
                            "Email already registered"
                    ));
        }

        // Only CUSTOMER and ADMIN are allowed
        if (!role.equals("CUSTOMER") &&
                !role.equals("ADMIN")) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Invalid registration role"
                    ));
        }

        // Admin authorization
        if (role.equals("ADMIN")) {

            if (r.adminCode() == null ||
                    !adminRegistrationCode.equals(r.adminCode())) {

                return ResponseEntity.status(403)
                        .body(Map.of(
                                "message",
                                "Invalid admin registration code"
                        ));
            }
        }

        // Create user
        User u = new User();

        u.setName(r.name().trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(r.password()));
        u.setRole(role);

        repo.save(u);

        return ResponseEntity.status(201)
                .body(view(u));
    }

    // LOGIN API
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest r) {

        String email = r.email().trim().toLowerCase(Locale.ROOT);

        User u = repo.findByEmail(email).orElse(null);

        if (u == null ||
                !encoder.matches(r.password(), u.getPassword())) {

            return ResponseEntity.status(401)
                    .body(Map.of(
                            "message",
                            "Invalid email or password"
                    ));
        }

        String token = Jwts.builder()
                .subject(u.getId().toString())
                .claim("role", u.getRole())
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(
                        Instant.now().plusSeconds(86400)
                ))
                .signWith(Keys.hmacShaKeyFor(
                        SECRET.getBytes(StandardCharsets.UTF_8)
                ))
                .compact();

        return ResponseEntity.ok(
                new AuthResponse(token, view(u))
        );
    }

    // CURRENT USER API
    @GetMapping("/me")
    public ResponseEntity<?> me(
            @RequestHeader("X-User-Id") Long id) {

        return repo.findById(id)
                .<ResponseEntity<?>>map(
                        u -> ResponseEntity.ok(view(u))
                )
                .orElseGet(
                        () -> ResponseEntity.notFound().build()
                );
    }

    // Convert entity to response
    private UserView view(User u) {

        return new UserView(
                u.getId(),
                u.getName(),
                u.getEmail(),
                u.getRole()
        );

    }

}
