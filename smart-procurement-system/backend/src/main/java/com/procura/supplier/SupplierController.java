package com.procura.supplier;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {
    private final SupplierRepository repository;
    public SupplierController(SupplierRepository repository) { this.repository = repository; }

    @GetMapping
    public List<Supplier> all() { return repository.findAll(); }

    @GetMapping("/{id}")
    public Supplier get(@PathVariable Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supplier not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Supplier create(@Valid @RequestBody Supplier supplier) {
        if (supplier.getStatus() == null || supplier.getStatus().isBlank()) {
            supplier.setStatus("Active");
        }
        return repository.save(supplier);
    }

    @PutMapping("/{id}")
    public Supplier update(@PathVariable Long id, @Valid @RequestBody Supplier input) {
        Supplier s = get(id);
        s.setName(input.getName());
        s.setContactPerson(input.getContactPerson());
        s.setEmail(input.getEmail());
        s.setPhone(input.getPhone());
        s.setCategory(input.getCategory());
        if (input.getStatus() != null && !input.getStatus().isBlank()) {
            s.setStatus(input.getStatus());
        }
        return repository.save(s);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { repository.delete(get(id)); }
}
