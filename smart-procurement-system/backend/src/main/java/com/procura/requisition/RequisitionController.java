package com.procura.requisition;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/requisitions")
public class RequisitionController {
    private static final Set<String> APPROVER_ROLES = Set.of("ROLE_ADMIN", "ROLE_MANAGER", "ROLE_FINANCE_REVIEWER");
    private final RequisitionRepository repository;

    public RequisitionController(RequisitionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Requisition> all() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Requisition get(@PathVariable Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Requisition not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Requisition create(@Valid @RequestBody Requisition req, Authentication authentication) {
        if (req.getReqNumber() == null || req.getReqNumber().isBlank()) {
            req.setReqNumber("REQ-" + System.currentTimeMillis());
        } else {
            repository.findByReqNumber(req.getReqNumber()).ifPresent(existing -> {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Requisition number already exists");
            });
        }
        if (req.getRequestedDate() == null) {
            req.setRequestedDate(LocalDate.now());
        }
        if (req.getStatus() == null || req.getStatus().isBlank()) {
            req.setStatus("Pending");
        } else if (!"Pending".equalsIgnoreCase(req.getStatus()) && !canApprove(authentication)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only managers, finance reviewers, or administrators can approve or reject requisitions");
        }
        return repository.save(req);
    }

    @PutMapping("/{id}")
    public Requisition update(@PathVariable Long id, @Valid @RequestBody Requisition input, Authentication authentication) {
        Requisition current = get(id);
        if (input.getReqNumber() != null && !input.getReqNumber().isBlank()) {
            repository.findByReqNumber(input.getReqNumber()).ifPresent(existing -> {
                if (!existing.getId().equals(id)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Requisition number already exists");
                }
            });
            current.setReqNumber(input.getReqNumber());
        }
        current.setTitle(input.getTitle());
        current.setRequester(input.getRequester());
        current.setAmount(input.getAmount());
        if (input.getStatus() != null && !input.getStatus().isBlank()) {
            boolean statusChanged = !input.getStatus().equalsIgnoreCase(current.getStatus());
            if (statusChanged && !"Pending".equalsIgnoreCase(input.getStatus()) && !canApprove(authentication)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only managers, finance reviewers, or administrators can approve or reject requisitions");
            }
            current.setStatus(input.getStatus());
        }
        if (input.getRequestedDate() != null) {
            current.setRequestedDate(input.getRequestedDate());
        }
        return repository.save(current);
    }

    private boolean canApprove(Authentication authentication) {
        if (authentication == null) return false;
        return authentication.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .anyMatch(APPROVER_ROLES::contains);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        repository.delete(get(id));
    }
}
