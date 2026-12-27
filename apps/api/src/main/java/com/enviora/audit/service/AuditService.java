package com.enviora.audit.service;

import com.enviora.audit.entity.AuditLog;
import com.enviora.audit.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    /** Joins the transaction of the recorded action, so that neither is stored without the other. */
    @Transactional(propagation = Propagation.MANDATORY)
    public void record(AuditLog entry) {
        auditLogRepository.save(entry);
    }
}
