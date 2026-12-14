package ec.com.smx.bkp.controller.catalogcommon;

import jakarta.servlet.http.HttpServletRequest;
import java.net.InetAddress;
import java.net.UnknownHostException;

/** Checks the connection address supplied by the servlet container, without proxy headers. */
public final class LocalCatalogAccess {
    private LocalCatalogAccess() { }

    /** Checks whether the servlet remote address is a loopback address. */
    public static boolean isLoopback(HttpServletRequest request) {
        String address = request.getRemoteAddr();
        if (address == null || !address.matches("[0-9a-fA-F:.]+")) {
            return false;
        }
        try {
            return InetAddress.getByName(address).isLoopbackAddress();
        } catch (UnknownHostException ex) {
            return false;
        }
    }
}
