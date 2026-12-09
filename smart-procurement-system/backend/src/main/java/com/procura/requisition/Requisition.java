package com.procura.requisition;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;

@Entity
@Table(name = "requisitions")
public class Requisition {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String reqNumber;

    @NotBlank @Column(nullable = false)
    private String title;

    @NotBlank @Column(nullable = false)
    private String requester;

    @PositiveOrZero
    private double amount;

    @Column(nullable = false)
    private String status = "Pending";

    private LocalDate requestedDate;

    public Requisition() {}

    public Long getId() { return id; }
    public String getReqNumber() { return reqNumber; }
    public void setReqNumber(String reqNumber) { this.reqNumber = reqNumber; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getRequester() { return requester; }
    public void setRequester(String requester) { this.requester = requester; }
    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDate getRequestedDate() { return requestedDate; }
    public void setRequestedDate(LocalDate requestedDate) { this.requestedDate = requestedDate; }
}
