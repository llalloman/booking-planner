package ec.com.smx.bkp.catalog.service;

import ec.com.smx.bkp.catalog.connector.ICatalogConnector;
import ec.com.smx.bkp.vo.catalog.CatalogVo;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import java.util.List;

/**
 * Catalog service implementation.
 *
 * @author CWC on 05/11/2026.
 * @version 1.0
 */
@Lazy
@Service
public class CatalogService implements ICatalogService {

    private final ICatalogConnector catalogConnector;

    /** Creates the catalog service with the supplied collaborators. */
    public CatalogService(ICatalogConnector catalogConnector) {
        this.catalogConnector = catalogConnector;
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public List<CatalogVo> getCatalogs(String catalogType) {
        return this.catalogConnector.getCatalogs(catalogType);
    }


}
