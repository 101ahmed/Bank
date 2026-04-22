package com.bank.api;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class HomeController {

  @GetMapping("/")
  public Map<String, Object> home() {
    Map<String, Object> m = new LinkedHashMap<>();
    m.put("service", "bank-api");
    m.put("message", "هذا خادم REST فقط — لا توجد صفحة ويب هنا.");
    m.put("ui", "شغّل واجهة Angular: ng serve ثم افتح http://localhost:4200");
    m.put(
        "api",
        Map.of(
            "POST /api/auth/register", "body: { fullName, pin }",
            "POST /api/auth/login", "body: { fullName, pin }",
            "GET /api/accounts", "Authorization: Bearer <token>",
            "GET /api/transactions",
            "Authorization: Bearer <token>, ?limit=50 (بديل: GET /api/accounts/transactions)",
            "POST /api/accounts", "Authorization: Bearer <token>, body: { initialDeposit }"));
    return m;
  }
}
