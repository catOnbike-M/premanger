package cn.anfang.mvp.service;

import cn.anfang.mvp.api.ApiModels.*;
import cn.anfang.mvp.domain.*;
import cn.anfang.mvp.repository.PrescriptionRepository;
import jakarta.transaction.Transactional;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class PrescriptionService {
  private final PrescriptionRepository repository;
  public PrescriptionService(PrescriptionRepository repository) { this.repository = repository; }

  public List<PrescriptionResponse> patientList(String patientCode) {
    return repository.findByPatientCodeOrderByPrescribedAtDesc(patientCode).stream().map(PrescriptionResponse::from).toList();
  }
  public List<PrescriptionResponse> adminList(String status, String keyword) {
    return repository.findAll(Sort.by(Sort.Direction.DESC, "updatedAt")).stream()
      .filter(p -> status == null || status.isBlank() || p.getStatus().name().equals(status))
      .filter(p -> keyword == null || keyword.isBlank() || p.getPrescriptionNo().contains(keyword) || p.getPatientName().contains(keyword))
      .map(PrescriptionResponse::from).toList();
  }
  public PrescriptionResponse get(Long id) { return PrescriptionResponse.from(require(id)); }

  @Transactional
  public PrescriptionResponse act(Long id, ActionRequest request, String operator, String role) {
    Prescription p = require(id);
    if (request.version() != null && !Objects.equals(request.version(), p.getVersion())) throw new ConflictException("处方已被其他人员更新，请刷新后重试");
    String action = request.action().toUpperCase(Locale.ROOT);
    PrescriptionStatus target = resolve(p.getStatus(), action);
    if ("SHIP".equals(action)) {
      if (request.carrierName() == null || request.carrierName().isBlank() || request.trackingNo() == null || request.trackingNo().isBlank()) throw new IllegalArgumentException("配送公司和物流单号不能为空");
      p.getDelivery().ship(request.carrierName(), request.trackingNo());
    }
    if ("SIGN".equals(action)) p.getDelivery().sign();
    String remark = request.comment() == null || request.comment().isBlank() ? defaultRemark(action) : request.comment();
    p.transition(target, action, operator, role, remark);
    if (target == PrescriptionStatus.SIGNED) p.transition(PrescriptionStatus.COMPLETED, "AUTO_COMPLETE", "系统", "SYSTEM", "患者已签收，处方流转完成");
    return PrescriptionResponse.from(repository.saveAndFlush(p));
  }

  public DashboardResponse dashboard() {
    List<Prescription> all = repository.findAll();
    return new DashboardResponse(all.size(), count(all, PrescriptionStatus.PENDING_REVIEW), count(all, PrescriptionStatus.DISPENSING), count(all, PrescriptionStatus.DELIVERING), count(all, PrescriptionStatus.COMPLETED), all.stream().filter(p -> Set.of(PrescriptionStatus.REVIEW_REJECTED, PrescriptionStatus.DISPENSING_FAILED, PrescriptionStatus.DELIVERY_FAILED).contains(p.getStatus())).count());
  }
  private long count(List<Prescription> all, PrescriptionStatus status) { return all.stream().filter(p -> p.getStatus() == status).count(); }
  private Prescription require(Long id) { return repository.findById(id).orElseThrow(() -> new NoSuchElementException("处方不存在")); }
  private PrescriptionStatus resolve(PrescriptionStatus current, String action) {
    Map<String, PrescriptionStatus> allowed = switch (current) {
      case PENDING_REVIEW -> Map.of("APPROVE", PrescriptionStatus.REVIEW_APPROVED, "REJECT", PrescriptionStatus.REVIEW_REJECTED);
      case REVIEW_APPROVED -> Map.of("START_DISPENSING", PrescriptionStatus.DISPENSING);
      case DISPENSING -> Map.of("COMPLETE_DISPENSING", PrescriptionStatus.READY_FOR_DELIVERY, "DISPENSING_FAIL", PrescriptionStatus.DISPENSING_FAILED);
      case READY_FOR_DELIVERY -> Map.of("SHIP", PrescriptionStatus.DELIVERING);
      case DELIVERING -> Map.of("SIGN", PrescriptionStatus.SIGNED, "DELIVERY_FAIL", PrescriptionStatus.DELIVERY_FAILED);
      default -> Map.of();
    };
    PrescriptionStatus target = allowed.get(action);
    if (target == null) throw new IllegalStateException("当前状态“" + current.label() + "”不允许执行操作“" + action + "”");
    return target;
  }
  private String defaultRemark(String action) {
    return Map.of("APPROVE","药师审核通过","REJECT","药师审核驳回","START_DISPENSING","药房开始调剂","COMPLETE_DISPENSING","药品调剂复核完成","DISPENSING_FAIL","调剂失败","SHIP","药品已出库配送","SIGN","患者确认签收","DELIVERY_FAIL","配送失败").getOrDefault(action, action);
  }
  public static class ConflictException extends RuntimeException { public ConflictException(String message) { super(message); } }
}
