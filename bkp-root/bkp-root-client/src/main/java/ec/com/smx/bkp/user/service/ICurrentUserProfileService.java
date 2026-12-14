package ec.com.smx.bkp.user.service;

/** Resolves the application profile for a current user identity. */
// This dependency-injection contract may evolve beyond one operation.
@SuppressWarnings("PMD.ImplicitFunctionalInterface")
public interface ICurrentUserProfileService {
    /** Resolves a profile from the supplied current user identity. */
    CurrentUserProfileResult resolve(CurrentUserIdentity identity);
}
