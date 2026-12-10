package com.shopease.product;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import jakarta.validation.Valid;
import java.util.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository repo;

    public ProductController(ProductRepository r) {
        repo = r;
    }

    @GetMapping
    public List<Product> all(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category) {

        if (category != null) {
            return repo.findByCategoryIgnoreCaseAndActiveTrue(category);
        }

        if (search != null) {
            return repo.findByNameContainingIgnoreCaseAndActiveTrue(search);
        }

        return repo.findByActiveTrue();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> one(@PathVariable Long id) {
        return repo.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Product> create(@Valid @RequestBody Product p) {
        return ResponseEntity.status(201).body(repo.save(p));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> update(
            @PathVariable Long id,
            @RequestBody Product p) {

        return repo.findById(id)
                .map(old -> {
                    old.setName(p.getName());
                    old.setDescription(p.getDescription());
                    old.setPrice(p.getPrice());
                    old.setStock(p.getStock());
                    old.setCategory(p.getCategory());
                    old.setImageUrl(p.getImageUrl());

                    return ResponseEntity.ok(repo.save(old));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return repo.findById(id)
                .map(p -> {
                    p.setActive(false);
                    repo.save(p);
                    return ResponseEntity.noContent().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
