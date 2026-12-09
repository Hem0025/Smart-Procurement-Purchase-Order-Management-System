package com.procura;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.procura.auth.JwtService;
import com.procura.config.SecurityConfig;
import com.procura.purchaseorder.PurchaseOrder;
import com.procura.purchaseorder.PurchaseOrderController;
import com.procura.purchaseorder.PurchaseOrderRepository;
import com.procura.requisition.Requisition;
import com.procura.requisition.RequisitionController;
import com.procura.requisition.RequisitionRepository;
import com.procura.supplier.Supplier;
import com.procura.supplier.SupplierController;
import com.procura.supplier.SupplierRepository;
import com.procura.user.AppUser;
import com.procura.user.AppUserRepository;
import com.procura.user.UserController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest({
    PurchaseOrderController.class,
    SupplierController.class,
    RequisitionController.class,
    UserController.class
})
@Import({SecurityConfig.class, JwtService.class})
class CrudControllersTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private PurchaseOrderRepository orderRepository;

    @MockitoBean
    private SupplierRepository supplierRepository;

    @MockitoBean
    private RequisitionRepository requisitionRepository;

    @MockitoBean
    private AppUserRepository userRepository;

    private String bearerForRole(String role) {
        AppUser actor = new AppUser();
        ReflectionTestUtils.setField(actor, "id", 100L);
        actor.setName("Test " + role);
        actor.setEmail(role.toLowerCase() + "@procura.example");
        actor.setRole(role);
        return "Bearer " + jwtService.generateToken(actor);
    }

    @Test
    void purchaseOrderCrudLifecycle() throws Exception {
        String adminAuth = bearerForRole("ADMIN");
        PurchaseOrder order = new PurchaseOrder("PO-2026-0001", "Apex Supplies", LocalDate.of(2026, 11, 22), 50000, "Pending", 5);
        ReflectionTestUtils.setField(order, "id", 1L);

        when(orderRepository.findAll()).thenReturn(List.of(order));
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.findByOrderNumber("PO-2026-0001")).thenReturn(Optional.empty());
        when(orderRepository.save(any(PurchaseOrder.class))).thenAnswer(inv -> {
            PurchaseOrder saved = inv.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 1L);
            return saved;
        });

        mockMvc.perform(get("/api/purchase-orders").header("Authorization", adminAuth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].orderNumber").value("PO-2026-0001"));

        mockMvc.perform(get("/api/purchase-orders/1").header("Authorization", adminAuth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.supplier").value("Apex Supplies"));

        mockMvc.perform(post("/api/purchase-orders")
                .header("Authorization", adminAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(order)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.id").value(1));

        order.setStatus("Approved");
        when(orderRepository.findByOrderNumber("PO-2026-0001")).thenReturn(Optional.of(order));

        mockMvc.perform(put("/api/purchase-orders/1")
                .header("Authorization", adminAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(order)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Approved"));

        mockMvc.perform(delete("/api/purchase-orders/1").header("Authorization", adminAuth))
            .andExpect(status().isNoContent());
        verify(orderRepository).delete(order);
    }

    @Test
    void supplierCrudLifecycleAndNotFound() throws Exception {
        String managerAuth = bearerForRole("MANAGER");
        Supplier supplier = new Supplier();
        ReflectionTestUtils.setField(supplier, "id", 10L);
        supplier.setName("Nova Office");
        supplier.setEmail("hello@nova.example");
        supplier.setStatus("Active");

        when(supplierRepository.findAll()).thenReturn(List.of(supplier));
        when(supplierRepository.findById(10L)).thenReturn(Optional.of(supplier));
        when(supplierRepository.findById(99L)).thenReturn(Optional.empty());
        when(supplierRepository.save(any(Supplier.class))).thenReturn(supplier);

        mockMvc.perform(get("/api/suppliers").header("Authorization", managerAuth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].name").value("Nova Office"));

        mockMvc.perform(get("/api/suppliers/10").header("Authorization", managerAuth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("hello@nova.example"));

        mockMvc.perform(get("/api/suppliers/99").header("Authorization", managerAuth))
            .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/suppliers")
                .header("Authorization", managerAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(supplier)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value("Nova Office"));

        supplier.setStatus("Review");
        mockMvc.perform(put("/api/suppliers/10")
                .header("Authorization", managerAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(supplier)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Review"));

        mockMvc.perform(delete("/api/suppliers/10").header("Authorization", managerAuth))
            .andExpect(status().isNoContent());
        verify(supplierRepository).delete(supplier);
    }

    @Test
    void requisitionCrudLifecycle() throws Exception {
        String managerAuth = bearerForRole("MANAGER");
        Requisition req = new Requisition();
        ReflectionTestUtils.setField(req, "id", 5L);
        req.setReqNumber("REQ-2026-0005");
        req.setTitle("Safety Kits");
        req.setRequester("Operations");
        req.setAmount(42000);
        req.setStatus("Pending");

        when(requisitionRepository.findAll()).thenReturn(List.of(req));
        when(requisitionRepository.findById(5L)).thenReturn(Optional.of(req));
        when(requisitionRepository.findByReqNumber("REQ-2026-0005")).thenReturn(Optional.empty());
        when(requisitionRepository.save(any(Requisition.class))).thenReturn(req);

        mockMvc.perform(get("/api/requisitions").header("Authorization", managerAuth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].title").value("Safety Kits"));

        mockMvc.perform(post("/api/requisitions")
                .header("Authorization", managerAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.reqNumber").value("REQ-2026-0005"));

        req.setStatus("Approved");
        when(requisitionRepository.findByReqNumber("REQ-2026-0005")).thenReturn(Optional.of(req));

        mockMvc.perform(put("/api/requisitions/5")
                .header("Authorization", managerAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Approved"));

        mockMvc.perform(delete("/api/requisitions/5").header("Authorization", managerAuth))
            .andExpect(status().isNoContent());
        verify(requisitionRepository).delete(req);
    }

    @Test
    void userCrudLifecycleAndDuplicateEmailConflict() throws Exception {
        String adminAuth = bearerForRole("ADMIN");
        AppUser user = new AppUser();
        ReflectionTestUtils.setField(user, "id", 3L);
        user.setName("Buyer");
        user.setEmail("buyer@procura.example");
        user.setRole("PROCUREMENT_OFFICER");
        user.setStatus("Active");

        when(userRepository.findAll()).thenReturn(List.of(user));
        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(userRepository.findByEmail("buyer@procura.example")).thenReturn(Optional.empty());
        when(userRepository.save(any(AppUser.class))).thenReturn(user);

        mockMvc.perform(get("/api/users").header("Authorization", adminAuth))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].email").value("buyer@procura.example"));

        mockMvc.perform(post("/api/users")
                .header("Authorization", adminAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(user)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.name").value("Buyer"));

        when(userRepository.findByEmail("buyer@procura.example")).thenReturn(Optional.of(user));
        mockMvc.perform(post("/api/users")
                .header("Authorization", adminAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(user)))
            .andExpect(status().isConflict());

        user.setRole("MANAGER");
        mockMvc.perform(put("/api/users/3")
                .header("Authorization", adminAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(user)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.role").value("MANAGER"));

        mockMvc.perform(delete("/api/users/3").header("Authorization", adminAuth))
            .andExpect(status().isNoContent());
        verify(userRepository).delete(user);
    }
}
