package com.bank.api;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * يستبدل صفحة Whitelabel HTML برد JSON عند أي خطأ (مثل 404).
 * يمنع أيضاً ظهور رسالة "no explicit mapping for /error".
 */
@RestController
public class CustomErrorController implements ErrorController {

  @RequestMapping("/error")
  public ResponseEntity<ErrorResponse> handleError(HttpServletRequest request) {
    Object statusObj = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
    Object pathObj = request.getAttribute(RequestDispatcher.ERROR_REQUEST_URI);

    int status = statusObj instanceof Integer i ? i : 500;
    String path = pathObj != null ? String.valueOf(pathObj) : "";

    HttpStatus httpStatus = HttpStatus.resolve(status);
    if (httpStatus == null) {
      httpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    String message;
    if (status == HttpStatus.NOT_FOUND.value()) {
      message =
          "المسار غير معرّف في هذا الخادم. للـ REST استخدم بادئة /api/... "
              + "وللواجهة افتح التطبيق من Angular على المنفذ 4200.";
      if (!path.isEmpty()) {
        message += " الطلب: " + path;
      }
    } else {
      message = "خطأ في الخادم (رمز HTTP " + status + ").";
    }
    return ResponseEntity.status(httpStatus).body(new ErrorResponse(message));
  }
}
