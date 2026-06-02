package com.validation.validate.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender javamail;

    public void sendEmail(String to, String subject, String text){
        SimpleMailMessage massage = new SimpleMailMessage();
        massage.setTo(to);
        massage.setSubject(subject);
        massage.setText(text);
        javamail.send(massage);
    }
}

