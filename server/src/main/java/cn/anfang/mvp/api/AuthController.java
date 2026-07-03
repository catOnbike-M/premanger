package cn.anfang.mvp.api;

import cn.anfang.mvp.api.ApiModels.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class AuthController {
  @PostMapping("/auth/sms/login")
  public LoginResponse patientLogin(@RequestBody LoginRequest request) { return new LoginResponse("demo-patient-token", "PATIENT", "张先生"); }
  @PostMapping("/admin/auth/login")
  public LoginResponse adminLogin(@RequestBody LoginRequest request) { return new LoginResponse("demo-admin-token", "ADMIN", "系统管理员"); }
}
