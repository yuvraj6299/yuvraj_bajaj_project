
package com.shopease.gateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;

import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

@Component
public class JwtGatewayFilter implements GlobalFilter, Ordered {

    private static final String SECRET =
            "ShopEase-Local-Development-Secret-Key-Change-Before-Deploy-2026";

    private final SecretKey key =
            Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));

    @Override
    public Mono<Void> filter(ServerWebExchange ex, GatewayFilterChain chain) {

        String path = ex.getRequest().getURI().getPath();

        // Public endpoints
        boolean authPublic =
                path.equals("/api/users/login")
                || path.equals("/api/users/register");

        // Product GET requests are public
        boolean catalogRead =
                path.startsWith("/api/products")
                && ex.getRequest().getMethod() == HttpMethod.GET;

        // Allow public requests and OPTIONS requests
        if (authPublic || catalogRead
                || ex.getRequest().getMethod() == HttpMethod.OPTIONS) {
            return chain.filter(ex);
        }

        // Get JWT token from Authorization header
        String auth = ex.getRequest()
                .getHeaders()
                .getFirst("Authorization");

        if (auth == null || !auth.startsWith("Bearer ")) {
            ex.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return ex.getResponse().setComplete();
        }

        try {
            // Validate JWT token
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(auth.substring(7))
                    .getPayload();

            String role = String.valueOf(claims.get("role"));

            // Only ADMIN can modify products
            boolean productWrite =
                    path.startsWith("/api/products")
                    && ex.getRequest().getMethod() != HttpMethod.GET;

            if (productWrite && !"ADMIN".equals(role)) {
                ex.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
                return ex.getResponse().setComplete();
            }

            // Forward user information to downstream services
            var request = ex.getRequest()
                    .mutate()
                    .header("X-User-Id", claims.getSubject())
                    .header("X-User-Role", role)
                    .build();

            return chain.filter(ex.mutate().request(request).build());

        } catch (Exception e) {
            ex.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
            return ex.getResponse().setComplete();
        }
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
