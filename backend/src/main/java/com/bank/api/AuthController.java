package com.bank.api;

import com.bank.api.dto.AuthResponse;
import com.bank.api.dto.LoginRequest;
import com.bank.api.dto.RegisterRequest;
import com.bank.model.Customer;
import com.bank.service.BankService;
import com.bank.session.SessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final BankService bank;
  private final SessionService sessions;

  public AuthController(BankService bank, SessionService sessions) {
    this.bank = bank;
    this.sessions = sessions;
  }

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
    Customer c = bank.registerCustomer(req.fullName(), req.pin());
    String token = sessions.createToken(c.getId());
    return new AuthResponse(token, c.getId(), c.getFullName());
  }

  @PostMapping("/login")
  public AuthResponse login(@Valid @RequestBody LoginRequest req) {
    var opt = bank.findCustomerByName(req.fullName());
    if (opt.isEmpty() || !bank.verifyPin(opt.get(), req.pin())) {
      throw new IllegalArgumentException("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
    Customer c = opt.get();
    String token = sessions.createToken(c.getId());
    return new AuthResponse(token, c.getId(), c.getFullName());
  }

  @PostMapping("/logout")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
    if (authorization != null && authorization.startsWith("Bearer ")) {
      sessions.revoke(authorization.substring(7).trim());
    }
  }
}
