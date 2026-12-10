package com.shopease.cart;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartRepository repo;

    public CartController(CartRepository r) {
        repo = r;
    }

    // DTO for adding items
    public record AddItem(
            Long productId,
            String productName,
            BigDecimal unitPrice,
            Integer quantity
    ) {}

    // Get cart items
    @GetMapping
    public Map<String, Object> get(
            @RequestHeader("X-User-Id") Long uid) {

        var items = repo.findByUserId(uid);

        BigDecimal total = items.stream()
                .map(i -> i.getUnitPrice()
                        .multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
                "items", items,
                "total", total
        );
    }

    // Add item to cart
    @PostMapping("/items")
    public ResponseEntity<?> add(
            @RequestHeader("X-User-Id") Long uid,
            @RequestBody AddItem a) {

        if (a.quantity() == null || a.quantity() < 1
                || a.unitPrice() == null
                || a.unitPrice().signum() < 0) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid item quantity or price"));
        }

        var i = repo.findByUserIdAndProductId(uid, a.productId())
                .orElseGet(CartItem::new);

        i.setUserId(uid);
        i.setProductId(a.productId());
        i.setProductName(a.productName());
        i.setUnitPrice(a.unitPrice());

        i.setQuantity(
                (i.getQuantity() == null ? 0 : i.getQuantity())
                        + a.quantity()
        );

        return ResponseEntity.ok(repo.save(i));
    }

    // Update cart item quantity
    @PutMapping("/items/{pid}")
    public ResponseEntity<?> update(
            @RequestHeader("X-User-Id") Long uid,
            @PathVariable Long pid,
            @RequestBody Map<String, Integer> b) {

        return repo.findByUserIdAndProductId(uid, pid)
                .map(i -> {

                    int q = b.getOrDefault("quantity", 1);

                    if (q < 1) {
                        return ResponseEntity.badRequest()
                                .body(Map.of("message", "Quantity must be positive"));
                    }

                    i.setQuantity(q);

                    return ResponseEntity.ok(repo.save(i));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Remove one item from cart
    @DeleteMapping("/items/{pid}")
    @Transactional
    public ResponseEntity<?> remove(
            @RequestHeader("X-User-Id") Long uid,
            @PathVariable Long pid) {

        repo.deleteByUserIdAndProductId(uid, pid);

        return ResponseEntity.noContent().build();
    }

    // Clear entire cart
    @DeleteMapping
    @Transactional
    public ResponseEntity<?> clear(
            @RequestHeader("X-User-Id") Long uid) {

        repo.deleteByUserId(uid);

        return ResponseEntity.noContent().build();
    }
}
