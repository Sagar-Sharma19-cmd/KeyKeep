package com.enviora.audit.repository;

import com.enviora.audit.entity.AuditLog;
import org.springframework.data.repository.Repository;

import java.util.UUID;

/** Entries can only be added, so there are no methods that change or delete them. */
public interface AuditLogRepository extends Repository<AuditLog, UUID> {

    AuditLog save(AuditLog entry);
}
