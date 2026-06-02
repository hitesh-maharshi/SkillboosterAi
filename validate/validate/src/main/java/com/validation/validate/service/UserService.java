package com.validation.validate.service;

import com.validation.validate.dto.UserDto;
import com.validation.validate.userentity.UserEntity;
import com.validation.validate.userrepo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
public class UserService {

    @Autowired
    private UserRepo userrepo;

    @Autowired
    private EmailService emailService;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserEntity addUser(UserDto newdto) {
        // Check if user already exists
        UserEntity existing = userrepo.findByEmail(newdto.getEmail());
        if (existing != null) {
            throw new RuntimeException("User with this email already exists");
        }

        UserEntity userentity = new UserEntity();
        userentity.setEmail(newdto.getEmail());
        userentity.setPassword(passwordEncoder.encode(newdto.getPassword()));
        userentity.setEnabled(false);
        userentity.setRole("ROLE_USER");

        String otp = Otputil.generateOtp();
        userentity.setVerificationOtp(otp);
        userrepo.save(userentity);
        return userentity;
    }

    public void sendEmail(UserEntity user) {
        emailService.sendEmail(
                user.getEmail(),
                "Email Verification - SkillBoosterAI",
                "Your verification OTP is: " + user.getVerificationOtp()
                        + "\n\nPlease enter this OTP to verify your account."
        );
    }

}
