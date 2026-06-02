package com.validation.validate.service;

import com.validation.validate.dto.OtpRequest;
import com.validation.validate.userentity.UserEntity;
import com.validation.validate.userrepo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;


@Service
public class VarificationService {
    @Autowired
    private UserRepo userrepo;

    public String varification(OtpRequest request){
        UserEntity user = userrepo.findByVerificationOtp(request.getOtp()).orElse(null);

        if(user !=null){
            user.setEnabled(true);
            userrepo.save(user);
            return "valid";
        }
        return "invalid";
    }
}
