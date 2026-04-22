package com.bank.api;

import com.bank.session.SessionService;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class AuthSupport {

  private final SessionService sessions;

  public AuthSupport(SessionService sessions) {
    this.sessions = sessions;
  }

  /** Expects header {@code Authorization: Bearer <token>}. */
  public String requireCustomerId(String authorizationHeader) {
    if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException();
    }
    String token = authorizationHeader.substring(7).trim();
    Optional<String> id = sessions.resolveCustomerId(token);
    if (id.isEmpty()) {
      throw new UnauthorizedException();
    }
    return id.get();
  }
}
