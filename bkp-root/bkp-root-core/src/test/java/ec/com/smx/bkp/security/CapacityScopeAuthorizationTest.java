package ec.com.smx.bkp.security;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import ec.com.smx.bkp.AppBkpRootTestSpringBoot;
import ec.com.smx.bkp.common.entity.BookingAuditableEntity;
import ec.com.smx.bkp.country.entity.CountryEntity;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import ec.com.smx.bkp.role.entity.RoleCapabilityEntity;
import ec.com.smx.bkp.role.entity.RoleEntity;
import ec.com.smx.bkp.role.entity.UserRoleAssignmentEntity;
import ec.com.smx.bkp.role.service.CapabilityAuthorizationService;
import ec.com.smx.bkp.subsidiary.entity.SubsidiaryEntity;
import ec.com.smx.bkp.user.entity.UserEntity;
import ec.com.smx.bkp.vo.role.Capability;
import ec.com.smx.bkp.vo.role.RoleScope;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes = AppBkpRootTestSpringBoot.class, properties = {
    "spring.datasource.url=jdbc:h2:mem:capability_scope;DB_CLOSE_DELAY=-1",
    "spring.jpa.properties.hibernate.hbm2ddl.auto=create-drop",
    "spring.jpa.properties.hibernate.hbm2ddl.halt_on_error=true"
})
@Transactional
class CapacityScopeAuthorizationTest {
    @Autowired private EntityManager em;
    @Autowired private CapabilityAuthorizationService authorization;

    @Test
    void capabilitiesRemainBoundToTheirOwnOrganizationAndGrant() {
        CountryEntity country = audited(new CountryEntity());
        country.setName("Pais test"); country.setCode("ZZ"); country.setPhoneCode("000");
        em.persist(country);
        EnterpriseEntity first = enterprise("Empresa A", country);
        EnterpriseEntity second = enterprise("Empresa B", country);
        SubsidiaryEntity north = subsidiary(first, "Norte");
        SubsidiaryEntity south = subsidiary(first, "Sur");
        SubsidiaryEntity other = subsidiary(second, "Otra");
        UserEntity user = audited(new UserEntity());
        user.setUsername("scope-test"); user.setEmail("scope-test@example.test");
        user.setName("Prueba"); user.setIdentitySubject("subject-test"); user.setBusy(false);
        em.persist(user);
        grant(user, first, north, Capability.CAMPAIGN_READ);
        grant(user, first, south, Capability.CAMPAIGN_UPDATE);
        grant(user, second, null, Capability.CAMPAIGN_READ);
        em.flush(); em.clear();

        assertTrue(authorization.isAllowed("subject-test", Capability.CAMPAIGN_READ, first.getId(), north.getId()));
        assertTrue(authorization.isAllowed("subject-test", Capability.CAMPAIGN_UPDATE, first.getId(), south.getId()));
        assertFalse(authorization.isAllowed("subject-test", Capability.CAMPAIGN_UPDATE, first.getId(), north.getId()));
        assertFalse(authorization.isAllowed("subject-test", Capability.CAMPAIGN_READ, first.getId(), south.getId()));
        assertFalse(authorization.isAllowed("subject-test", Capability.CAMPAIGN_READ, first.getId(), null));
        assertTrue(authorization.isAllowed("subject-test", Capability.CAMPAIGN_READ, second.getId(), null));
        assertTrue(authorization.isAllowed("subject-test", Capability.CAMPAIGN_READ, second.getId(), other.getId()));
        assertFalse(authorization.isAllowed("subject-test", Capability.CAMPAIGN_UPDATE, second.getId(), other.getId()));
        assertFalse(authorization.isAllowed("subject-test", Capability.CAMPAIGN_READ, first.getId(), other.getId()));
        assertFalse(authorization.isAllowed("other-subject", Capability.CAMPAIGN_READ, first.getId(), north.getId()));
    }

    private EnterpriseEntity enterprise(String name, CountryEntity country) {
        EnterpriseEntity e = audited(new EnterpriseEntity());
        e.setCompanyName(name); e.setCountry(country); e.setPhone("000");
        e.setComplaintsLimitAnswerTime(1); e.setGoalSurveys(1); e.setNpsGoalEnterprise(1); e.setNpsGoalEstablishment(1);
        em.persist(e); return e;
    }

    private SubsidiaryEntity subsidiary(EnterpriseEntity enterprise, String name) {
        SubsidiaryEntity s = audited(new SubsidiaryEntity());
        s.setEnterprise(enterprise); s.setCode(name); s.setName(name); em.persist(s); return s;
    }

    private void grant(UserEntity user, EnterpriseEntity enterprise, SubsidiaryEntity subsidiary, Capability capability) {
        RoleEntity role = audited(new RoleEntity());
        role.setRoleName(capability.name() + (subsidiary == null ? "-enterprise" : "-" + subsidiary.getCode()));
        role.setEnterprise(enterprise); em.persist(role);
        RoleCapabilityEntity permission = audited(new RoleCapabilityEntity());
        permission.setRole(role); permission.setCapability(capability); em.persist(permission);
        UserRoleAssignmentEntity assignment = audited(new UserRoleAssignmentEntity());
        assignment.setUser(user); assignment.setRole(role); assignment.setSubsidiary(subsidiary);
        assignment.setScope(subsidiary == null ? RoleScope.ENTERPRISE : RoleScope.SUBSIDIARY);
        em.persist(assignment);
    }

    private static <T extends BookingAuditableEntity> T audited(T entity) {
        entity.setCompanyCode(1); entity.setStatus(true); entity.setCreatedByUser("test");
        entity.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z")); return entity;
    }
}
