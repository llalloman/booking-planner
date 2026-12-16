package ec.com.smx.bkp.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import ec.com.smx.bkp.campaign.entity.CampaignEntity;
import ec.com.smx.bkp.campaign.repository.ICampaignContactRepository;
import ec.com.smx.bkp.campaign.repository.ICampaignParticipantRepository;
import ec.com.smx.bkp.campaign.repository.ICampaignRepository;
import ec.com.smx.bkp.campaign.service.CampaignAccessPolicy;
import ec.com.smx.bkp.campaign.service.CampaignService;
import ec.com.smx.bkp.common.service.AuthorizationTransactionLock;
import ec.com.smx.bkp.common.service.CatalogDependencyGuard;
import ec.com.smx.bkp.config.LocalKeycloakCatalogSecurityConfiguration;
import ec.com.smx.bkp.controller.campaign.CampaignController;
import ec.com.smx.bkp.controller.catalogcommon.CatalogAccess;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository;
import ec.com.smx.bkp.role.service.ICapabilityAuthorizationService;
import ec.com.smx.bkp.subsidiary.repository.ISubsidiaryRepository;
import ec.com.smx.bkp.vo.role.Capability;
import jakarta.servlet.Filter;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.test.context.web.WebAppConfiguration;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

@SpringJUnitConfig(AuthorizationContractTest.Config.class)
@WebAppConfiguration
@ActiveProfiles({"CONSOLA", "authorization-contract-test"})
@TestPropertySource(properties = {"bkp.catalog.local-keycloak-enabled=true", "bkp.catalog.keycloak-issuer-uri=https://issuer.example"})
class AuthorizationContractTest {
    @Autowired private WebApplicationContext context;
    @Autowired private ICampaignRepository campaigns;
    @Autowired private ICapabilityAuthorizationService authorization;
    @MockitoBean(name = "catalogJwtDecoder") private JwtDecoder decoder;
    private MockMvc mvc;
    private final UUID enterpriseId = UUID.fromString("aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    private final UUID campaignId = UUID.fromString("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");

    @BeforeEach
    void setup() {
        mvc = MockMvcBuilders.webAppContextSetup(context)
                .addFilters((Filter) context.getBean("springSecurityFilterChain")).build();
        Jwt jwt = Jwt.withTokenValue("test").header("alg", "none").subject("subject-test").build();
        when(decoder.decode("test")).thenReturn(jwt);
    }

    @Test
    void unauthenticatedRequestIsRejected() throws Exception {
        mvc.perform(get("/api/v1/campaigns/{id}", campaignId)).andExpect(status().isUnauthorized());
    }

    @Test
    void authenticatedUserWithoutCreateCapabilityReceivesForbidden() throws Exception {
        mvc.perform(post("/api/v1/campaigns").header("Authorization", "Bearer test")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Ejemplo\",\"enterpriseId\":\"" + enterpriseId + "\"}"))
                .andExpect(status().isForbidden());
        verify(authorization).isAllowed("subject-test", Capability.CAMPAIGN_CREATE, enterpriseId, null);
    }

    @Test
    void campaignOutsideAuthorizedScopeIsNotDisclosed() throws Exception {
        EnterpriseEntity enterprise = mock(EnterpriseEntity.class);
        when(enterprise.getId()).thenReturn(enterpriseId);
        CampaignEntity campaign = mock(CampaignEntity.class);
        when(campaign.getEnterprise()).thenReturn(enterprise);
        when(campaigns.findActiveVisibleById(campaignId, "subject-test")).thenReturn(Optional.of(campaign));
        when(authorization.isAllowed(any(), any(), any(), any())).thenReturn(false);
        mvc.perform(get("/api/v1/campaigns/{id}", campaignId).header("Authorization", "Bearer test"))
                .andExpect(status().isNotFound());
        verify(authorization).isAllowed("subject-test", Capability.CAMPAIGN_READ, enterpriseId, null);
    }

    @TestConfiguration(proxyBeanMethods = false)
    @Profile("authorization-contract-test")
    @EnableWebMvc
    @EnableWebSecurity
    @Import(LocalKeycloakCatalogSecurityConfiguration.class)
    static class Config {
        @Bean ICampaignRepository campaigns() { return mock(ICampaignRepository.class); }
        @Bean ICapabilityAuthorizationService authorization() { return mock(ICapabilityAuthorizationService.class); }
        @Bean AuthorizationTransactionLock lock() { return mock(AuthorizationTransactionLock.class); }
        @Bean CampaignAccessPolicy policy(ICapabilityAuthorizationService authorization, AuthorizationTransactionLock lock) {
            return new CampaignAccessPolicy(authorization, lock);
        }
        @Bean CampaignService service(ICampaignRepository campaigns, CampaignAccessPolicy policy) {
            return new CampaignService(campaigns, mock(CatalogDependencyGuard.class), mock(ICampaignContactRepository.class),
                    mock(ICampaignParticipantRepository.class), mock(IEnterpriseRepository.class), mock(ISubsidiaryRepository.class), policy);
        }
        @Bean CatalogAccess access(Environment environment) { return new CatalogAccess("ADMIN", environment); }
        @Bean CampaignController controller(CampaignService service, CatalogAccess access) { return new CampaignController(service, access); }
    }
}
