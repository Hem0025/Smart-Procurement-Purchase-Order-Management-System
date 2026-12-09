package com.procura.user;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final AppUserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserController(AppUserRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public List<AppUser> all() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public AppUser get(@PathVariable Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AppUser create(@Valid @RequestBody AppUser user) {
        String email = user.getEmail().trim().toLowerCase();
        user.setEmail(email);
        repository.findByEmail(email).ifPresent(existing -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        });
        if (user.getPasswordHash() != null && !user.getPasswordHash().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
        } else {
            user.setPasswordHash(passwordEncoder.encode("Procura@123"));
        }
        user.setRole(Role.from(user.getRole()).name());
        if (user.getStatus() == null || user.getStatus().isBlank()) {
            user.setStatus("Active");
        }
        return repository.save(user);
    }

    @PutMapping("/{id}")
    public AppUser update(@PathVariable Long id, @Valid @RequestBody AppUser input) {
        AppUser current = get(id);
        String email = input.getEmail().trim().toLowerCase();
        repository.findByEmail(email).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
            }
        });
        current.setName(input.getName().trim());
        current.setEmail(email);
        current.setRole(Role.from(input.getRole()).name());
        if (input.getPasswordHash() != null && !input.getPasswordHash().isBlank()) {
            current.setPasswordHash(passwordEncoder.encode(input.getPasswordHash()));
        }
        if (input.getStatus() != null && !input.getStatus().isBlank()) {
            current.setStatus(input.getStatus());
        }
        return repository.save(current);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        repository.delete(get(id));
    }
}
