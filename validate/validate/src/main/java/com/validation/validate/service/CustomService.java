package com.validation.validate.service;

import com.validation.validate.userentity.UserEntity;
import com.validation.validate.userrepo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

import java.util.Collections;

@Component
public class CustomService implements UserDetailsService {

    @Autowired
    private UserRepo userrepo;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UserEntity userentity = userrepo.findByEmail(email);

        if (userentity == null) {
            throw new UsernameNotFoundException("User not found with email: " + email);
        }

        // Block login for unverified accounts
        if (!userentity.isEnabled()) {
            throw new UsernameNotFoundException("Account not verified. Please verify your email first.");
        }

        return User.builder()
                .username(userentity.getEmail())
                .password(userentity.getPassword())
                .authorities(Collections.singletonList(new SimpleGrantedAuthority(userentity.getRole())))
                .build();
    }

}
