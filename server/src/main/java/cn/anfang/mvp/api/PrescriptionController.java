package cn.anfang.mvp.api;

import cn.anfang.mvp.api.ApiModels.*;
import cn.anfang.mvp.service.PrescriptionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class PrescriptionController {
  private final PrescriptionService service;
  public PrescriptionController(PrescriptionService service) { this.service = service; }

  @GetMapping("/patient/prescriptions") public List<PrescriptionResponse> patientList() { return service.patientList("PAT-001"); }
  @GetMapping("/patient/prescriptions/{id}") public PrescriptionResponse patientDetail(@PathVariable Long id) { return service.get(id); }
  @PostMapping("/patient/prescriptions/{id}/confirm-receipt") public PrescriptionResponse confirmReceipt(@PathVariable Long id, @RequestBody(required = false) ActionRequest body) { return service.act(id, body == null ? new ActionRequest("SIGN", null, null, null, null) : new ActionRequest("SIGN", body.comment(), body.version(), null, null), "张先生", "PATIENT"); }

  @GetMapping("/admin/prescriptions") public List<PrescriptionResponse> adminList(@RequestParam(required = false) String status, @RequestParam(required = false) String keyword) { return service.adminList(status, keyword); }
  @GetMapping("/admin/prescriptions/{id}") public PrescriptionResponse adminDetail(@PathVariable Long id) { return service.get(id); }
  @PostMapping("/admin/prescriptions/{id}/actions") public PrescriptionResponse action(@PathVariable Long id, @Valid @RequestBody ActionRequest request, @RequestHeader(value = "X-Operator", defaultValue = "系统管理员") String operator, @RequestHeader(value = "X-Role", defaultValue = "ADMIN") String role) { return service.act(id, request, operator, role); }
  @GetMapping("/admin/dashboard/summary") public DashboardResponse dashboard() { return service.dashboard(); }
}
