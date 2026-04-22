package com.bank.api;

public class UnauthorizedException extends RuntimeException {

  public UnauthorizedException() {
    super("غير مصرح - مطلوب تسجيل الدخول");
  }
}
