package com.procura.purchaseorder;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;

@Entity
@Table(name = "purchase_orders")
public class PurchaseOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String orderNumber;
    @NotBlank @Column(nullable = false)
    private String supplier;
    private LocalDate orderDate;
    @PositiveOrZero
    private double amount;
    @Column(nullable = false)
    private String status = "Pending";
    private int itemCount;

    public PurchaseOrder() {}
    public PurchaseOrder(String orderNumber, String supplier, LocalDate orderDate, double amount, String status, int itemCount) {
        this.orderNumber = orderNumber; this.supplier = supplier; this.orderDate = orderDate;
        this.amount = amount; this.status = status; this.itemCount = itemCount;
    }
    public Long getId() { return id; }
    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }
    public String getSupplier() { return supplier; }
    public void setSupplier(String supplier) { this.supplier = supplier; }
    public LocalDate getOrderDate() { return orderDate; }
    public void setOrderDate(LocalDate orderDate) { this.orderDate = orderDate; }
    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getItemCount() { return itemCount; }
    public void setItemCount(int itemCount) { this.itemCount = itemCount; }
}
