package cn.anfang.mvp.api;

import cn.anfang.mvp.domain.*;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class ApiModels {
  private ApiModels() {}

  public record LoginRequest(String username, String password, String phone, String code) {}
  public record LoginResponse(String token, String role, String displayName) {}
  public record ActionRequest(@NotBlank String action, String comment, Long version, String carrierName, String trackingNo) {}
  public record ItemResponse(Long id, String drugName, String specification, Integer quantity, String unit, String dosage, String frequency, String administration, BigDecimal amount) {}
  public record EventResponse(Long id, String eventType, String fromStatus, String toStatus, String statusLabel, String operatorName, String operatorRole, String remark, LocalDateTime eventTime) {}
  public record DeliveryResponse(Long id, String receiverName, String receiverPhone, String receiverAddress, String carrierName, String trackingNo, String status, LocalDateTime deliveredAt) {}
  public record PrescriptionResponse(Long id, String prescriptionNo, String patientName, String patientPhone, String hospitalName, String departmentName, String doctorName, String prescriptionType, String diagnosis, String status, String statusLabel, BigDecimal totalAmount, LocalDateTime prescribedAt, LocalDateTime updatedAt, Long version, List<ItemResponse> items, List<EventResponse> events, DeliveryResponse delivery) {
    public static PrescriptionResponse from(Prescription p) {
      List<ItemResponse> items = p.getItems().stream().map(i -> new ItemResponse(i.getId(), i.getDrugName(), i.getSpecification(), i.getQuantity(), i.getUnit(), i.getDosage(), i.getFrequency(), i.getAdministration(), i.getAmount())).toList();
      List<EventResponse> events = p.getEvents().stream().map(e -> new EventResponse(e.getId(), e.getEventType(), e.getFromStatus() == null ? null : e.getFromStatus().name(), e.getToStatus().name(), e.getToStatus().label(), e.getOperatorName(), e.getOperatorRole(), e.getRemark(), e.getEventTime())).toList();
      Delivery d = p.getDelivery();
      DeliveryResponse delivery = d == null ? null : new DeliveryResponse(d.getId(), d.getReceiverName(), maskPhone(d.getReceiverPhone()), d.getReceiverAddress(), d.getCarrierName(), d.getTrackingNo(), d.getStatus(), d.getDeliveredAt());
      return new PrescriptionResponse(p.getId(), p.getPrescriptionNo(), p.getPatientName(), maskPhone(p.getPatientPhone()), p.getHospitalName(), p.getDepartmentName(), p.getDoctorName(), p.getPrescriptionType(), p.getDiagnosis(), p.getStatus().name(), p.getStatus().label(), p.getTotalAmount(), p.getPrescribedAt(), p.getUpdatedAt(), p.getVersion(), items, events, delivery);
    }
    private static String maskPhone(String phone) { return phone == null || phone.length() < 7 ? phone : phone.substring(0, 3) + "****" + phone.substring(phone.length() - 4); }
  }
  public record DashboardResponse(long total, long pendingReview, long dispensing, long delivering, long completed, long abnormal) {}
}
