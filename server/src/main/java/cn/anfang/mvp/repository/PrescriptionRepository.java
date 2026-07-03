package cn.anfang.mvp.repository;

import cn.anfang.mvp.domain.Prescription;
import cn.anfang.mvp.domain.PrescriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
  List<Prescription> findByPatientCodeOrderByPrescribedAtDesc(String patientCode);
  List<Prescription> findByStatusOrderByUpdatedAtDesc(PrescriptionStatus status);
  Optional<Prescription> findByPrescriptionNo(String prescriptionNo);
}
