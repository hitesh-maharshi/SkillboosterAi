package com.validation.validate.websconfigure;

import com.validation.validate.userentity.UserEntity;
import com.validation.validate.userrepo.UserRepo;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class OAuthAuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepo userRepo;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication)
            throws IOException, ServletException {

        OAuth2AuthenticationToken token = (OAuth2AuthenticationToken) authentication;
        OAuth2User oauth2User = token.getPrincipal();

        String email = oauth2User.getAttribute("email");

        if (email == null) {
            log.error("Google OAuth2 did not return an email address");
            response.sendRedirect("http://localhost:5173/login?error=no_email");
            return;
        }

        log.info("Google Login Success for email: {}", email);

        UserEntity user = userRepo.findByEmail(email);

        if (user == null) {
            // Register new OAuth2 user automatically
            user = new UserEntity();
            user.setEmail(email);
            // Use a secure random password — OAuth2 users never log in with a password
            user.setPassword(UUID.randomUUID().toString());
            user.setEnabled(true);  // OAuth2 users are pre-verified by Google
            user.setRole("ROLE_USER");
            user.setVerificationOtp(null);
            userRepo.save(user);
            log.info("New user registered via Google OAuth: {}", email);
        } else if (!user.isEnabled()) {
            // Enable the account if it was created via normal signup but not yet verified
            user.setEnabled(true);
            userRepo.save(user);
        }

        // Redirect to frontend dashboard
        response.sendRedirect("http://localhost:5173/dashboard");
    }
}
