package ec.com.smx.bkp.vo.common;

/** Version supplied by a client when changing an existing record. */
// This contract describes request data; it is not a callback.
@SuppressWarnings("PMD.ImplicitFunctionalInterface")
public interface VersionedRequest {
    /** Returns the client version used for optimistic concurrency. */
    Integer version();
}
