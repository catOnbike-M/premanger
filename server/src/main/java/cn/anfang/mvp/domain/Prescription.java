package cn.anfang.mvp.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "prescriptions")
public class Prescription {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Column(unique = true, nullable = false) private String prescriptionNo;
  private String patientCode;
  private String patientName;
  private String patientPhone;
  private String hospitalName;
  private String departmentName;
  private String doctorName;
  private String prescriptionType;
  private String diagnosis;
  @Enumerated(EnumType.STRING) private PrescriptionStatus status;
  private BigDecimal totalAmount;
  private LocalDateTime prescribedAt;
  private LocalDateTime updatedAt;
  @Version private Long version;
  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER) @JoinColumn(name = "prescription_id")
  private List<PrescriptionItem> items = new ArrayList<>();
  @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER) @JoinColumn(name = "prescription_id") @OrderBy("eventTime ASC")
  private List<PrescriptionEvent> events = new ArrayList<>();
  @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.EAGER) @JoinColumn(name = "delivery_id")
  private Delivery delivery;

  protected Prescription() {}
  public Prescription(String prescriptionNo, String patientCode, String patientName, String patientPhone, String hospitalName, String departmentName, String doctorName, String prescriptionType, String diagnosis, BigDecimal totalAmount, LocalDateTime prescribedAt) {
    this.prescriptionNo = prescriptionNo; this.patientCode = patientCode; this.patientName = patientName; this.patientPhone = patientPhone;
    this.hospitalName = hospitalName; this.departmentName = departmentName; this.doctorName = doctorName; this.prescriptionType = prescriptionType;
    this.diagnosis = diagnosis; this.totalAmount = totalAmount; this.prescribedAt = prescribedAt; this.updatedAt = prescribedAt; this.status = PrescriptionStatus.PENDING_REVIEW;
    this.delivery = new Delivery(patientName, patientPhone, "上海市虹口区四川北路 1888 号");
  }
  public void addItem(PrescriptionItem item) { items.add(item); }
  public void addInitialEvent(String remark) { events.add(new PrescriptionEvent(null, status, "PRESCRIBED", doctorName, "DOCTOR", remark, prescribedAt)); }
  public void transition(PrescriptionStatus target, String action, String operator, String role, String remark) {
    PrescriptionStatus previous = status; status = target; updatedAt = LocalDateTime.now();
    events.add(new PrescriptionEvent(previous, target, action, operator, role, remark, updatedAt));
  }
  public Long getId() { return id; }
  public String getPrescriptionNo() { return prescriptionNo; }
  public String getPatientCode() { return patientCode; }
  public String getPatientName() { return patientName; }
  public String getPatientPhone() { return patientPhone; }
  public String getHospitalName() { return hospitalName; }
  public String getDepartmentName() { return departmentName; }
  public String getDoctorName() { return doctorName; }
  public String getPrescriptionType() { return prescriptionType; }
  public String getDiagnosis() { return diagnosis; }
  public PrescriptionStatus getStatus() { return status; }
  public BigDecimal getTotalAmount() { return totalAmount; }
  public LocalDateTime getPrescribedAt() { return prescribedAt; }
  public LocalDateTime getUpdatedAt() { return updatedAt; }
  public Long getVersion() { return version; }
  public List<PrescriptionItem> getItems() { return items; }
  public List<PrescriptionEvent> getEvents() { return events; }
  public Delivery getDelivery() { return delivery; }
}
