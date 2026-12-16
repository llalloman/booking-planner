package ec.com.smx.bkp.catalog.connector;

import ec.com.kruger.spring.vo.v3.common.BaseResponseVo;
import ec.com.kruger.utilitario.loggin.v3.util.AmbienteConstantes;
import ec.com.smx.bkp.common.BkpRootConstants;
import ec.com.smx.bkp.vo.catalog.CatalogVo;
import ec.com.smx.bkp.util.AuthorizationUtils;
import org.springframework.context.annotation.Lazy;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import java.util.List;

/**
 * Catalog connector implementation.
 *
 * @author CWC on 05/11/2026.
 * @version 1.0
 */
@Lazy
@Component
public class CatalogConnector implements ICatalogConnector {

    private final RestTemplate restTemplate;

    /** Creates the connector with its default HTTP client. */
    public CatalogConnector() {
        this(new RestTemplate());
    }

    /* default */ CatalogConnector(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    /**
     * {@inheritDoc}
     */
    @Override
    public List<CatalogVo> getCatalogs(String catalogType) {
        String url = AmbienteConstantes.DOMINIO_ACTUAL.concat(BkpRootConstants.URL_GET_CATALOG_LIST)
            .concat(catalogType);
        HttpHeaders headers = AuthorizationUtils.getHeaderBySecret();
        final HttpEntity<BaseResponseVo<Object>> httpEntity = new HttpEntity<>(headers);
        ResponseEntity<BaseResponseVo<List<CatalogVo>>> response = restTemplate.exchange(
            url,
            HttpMethod.GET,
                httpEntity,
            new ParameterizedTypeReference<>() {
            });
        BaseResponseVo<List<CatalogVo>> body = response.getBody();
        if (body == null || body.getData() == null) {
            throw new IllegalStateException("Invalid catalog service response: missing data");
        }
        return body.getData();
    }
}
