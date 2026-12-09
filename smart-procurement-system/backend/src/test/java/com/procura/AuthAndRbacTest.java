package com.procura;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.procura.auth.AuthController;
import com.procura.auth.JwtService;
import com.procura.config.SecurityConfig;
import com.procura.purchaseorder.PurchaseOrder;
import com.procura.purchaseorder.PurchaseOrderController;
import com.procura.purchaseorder.PurchaseOrderRepository;
import com.procura.requisition.Requisition;
import com.procura.requisition.RequisitionController;
import com.procura.requisition.RequisitionRepository;
import com.procura.supplier.SupplierRepository;
import com.procura.user.AppUser;
import com.procura.user.AppUserRepository;
import com.procura.user.UserController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest({
    AuthController.class,
    PurchaseOrderController.class,
    RequisitionController.class,
    UserController.class
})
@Import({SecurityConfig.class, JwtService.class})
class AuthAndRbacTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private AppUserRepository userRepository;

    @MockitoBean
    private PurchaseOrderRepository orderRepository;

    @MockitoBean
    private RequisitionRepository requisitionRepository;

    @MockitoBean
    private SupplierRepository supplierRepository;

    private String tokenFor(String role) {
        AppUser user = new AppUser();
        ReflectionTestUtils.setField(user, "id", 50L);
        user.setName("User " + role);
        user.setEmail(role.toLowerCase() + "@procura.example");
        user.setRole(role);
        return "Bearer " + jwtService.generateToken(user);
    }

    @Test
    void rolesEndpointIsPublicAndReturnsFiveRoles() throws Exception {
        mockMvc.perform(get("/api/auth/roles"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(5)))
            .andExpect(jsonPath("$[0].code").value("ADMIN"));
    }

    @Test
    void signupLoginAndMeFlow() throws Exception {
        when(userRepository.findByEmail("newuser@procura.example")).thenReturn(Optional.empty());
        when(userRepository.save(any(AppUser.class))).thenAnswer(inv -> {
            AppUser u = inv.getArgument(0);
            ReflectionTestUtils.setField(u, "id", 77L);
            return u;
        });

        String signupBody = objectMapper.writeValueAsString(Map.of(
            "name", "New Buyer",
            "email", "newuser@procura.example",
            "password", "Secret123",
            "role", "PROCUREMENT_OFFICER"
        ));

        mockMvc.perform(post("/api/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content(signupBody))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("PROCUREMENT_OFFICER"))
            .andExpect(jsonPath("$.user.roleLabel").value("Procurement Officer"));

        AppUser stored = new AppUser();
        ReflectionTestUtils.setField(stored, "id", 77L);
        stored.setName("New Buyer");
        stored.setEmail("newuser@procura.example");
        stored.setPasswordHash(passwordEncoder.encode("Secret123"));
        stored.setRole("PROCUREMENT_OFFICER");
        stored.setStatus("Active");
        when(userRepository.findByEmail("newuser@procura.example")).thenReturn(Optional.of(stored));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"newuser@procura.example\",\"password\":\"Secret123\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.email").value("newuser@procura.example"));

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"newuser@procura.example\",\"password\":\"WrongPass\"}"))
            .andExpect(status().isUnauthorized());

        String bearer = "Bearer " + jwtService.generateToken(stored);
        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.role").value("PROCUREMENT_OFFICER"));
    }

    @Test
    void roleBasedAccessControlEnforced() throws Exception {
        mockMvc.perform(get("/api/purchase-orders"))
            .andExpect(status().isUnauthorized());

        when(orderRepository.findAll()).thenReturn(List.of());
        when(orderRepository.save(any(PurchaseOrder.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepository.findAll()).thenReturn(List.of());

        PurchaseOrder po = new PurchaseOrder("PO-10", "Apex", LocalDate.of(2026, 11, 22), 1000, "Pending", 1);
        String poJson = objectMapper.writeValueAsString(po);

        // Requester can read orders, cannot create PO or view users
        String requesterToken = tokenFor("REQUESTER");
        mockMvc.perform(get("/api/purchase-orders").header("Authorization", requesterToken))
            .andExpect(status().isOk());
        mockMvc.perform(post("/api/purchase-orders")
                .header("Authorization", requesterToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(poJson))
            .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/users").header("Authorization", requesterToken))
            .andExpect(status().isForbidden());

        // Procurement Officer can create PO, cannot delete PO
        String buyerToken = tokenFor("PROCUREMENT_OFFICER");
        mockMvc.perform(post("/api/purchase-orders")
                .header("Authorization", buyerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(poJson))
            .andExpect(status().isCreated());
        mockMvc.perform(delete("/api/purchase-orders/1").header("Authorization", buyerToken))
            .andExpect(status().isForbidden());

        // Requisition approval restricted to ADMIN, MANAGER, FINANCE_REVIEWER
        Requisition req = new Requisition();
        ReflectionTestUtils.setField(req, "id", 5L);
        req.setReqNumber("REQ-5");
        req.setTitle("Laptops");
        req.setRequester("IT");
        req.setAmount(50000);
        req.setStatus("Pending");
        when(requisitionRepository.findById(5L)).thenReturn(Optional.of(req));
        when(requisitionRepository.findByReqNumber("REQ-5")).thenReturn(Optional.of(req));
        when(requisitionRepository.save(any(Requisition.class))).thenAnswer(inv -> inv.getArgument(0));

        String approveJson = "{\"reqNumber\":\"REQ-5\",\"title\":\"Laptops\",\"requester\":\"IT\",\"amount\":50000,\"status\":\"Approved\"}";
        mockMvc.perform(put("/api/requisitions/5")
                .header("Authorization", requesterToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(approveJson))
            .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/requisitions/5")
                .header("Authorization", tokenFor("FINANCE_REVIEWER"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(approveJson))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("Approved"));

        // Manager can view users, cannot create/delete users (ADMIN only)
        mockMvc.perform(get("/api/users").header("Authorization", tokenFor("MANAGER")))
            .andExpect(status().isOk());
        mockMvc.perform(delete("/api/users/1").header("Authorization", tokenFor("MANAGER")))
            .andExpect(status().isForbidden());
    }
}
