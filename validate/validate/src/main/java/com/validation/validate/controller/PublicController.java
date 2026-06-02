package com.validation.validate.controller;

import com.validation.validate.dto.OtpRequest;
import com.validation.validate.dto.UserDto;
import com.validation.validate.service.CustomService;
import com.validation.validate.service.UserService;
import com.validation.validate.service.VarificationService;
import com.validation.validate.userentity.UserEntity;
import com.validation.validate.userrepo.UserRepo;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Slf4j
@RequiredArgsConstructor
public class PublicController {

    private final CustomService userDetailsService;
    private final UserService userservice;
    private final UserRepo userepo;
    private final AuthenticationManager authenticationManager;
    private final VarificationService varificationService;
    private final SecurityContextRepository securityContextRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/signup")
    public ResponseEntity<String> signUp(@RequestBody UserDto newdto) {
        try {
            UserEntity result = userservice.addUser(newdto);
            userservice.sendEmail(result);
            return new ResponseEntity<>(
                    "Registration successful! Please check your email for the OTP to verify your account.",
                    HttpStatus.CREATED
            );
        } catch (RuntimeException e) {
            log.error("Signup failed: {}", e.getMessage());
            return new ResponseEntity<>(e.getMessage(), HttpStatus.CONFLICT);
        }
    }

    @PostMapping("/varifyEmail")
    public ResponseEntity<String> varify(@RequestBody OtpRequest request) {
        String result = varificationService.varification(request);
        if ("valid".equals(result)) {
            return new ResponseEntity<>("Email verified successfully! You can now log in.", HttpStatus.OK);
        }
        return new ResponseEntity<>("Invalid or expired OTP. Please try again.", HttpStatus.BAD_REQUEST);
    }

    /**
     * Stateful DAO login:
     * 1. Authenticate credentials via DaoAuthenticationProvider
     * 2. Store the Authentication in a new SecurityContext
     * 3. Persist the SecurityContext into the HttpSession
     *    (so all subsequent requests are recognised as authenticated)
     */
    @PostMapping("/login")
    public ResponseEntity<String> login(
            @RequestBody UserDto newdto,
            HttpServletRequest request,
            HttpServletResponse response
    ) {
        try {
            // Step 1: Authenticate using DaoAuthenticationProvider
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(newdto.getEmail(), newdto.getPassword())
            );

            // Step 2: Create a fresh SecurityContext and set authentication
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);

            // Step 3: Save SecurityContext to the HttpSession — this is what makes it STATEFUL
            securityContextRepository.saveContext(context, request, response);

            log.info("User logged in successfully: {}", newdto.getEmail());
            return new ResponseEntity<>("Login Successful", HttpStatus.OK);

        } catch (DisabledException e) {
            log.warn("Login attempt for unverified account: {}", newdto.getEmail());
            return new ResponseEntity<>(
                    "Account not verified. Please check your email for the OTP.",
                    HttpStatus.FORBIDDEN
            );
        } catch (BadCredentialsException e) {
            log.warn("Bad credentials for: {}", newdto.getEmail());
            return new ResponseEntity<>("Incorrect email or password.", HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            log.error("Login error for {}: {}", newdto.getEmail(), e.getMessage());
            return new ResponseEntity<>("Login failed. Please try again.", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return new ResponseEntity<>("Unauthorized", HttpStatus.UNAUTHORIZED);
        }

        String email;

        // Handle both normal session login and Google OAuth2 login
        if (authentication instanceof OAuth2AuthenticationToken oauth2Token) {
            OAuth2User oauth2User = oauth2Token.getPrincipal();
            email = oauth2User.getAttribute("email");
        } else {
            email = authentication.getName();
        }

        if (email == null) {
            return new ResponseEntity<>("Could not resolve user email", HttpStatus.INTERNAL_SERVER_ERROR);
        }

        UserEntity user = userepo.findByEmail(email);
        if (user == null) {
            return new ResponseEntity<>("User not found", HttpStatus.NOT_FOUND);
        }

        return new ResponseEntity<>(user, HttpStatus.OK);
    }

    @GetMapping("/admin/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userepo.findAll());
    }

    @DeleteMapping("/admin/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        if (!userepo.existsById(id)) {
            return new ResponseEntity<>("User not found", HttpStatus.NOT_FOUND);
        }
        userepo.deleteById(id);
        return ResponseEntity.ok("User deleted successfully");
    }

    @PutMapping("/admin/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserEntity updatedUser) {
        return userepo.findById(id).map(user -> {
            user.setEmail(updatedUser.getEmail());
            user.setEnabled(updatedUser.isEnabled());
            user.setRole(updatedUser.getRole());
            if (updatedUser.getPassword() != null && !updatedUser.getPassword().isEmpty()) {
                user.setPassword(passwordEncoder.encode(updatedUser.getPassword()));
            }
            userepo.save(user);
            return ResponseEntity.ok(user);
        }).orElse(ResponseEntity.notFound().build());
    }
}
