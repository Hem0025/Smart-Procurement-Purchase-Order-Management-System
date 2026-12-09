package com.procura.config;

import com.procura.user.AppUser;
import com.procura.user.AppUserRepository;
import com.procura.user.Role;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
public class DataInitializer {
    private record SeedUser(String name, String email, String password, Role role) {}

    @Bean
    CommandLineRunner seedDefaultUsers(AppUserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            List<SeedUser> seeds = List.of(
                new SeedUser("Admin User", "admin@procura.example", "Admin@123", Role.ADMIN),
                new SeedUser("Operations Manager", "manager@procura.example", "Manager@123", Role.MANAGER),
                new SeedUser("Procurement Officer", "buyer@procura.example", "Buyer@123", Role.PROCUREMENT_OFFICER),
                new SeedUser("Finance Reviewer", "finance@procura.example", "Finance@123", Role.FINANCE_REVIEWER),
                new SeedUser("Department Requester", "requester@procura.example", "User@123", Role.REQUESTER)
            );

            for (SeedUser seed : seeds) {
                userRepository.findByEmail(seed.email()).ifPresentOrElse(existing -> {
                    boolean changed = false;
                    if (existing.getPasswordHash() == null || existing.getPasswordHash().isBlank()) {
                        existing.setPasswordHash(passwordEncoder.encode(seed.password()));
                        changed = true;
                    }
                    String normalizedRole = Role.from(existing.getRole()).name();
                    if (!normalizedRole.equals(existing.getRole())) {
                        existing.setRole(normalizedRole);
                        changed = true;
                    }
                    if (changed) {
                        userRepository.save(existing);
                    }
                }, () -> {
                    AppUser user = new AppUser();
                    user.setName(seed.name());
                    user.setEmail(seed.email());
                    user.setPasswordHash(passwordEncoder.encode(seed.password()));
                    user.setRole(seed.role().name());
                    user.setStatus("Active");
                    userRepository.save(user);
                });
            }
        };
    }
}
