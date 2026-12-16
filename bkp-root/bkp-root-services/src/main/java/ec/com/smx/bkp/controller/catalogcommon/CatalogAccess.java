package ec.com.smx.bkp.controller.catalogcommon;

import ec.com.kruger.security.sso.spring.v3.util.KeycloakUserDTO;
import ec.com.kruger.security.sso.spring.v3.util.SecurityKeycloakUtil;
import ec.com.smx.bkp.common.service.CatalogContext;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

/** Resolves trusted identity and checks administrator access for catalog writes. */
@Component
public class CatalogAccess {
    private final String administratorRole;
    private final Environment environment;

    /** Configures the administrator role and active environment. */
    public CatalogAccess(@Value("${bkp.catalog.administrator-role:ADMIN}") String administratorRole, Environment environment) {
        this.administratorRole = administratorRole;
        this.environment = environment;
    }

    /** Resolves a request context requiring a verified company. */
    public CatalogContext context(HttpServletRequest request, boolean write) {
        return context(request, write, true);
    }

    /** Resolves a request context without requiring a company claim. */
    public CatalogContext globalContext(HttpServletRequest request, boolean write) {
        return context(request, write, false);
    }

    private CatalogContext context(HttpServletRequest request, boolean write, boolean requireCompany) {
        if (allowsLocalAccess(request)) {
            Integer company = environment.getProperty("bkp.catalog.local-company-code", Integer.class, 1);
            String user = environment.getProperty("bkp.catalog.local-user-id", "local-dev");
            return new CatalogContext(requireCompany ? company : null, user, request.getRemoteAddr());
        }
        Authentication auth = authenticated();
        requireAdministratorForWrite(auth, write);
        String subject = subject(auth);
        Integer company = requireCompany ? company() : null;
        return new CatalogContext(company, subject, request.getRemoteAddr());
    }

    private boolean allowsLocalAccess(HttpServletRequest request) {
        return environment.acceptsProfiles(Profiles.of("CONSOLA"))
                && environment.getProperty("bkp.catalog.local-auth-disabled", Boolean.class, false)
                && !environment.getProperty("bkp.catalog.local-keycloak-enabled", Boolean.class, false)
                && LocalCatalogAccess.isLoopback(request);
    }

    private Authentication authenticated() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return auth;
    }

    private void requireAdministratorForWrite(Authentication auth, boolean write) {
        if (write && (administratorRole == null || administratorRole.isBlank() || auth.getAuthorities().stream()
                .noneMatch(a -> a.getAuthority().equals(administratorRole) || a.getAuthority().equals("ROLE_" + administratorRole)))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator permission required");
        }
    }

    private String subject(Authentication auth) {
        if (!(auth instanceof JwtAuthenticationToken jwt) || jwt.getToken().getSubject() == null
                || jwt.getToken().getSubject().isBlank() || jwt.getToken().getSubject().length() > 255) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "JWT subject is required");
        }
        return jwt.getToken().getSubject();
    }

    private Integer company() {
        KeycloakUserDTO user = SecurityKeycloakUtil.getCurrentUserLogin();
        if (user == null || user.getCompanyID() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Company claim is required");
        }
        return user.getCompanyID();
    }
}
