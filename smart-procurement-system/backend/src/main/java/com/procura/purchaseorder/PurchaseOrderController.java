package com.procura.purchaseorder;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/purchase-orders")
public class PurchaseOrderController {
    private final PurchaseOrderRepository repository;
    public PurchaseOrderController(PurchaseOrderRepository repository) { this.repository = repository; }

    @GetMapping
    public List<PurchaseOrder> all() { return repository.findAll(); }

    @GetMapping("/{id}")
    public PurchaseOrder get(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseOrder create(@Valid @RequestBody PurchaseOrder order) {
        if (order.getOrderNumber() == null || order.getOrderNumber().isBlank()) {
            order.setOrderNumber("PO-" + System.currentTimeMillis());
        } else {
            repository.findByOrderNumber(order.getOrderNumber()).ifPresent(existing -> {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Order number already exists");
            });
        }
        if (order.getOrderDate() == null) order.setOrderDate(LocalDate.now());
        if (order.getStatus() == null || order.getStatus().isBlank()) order.setStatus("Pending");
        return repository.save(order);
    }

    @PutMapping("/{id}")
    public PurchaseOrder update(@PathVariable Long id, @Valid @RequestBody PurchaseOrder input) {
        PurchaseOrder current = get(id);
        if (input.getOrderNumber() != null && !input.getOrderNumber().isBlank()) {
            repository.findByOrderNumber(input.getOrderNumber()).ifPresent(existing -> {
                if (!existing.getId().equals(id)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Order number already exists");
                }
            });
            current.setOrderNumber(input.getOrderNumber());
        }
        current.setSupplier(input.getSupplier());
        if (input.getOrderDate() != null) {
            current.setOrderDate(input.getOrderDate());
        }
        current.setAmount(input.getAmount());
        if (input.getStatus() != null && !input.getStatus().isBlank()) {
            current.setStatus(input.getStatus());
        }
        current.setItemCount(input.getItemCount());
        return repository.save(current);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { repository.delete(get(id)); }
}
