package com.validation.validate.userrepo;

import com.validation.validate.userentity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.Optional;

public interface UserRepo extends JpaRepository<UserEntity, Long > {
    UserEntity findByEmail(String email);
   Optional<UserEntity> findByVerificationOtp(String otp);

}